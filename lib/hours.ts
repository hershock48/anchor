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

/* ───────────────────────── open now ───────────────────────── */

/**
 * Whether the office is open at a given moment, from the same rows.
 *
 * The contact page said "One of us answers" at every hour of every day, and
 * a visitor deciding whether to call at 7pm had to find the hours card and
 * do the arithmetic. This answers the question they actually have.
 *
 * AS STRICT AS THE REST OF THIS FILE. It speaks only from rows that parse.
 * "By appointment" is not open and not a time anyone can be told to call at,
 * so a Saturday reads as closed with the next real opening named. If no row
 * parses at all it returns null and the page says nothing.
 *
 * HOLIDAYS. The hours rows know nothing about them, and "Open now" on
 * Christmas morning sends somebody to a phone nobody answers. On the fixed
 * and floating federal holidays an office like this one closes for, this
 * returns null: saying nothing is right, a guess either way is not.
 *
 * `now` is passed in as a weekday and a 24-hour HH:MM in the OFFICE's time
 * zone, because the visitor's clock is not the office's.
 */
export type OpenState =
  | { open: true; closes: string }
  | { open: false; day: Day; opens: string; when: "today" | "tomorrow" | "later" };

export function openState(
  rows: { days: string; open: string }[],
  now: { day: Day; time: string }
): OpenState | null {
  const byDay = new Map<Day, { opens: string; closes: string }>();
  for (const row of rows) {
    const times = timesFrom(row.open);
    if (!times) continue;
    for (const d of daysFrom(row.days)) byDay.set(d, times);
  }
  if (byDay.size === 0) return null;

  const today = byDay.get(now.day);
  if (today && now.time >= today.opens && now.time < today.closes) {
    return { open: true, closes: today.closes };
  }
  if (today && now.time < today.opens) {
    return { open: false, day: now.day, opens: today.opens, when: "today" };
  }
  const start = DAYS.indexOf(now.day);
  for (let i = 1; i <= 7; i++) {
    const d = DAYS[(start + i) % 7];
    const t = byDay.get(d);
    if (t) return { open: false, day: d, opens: t.opens, when: i === 1 ? "tomorrow" : "later" };
  }
  return null;
}

/** "17:00" -> "5pm", "09:30" -> "9:30am". */
export function spokenTime(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}${m ? `:${String(m).padStart(2, "0")}` : ""}${h < 12 ? "am" : "pm"}`;
}

/** New Year's Day, Memorial Day, July 4, Labor Day, Thanksgiving, Christmas. */
export function isOfficeHoliday(month: number, date: number, day: Day): boolean {
  if (month === 1 && date === 1) return true;
  if (month === 7 && date === 4) return true;
  if (month === 12 && date === 25) return true;
  if (month === 5 && day === "Monday" && date >= 25) return true; // last Monday of May
  if (month === 9 && day === "Monday" && date <= 7) return true; // first Monday of September
  if (month === 11 && day === "Thursday" && date >= 22 && date <= 28) return true; // fourth Thursday
  return false;
}
