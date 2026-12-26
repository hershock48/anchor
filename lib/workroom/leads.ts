/**
 * Lead shape and statuses, shared by the server store and the browser screens.
 *
 * THIS FILE MUST STAY FREE OF `server-only` AND OF ANY DATABASE IMPORT, and
 * that is not a style preference. It was split out of store.ts because the
 * screens import LEAD_STATUSES as a value, and a value import reaches through
 * to the whole module: `pg` followed it into the client bundle and the build
 * failed on `util/types`. Types alone would have been erased; the status list
 * is not a type. Keep constants the browser needs here, and keep everything
 * that touches a connection in store.ts.
 */

export type LeadStatus = "new" | "called" | "quoted" | "won" | "lost";

/** Queue order, loudest first: new work, work in progress, then the outcomes. */
export const LEAD_STATUSES: LeadStatus[] = ["new", "called", "quoted", "won", "lost"];

export type Lead = {
  id: string;
  /** When the customer submitted it. The queue sorts on this. */
  createdAt: number;
  updatedAt: number;
  status: LeadStatus;
  /** Coverage line slug from the quote form, e.g. "auto". May be empty. */
  line: string;
  name: string;
  phone: string;
  email: string;
  zip: string;
  /** What they said they need covered. */
  about: string;
  /** Step two of the form, all optional to the customer. */
  address: string;
  currentCarrier: string;
  renewal: string;
  /** The customer's own notes. */
  notes: string;
  /** Whether they ticked the contact consent box. Stored as given. */
  consent: string;
  /** The AGENCY's working notes, typed in the workroom. Never the customer's. */
  workNotes: string;
  /**
   * A random key handed to the visitor's browser with the confirmation, so
   * the optional second part of the quote form can add an address, a current
   * carrier, a renewal date and a note to the request it just sent, and so
   * the visitor can correct a mistyped phone number (app/api/quote/details).
   * It opens nothing else: not the lead's other fields, not the workroom,
   * and only for two hours. Never shown and never sent back out by the
   * workroom's own API.
   */
  editKey?: string;
};

/**
 * What the visitor may change after sending, and nothing more: the four
 * optional answers, and the phone number, because the confirmation reads the
 * number back and a typo there is a call that never arrives.
 */
export type LeadDetails = Partial<
  Pick<Lead, "address" | "currentCarrier" | "renewal" | "notes" | "phone">
>;

/**
 * What each pile means, in the words the workroom shows. One list, because
 * the queue and the lead screen both print it and a status that means two
 * things in two places is how a lead gets called twice.
 */
export const STATUS_MEANING: Record<LeadStatus, string> = {
  new: "Nobody has called them yet.",
  called: "You have called or left a message, and no prices have gone out.",
  quoted: "You have sent them prices and are waiting to hear back.",
  won: "They bought a policy through you.",
  lost: "They went elsewhere, went quiet, or it was not a real request.",
};
