/**
 * Hours, from the way a person writes them to the way a search engine reads
 * them.
 *
 * The site stores hours as she would say them to a caller ("9am to 5pm", "By
 * appointment", "Closed"), because that is what she edits in the workroom and
 * what the contact page prints. Structured data needs something else: a day
 * list, an opening time and a closing time, in 24-hour HH:MM.
 *
 * Until 23 December 2026 the homepage's structured data sent the spoken form
 * in a `description` field, which is valid JSON and tells Google nothing: an
 * OpeningHoursSpecification is read from `dayOfWeek`, `opens` and `closes`,
 * and a row without them is ignored. So the agency's hours were on the page
 * for people and absent for the map listing.
 *
 * STRICT ON PURPOSE. A row comes out only when both times are unambiguous.
 * "By appointment" has no opening time, so it produces nothing rather than a
 * guess; "9 to 5" with no am or pm is refused for the same reason, even
 * though a person would read it correctly. A missing row costs a line in a
 * listing. A wrong one sends somebody to a locked door.
 */

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;
export type Day = (typeof DAYS)[number];

/** "Monday to Friday" -> the five days; "Saturday" -> one; anything else -> none. */
export function daysFrom(label: string): Day[] {
  const found = DAYS.filter((d) => new RegExp(`\\b${d}\\b`, "i").test(label));
  if (found.length === 0) return [];
  if (found.length === 1) return [found[0]];
  if (found.length === 2 && /\b(to|through|thru)\b|[-\u2013]/i.test(label)) {
    const a = DAYS.indexOf(found[0]);
    const b = DAYS.indexOf(found[1]);
    // "Monday to Friday" reads forwards. A range written backwards is not one
    // this guesses at.
    return a < b ? DAYS.slice(a, b + 1) : [];
  }
  return found;
}

function to24(hour: string, minute: string | undefined, meridiem: string): string | null {
  let h = Number(hour);
  const m = minute ? Number(minute) : 0;
  if (!(h >= 1 && h <= 12) || !(m >= 0 && m <= 59)) return null;
  const pm = meridiem.toLowerCase().startsWith("p");
  if (h === 12) h = pm ? 12 : 0;
  else if (pm) h += 12;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** "9am to 5pm", "9:30 AM - 5 PM", "9 a.m. to 5 p.m." -> { opens, closes }. */
export function timesFrom(spoken: string): { opens: string; closes: string } | null {
  const t = "(\\d{1,2})(?::(\\d{2}))?\\s*(a\\.?m\\.?|p\\.?m\\.?)";
  const m = new RegExp(`^\\s*${t}\\s*(?:to|until|through|-|\\u2013)\\s*${t}\\s*$`, "i").exec(spoken);
  if (!m) return null;
  const opens = to24(m[1], m[2], m[3]);
  const closes = to24(m[4], m[5], m[6]);
  if (!opens || !closes || opens >= closes) return null;
  return { opens, closes };
}

export function openingHours(rows: { days: string; open: string }[]) {
  const out: { "@type": "OpeningHoursSpecification"; dayOfWeek: Day[]; opens: string; closes: string }[] = [];
  for (const row of rows) {
    const days = daysFrom(row.days);
    const times = timesFrom(row.open);
    if (days.length && times) out.push({ "@type": "OpeningHoursSpecification", dayOfWeek: days, ...times });
  }
  return out;
}
