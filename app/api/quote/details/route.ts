import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { getStore, type LeadDetails } from "@/lib/workroom/store";
import { clientKey, limiter } from "@/lib/ratelimit";
import { phoneProblem } from "@/lib/quote-check";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The optional second part of the quote form.
 *
 * The form sends the request at the end of its first part (QuoteForm.tsx
 * says why: people who stopped at the optional questions used to be lost).
 * This route takes the answers to those questions and adds them to the lead
 * that request made.
 *
 * WHAT IT WILL DO, and it is deliberately little. Given a lead's id and the
 * key the server handed back with that lead, it sets up to four fields:
 * street address, current carrier, renewal date and a note. It cannot read
 * anything back, cannot touch the name, the consent or the status, and stops
 * working two hours after the lead was made. A wrong id and a wrong key get
 * the same answer, so the route does not confirm which leads exist.
 *
 * AND ONE CORRECTION, since 26 December 2026: the phone number. The
 * confirmation reads the number back ("We will call you at ...") so that a
 * typo is seen, and a typo that is seen and cannot be fixed is worse than one
 * that is not seen. The same key lets the same browser replace the number
 * with one that passes the same ten digit check. The consent stands, because
 * it was given by this person, on this form, for this request, and the new
 * number is theirs to give in the same breath.
 *
 * WHY A KEY AND NOT THE ID ALONE. Ids are time-ordered with six random
 * characters, which is fine for a row name and too little to stand as a
 * secret. The key is sixteen random bytes, made per lead and compared in
 * constant time.
 *
 * No consent is asked for here because none is being given: the consent to
 * be called was required to make the lead this adds to.
 */

const WINDOW_MS = 2 * 60 * 60 * 1000;
// Counts every call, right or wrong. A person makes one or two.
const adds = limiter("quote-details", { windowMs: 10 * 60 * 1000, max: 12 });

function clean(v: FormDataEntryValue | null): string {
  return typeof v === "string" ? v.trim().slice(0, 2000) : "";
}

const refused = (status = 400) => NextResponse.json({ ok: false }, { status });

export async function POST(req: Request) {
  const who = clientKey(req);
  if (!adds.allowed(who)) return refused(429);
  adds.hit(who);

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return refused();
  }

  const id = clean(form.get("id"));
  const key = clean(form.get("key"));
  if (!id || !/^[0-9a-f]{32}$/.test(key)) return refused();

  const details: LeadDetails = {};
  const address = clean(form.get("address"));
  const currentCarrier = clean(form.get("current_carrier"));
  const renewal = clean(form.get("renewal"));
  const notes = clean(form.get("notes"));
  if (address) details.address = address;
  if (currentCarrier) details.currentCarrier = currentCarrier;
  if (renewal) details.renewal = renewal;
  if (notes) details.notes = notes;
  const phone = clean(form.get("phone"));
  if (phone) {
    if (phoneProblem(phone)) return refused();
    details.phone = phone.slice(0, 60);
  }

  const store = getStore();
  let lead;
  try {
    lead = await store.getLead(id);
  } catch (err) {
    console.error("[quote] details: the lead could not be read", err);
    return refused(500);
  }

  // One answer for "no such lead", "wrong key" and "too late".
  const stored = lead?.editKey ?? "";
  const a = Buffer.from(key);
  const b = Buffer.from(stored.padEnd(32, "0").slice(0, 32));
  const match = stored.length === 32 && timingSafeEqual(a, b);
  if (!lead || !match || Date.now() - lead.createdAt > WINDOW_MS) return refused(403);

  if (Object.keys(details).length === 0) return NextResponse.json({ ok: true });

  // In the log too, like the request itself, so nothing depends on the store.
  console.log(
    details.phone ? "[quote] phone corrected and details added" : "[quote] details added",
    JSON.stringify({ id, receivedAt: new Date().toISOString(), was: details.phone ? lead.phone : undefined, ...details })
  );
  try {
    await store.updateLead(id, details);
  } catch (err) {
    console.error("[quote] details could not be stored; they are in the log above", err);
    return refused(500);
  }
  return NextResponse.json({ ok: true });
}
