import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { getStore, newId, type Lead } from "@/lib/workroom/store";
import { clientKey, limiter } from "@/lib/ratelimit";

export const runtime = "nodejs";
/** A page or handler whose behavior depends on the request cannot be cached. */
export const dynamic = "force-dynamic";

/**
 * Quote requests.
 *
 * THERE IS NO CONFIRMED INBOX YET, AND THIS HANDLER IS HONEST ABOUT THAT.
 *
 * The rule from glaze.md: a form needs a real destination and a confirmed
 * inbox, and those are two separate things. Until both exist, the acceptable
 * behavior is to accept the submission, tell the visitor the truth, and write
 * the whole payload to the log so nothing is lost. What is not acceptable is a
 * stub that waits half a second and says "Thanks, we got it" while sending
 * nowhere.
 *
 * So: every submission is logged in full and always succeeds for the visitor.
 * Delivery is the missing piece and it is the operator's problem to see in the
 * Vercel log, not the visitor's problem to discover from a silent failure.
 *
 * THE SEAM: set QUOTE_TO and the SMTP_* variables in the Vercel dashboard and
 * fill in `deliver()` below. SMTP through a mailbox the client already owns,
 * not a hosted API with its own subscription. See .env.example.
 *
 * PII: this payload carries a name, a phone number and possibly an address
 * (never a date of birth or a licence number: the form does not ask). It is
 * logged in full AND stored as a lead in the workroom's queue (below), and no
 * third party sees it. When delivery is wired up it also goes to one mailbox
 * and stops there. That is also what /privacy says, and the two have to keep
 * agreeing; this paragraph read "logged rather than stored" for a while after
 * the queue made that untrue, which is exactly the drift the README warns
 * about.
 */

const FIELDS = [
  "line",
  "name",
  "phone",
  "email",
  "zip",
  "about",
  "consent",
  // step two, all optional
  "address",
  "current_carrier",
  "renewal",
  "notes",
] as const;

function clean(v: FormDataEntryValue | null): string {
  return typeof v === "string" ? v.trim().slice(0, 2000) : "";
}

const quotes = limiter("quote", { windowMs: 10 * 60 * 1000, max: 6 });

/** The first thing wrong with a submission, said to a person, or null. */
function quoteProblem(p: Record<string, string>): string | null {
  if (!p.name) return "We need a name to ask for when we call.";
  const digits = p.phone.replace(/\D/g, "");
  // Ten digits, or eleven with the leading 1. An extension typed after the
  // number is fine and stays in the stored value; the count is of the first
  // run that looks like a phone number.
  if (digits.length < 10) return "We need a phone number with an area code so we can call you back.";
  if (!/^\d{5}$/.test(p.zip)) return "We need a five digit ZIP code.";
  if (p.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email)) {
    return "That email address does not look right. It is optional, so you can also leave it blank.";
  }
  if (p.consent !== "yes") {
    return "Please tick the box that says we may call or text you about this request. We cannot call without it.";
  }
  return null;
}

