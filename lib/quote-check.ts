/**
 * What is wrong with a quote request, said to the person who typed it.
 *
 * ONE CHECK, TWO CALLERS. The form runs this before it sends, so the message
 * appears under the box it is about with the cursor in that box. The handler
 * (app/api/quote/route.ts) runs the same function again on whatever arrives,
 * because a browser is asked nicely and anything else that can post a form is
 * not asked at all. Before 26 December 2026 the two had drifted: the browser
 * checked a five digit pattern and said "Please match the requested format",
 * which names no format, and the server's better sentence only ever appeared
 * under the button, a screen away from the box.
 *
 * This file must stay free of `server-only` and of any import the browser
 * cannot take, for the reason lib/workroom/leads.ts gives.
 *
 * THE MICHIGAN CHECK. The agency is licensed in Michigan and nowhere else
 * (lib/site.ts, license.states). A request from another state used to be
 * accepted and told "we will call you", which was a promise of a call that
 * could only end in "sorry, we cannot write that". Every Michigan ZIP code
 * starts 48 or 49, and no other state uses either prefix, so the test is two
 * characters. The message leaves the door open for the two honest cases: a
 * person moving here, and a person insuring something that is here.
 */

export type QuoteField = "name" | "phone" | "zip" | "email" | "consent";
export type QuoteProblem = { field: QuoteField; message: string };

/** Ten digits, or eleven with the leading 1. An extension after it is fine. */
export function phoneProblem(phone: string): string | null {
  return phone.replace(/\D/g, "").length >= 10
    ? null
    : "We need a phone number with its area code, ten digits in all, so we can call you back.";
}

export const isMichiganZip = (zip: string): boolean => /^4[89]\d{3}$/.test(zip);

/** The first thing wrong with a submission, or null. */
export function quoteProblem(p: {
  name: string;
  phone: string;
  zip: string;
  email?: string;
  consent: string;
}): QuoteProblem | null {
  if (!p.name.trim()) return { field: "name", message: "We need a name to ask for when we call." };

  const phone = phoneProblem(p.phone);
  if (phone) return { field: "phone", message: phone };

  if (!/^\d{5}$/.test(p.zip)) {
    return { field: "zip", message: "A ZIP code is five digits, like 48158." };
  }
  if (!isMichiganZip(p.zip)) {
    return {
      field: "zip",
      message:
        "That ZIP code is outside Michigan, and Michigan is the only state we are licensed in. If the home, car or business is in Michigan, or you are moving here, use that ZIP code.",
    };
  }

  if (p.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email)) {
    return {
      field: "email",
      message: "That email address does not look right. It is optional, so you can also leave it blank.",
    };
  }

  if (p.consent !== "yes") {
    return {
      field: "consent",
      message: "Please tick this box. We cannot call or text you about your request without it.",
    };
  }
  return null;
}

/** "(734) 555-0142" from whatever was typed, when it is a plain US number. */
export function prettyPhone(phone: string): string {
  const d = phone.replace(/\D/g, "");
  const ten = d.length === 11 && d.startsWith("1") ? d.slice(1) : d;
  if (ten.length !== 10 || /[a-z]/i.test(phone)) return phone.trim();
  return `(${ten.slice(0, 3)}) ${ten.slice(3, 6)}-${ten.slice(6)}`;
}
