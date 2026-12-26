import { NextResponse } from "next/server";
import { isWorkroomAuthed } from "@/lib/workroom/auth";
import { getStore } from "@/lib/workroom/store";
import { LEAD_STATUSES, type Lead, type LeadStatus } from "@/lib/workroom/leads";

/**
 * The leads queue. GET lists them, or with ?id= returns one. PUT moves a
 * lead's status and saves the agency's working notes. DELETE removes one
 * for good.
 *
 * DELETE arrived on 26 December 2026. Until then a lead could be marked
 * lost and never removed, so a test request, a duplicate and a spam row
 * stayed in her list forever, and a person who asked for their details to
 * be taken off could not be given that. The row is deleted outright; the
 * request's copy in the site log ages out on the host's own schedule. The
 * log line here carries the id and nothing about the person.
 *
 * Every method checks the gate itself. The screens check too, but a route that
 * trusts its caller is a route that serves a customer list to anyone who types
 * the URL.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!(await isWorkroomAuthed())) return NextResponse.json({ error: "Locked." }, { status: 401 });
  const store = getStore();
  const id = new URL(req.url).searchParams.get("id");

  if (id) {
    const lead = await store.getLead(id);
    if (!lead) return NextResponse.json({ error: "No such lead." }, { status: 404 });
    return NextResponse.json({ lead: withoutKey(lead), backend: store.backend });
  }
  return NextResponse.json({ leads: (await store.listLeads()).map(withoutKey), backend: store.backend });
}

export async function PUT(req: Request) {
  if (!(await isWorkroomAuthed())) return NextResponse.json({ error: "Locked." }, { status: 401 });
  const p = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!p || typeof p.id !== "string") {
    return NextResponse.json({ error: "Malformed." }, { status: 400 });
  }

  const patch: { status?: LeadStatus; workNotes?: string } = {};
  if (typeof p.status === "string" && LEAD_STATUSES.includes(p.status as LeadStatus)) {
    patch.status = p.status as LeadStatus;
  }
  if (typeof p.workNotes === "string") patch.workNotes = p.workNotes.slice(0, 4000);

  const lead = await getStore().updateLead(p.id, patch);
  if (!lead) return NextResponse.json({ error: "No such lead." }, { status: 404 });
  return NextResponse.json({ ok: true, lead: withoutKey(lead) });
}

export async function DELETE(req: Request) {
  if (!(await isWorkroomAuthed())) return NextResponse.json({ error: "Locked." }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Malformed." }, { status: 400 });
  const gone = await getStore().deleteLead(id);
  if (!gone) return NextResponse.json({ error: "No such lead." }, { status: 404 });
  console.log("[workroom] lead deleted", id);
  return NextResponse.json({ ok: true });
}

/** The visitor's details key (lib/workroom/leads.ts) is nobody else's business. */
function withoutKey(lead: Lead): Omit<Lead, "editKey"> {
  const { editKey: _editKey, ...rest } = lead;
  return rest;
}