export async function POST(req: Request) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "bad_request" }, { status: 400 });
  }

  // The bot trap: a box no person can see. It was named "company" until 23
  // December 2026, which a browser's autofill can fill for a real person
  // (QuoteForm.tsx, point 6), so it has a name autofill does not know. A
  // filled trap is still answered with "ok", so a script learns nothing, but
  // it leaves ONE line in the log now. It used to leave none, which meant a
  // trap that was catching people would have looked exactly like one that
  // was catching nothing.
  if (clean(form.get("hp_extra"))) {
    console.warn("[quote] the bot trap was filled; request dropped");
    return respond(req, true);
  }

  const payload: Record<string, string> = {};
  for (const f of FIELDS) payload[f] = clean(form.get(f));

  /*
    THE SERVER CHECKS WHAT THE FORM CHECKS. Until 23 December 2026 it checked
    only that three boxes were not empty, and left the rest to the browser:
    the five-digit ZIP, the phone number, and the consent box. A browser is
    asked nicely; anything else that can send a form is not asked at all. A
    request with no consent ticked was stored as a lead with a call button
    next to it, which is the one that matters: the agency calls and texts on
    the strength of that box, so a lead must not exist without it.

    The messages are written for the person reading them under the form, not
    for a log.
  */
  const problem = quoteProblem(payload);
  if (problem) return respond(req, false, problem);

  /*
    AND IT COUNTS. Thirty requests in one burst from one address used to make
    thirty leads. The hidden box above stops the laziest script and nothing
    else, and a queue with four hundred fake rows in it is a queue she stops
    opening. Six in ten minutes is far more than a household asking about
    auto, home and an umbrella, and far less than a script wants.

    Counted after validation, so a person fixing a typo is not spending their
    allowance, and counted per instance, with the limits lib/ratelimit.ts
    describes.
  */
  const who = clientKey(req);
  if (!quotes.allowed(who)) {
    console.warn("[quote] too many requests from one address; refused", who);
    return respond(req, false, "That is a lot of requests from one connection in a few minutes.", 429);
  }
  quotes.hit(who);

  // The full payload, so nothing is lost while delivery is unconfigured.
  console.log(
    "[quote] submission",
    JSON.stringify({ receivedAt: new Date().toISOString(), ...payload })
  );

  /*
    THE LEAD IS STORED FIRST, and the log above still runs either way.

    Before the workroom existed, a quote request lived only in the Vercel log:
    nothing lost, but nothing workable either, because a log is not a list you
    can call through on a Tuesday. It is now a row in the leads queue.

    Storing must never cost the visitor their submission, so a failure here is
    caught and logged rather than raised. On the memory backend a deployed
    lambda may not be the one the queue reads from, which is why every
    workroom screen says out loud when it is running on memory.
  */
  const now = Date.now();
  const lead: Lead = {
    id: newId("ld"),
    createdAt: now,
    updatedAt: now,
    status: "new",
    line: payload.line,
    name: payload.name,
    phone: payload.phone,
    email: payload.email,
    zip: payload.zip,
    about: payload.about,
    address: payload.address,
    currentCarrier: payload.current_carrier,
    renewal: payload.renewal,
    notes: payload.notes,
    consent: payload.consent,
    workNotes: "",
    editKey: randomBytes(16).toString("hex"),
  };
  // THE TICKET. The form sends the request at the end of its first part and
  // then offers a few optional questions; the answers are added to this same
  // lead by app/api/quote/details, which wants the lead's id and this key.
  // Handed back only when the lead was really stored: with no row there is
  // nothing to add to, and the form then skips the second part.
  let ticket: { id: string; key: string } | undefined;
  try {
    await getStore().createLead(lead);
    ticket = { id: lead.id, key: lead.editKey! };
  } catch (err) {
    console.error("[quote] the lead could not be stored; it is in the log above", err);
  }

  const to = process.env.QUOTE_TO;
  if (!to) {
    console.warn(
      "[quote] QUOTE_TO is not set, so this submission was logged and not delivered. " +
        "Set QUOTE_TO and the SMTP_* variables in the Vercel dashboard."
    );
  } else {
    // deliver(to, payload) goes here. Deliberately not stubbed with a fake
    // success: an unimplemented send that returns ok is the exact failure this
    // comment exists to prevent.
    console.warn("[quote] QUOTE_TO is set but deliver() is not implemented yet.");
  }

  return respond(req, true, undefined, 200, ticket);
}

/** Redirect for the no-JS form post, JSON for the fetch path. */
function respond(
  req: Request,
  ok: boolean,
  error?: string,
  status = 400,
  ticket?: { id: string; key: string }
) {
  const wantsJson = (req.headers.get("accept") || "").includes("application/json");
  if (wantsJson) {
    return NextResponse.json(ok ? { ok: true, ...ticket } : { ok: false, error }, {
      status: ok ? 200 : status,
    });
  }
  // #send-failed is a line in the form that CSS shows when it is the target
  // (QuoteForm.tsx). This used to be ?error=1, which nothing read, so a
  // refused request landed on a clean, empty form with no word about it.
  const url = new URL(ok ? "/quote/received" : "/quote#send-failed", req.url);
  // 303 so the browser follows with GET. A 301 can turn a POST into a GET
  // implicitly and is the wrong tool; 303 says it on purpose.
  return NextResponse.redirect(url, 303);
}
