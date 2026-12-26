"use client";

import { useEffect, useState } from "react";
import { isOfficeHoliday, openState, spokenTime, type Day } from "@/lib/hours";

/**
 * "Open now until 5pm", beside a phone number.
 *
 * A client component because the answer depends on the minute the page is
 * read, and the pages are static: a server render would freeze it at build
 * time, which is the stale copyright year problem with worse consequences.
 * It renders an empty line on the server and fills it after mount, and the
 * line keeps its height either way so nothing below it moves.
 *
 * The clock is the OFFICE's (America/Detroit), read through Intl, so a
 * visitor in another time zone is told about Manchester and not about
 * wherever they are sitting.
 *
 * It says nothing at all when the hours do not parse or on a holiday
 * (lib/hours.ts says why), and nothing without scripts.
 */
const ZONE = "America/Detroit";

export default function OpenNow({ rows }: { rows: { days: string; open: string }[] }) {
  const [text, setText] = useState("");

  useEffect(() => {
    const read = () => {
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: ZONE,
        weekday: "long",
        month: "numeric",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).formatToParts(new Date());
      const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
      const day = get("weekday") as Day;
      if (isOfficeHoliday(Number(get("month")), Number(get("day")), day)) {
        setText("");
        return;
      }
      const state = openState(rows, { day, time: `${get("hour")}:${get("minute")}` });
      if (!state) setText("");
      else if (state.open) setText(`Open now until ${spokenTime(state.closes)}.`);
      else if (state.when === "today") setText(`Closed right now. We open at ${spokenTime(state.opens)} today.`);
      else if (state.when === "tomorrow") setText(`Closed right now. We open tomorrow at ${spokenTime(state.opens)}.`);
      else setText(`Closed right now. We open ${state.day} at ${spokenTime(state.opens)}.`);
    };
    read();
    // Once a minute is plenty: the sentence only changes on the hour marks.
    const timer = window.setInterval(read, 60_000);
    return () => window.clearInterval(timer);
  }, [rows]);

  return (
    <p className={text.startsWith("Open") ? "open-now is-open" : "open-now"}>
      {text}
    </p>
  );
}
