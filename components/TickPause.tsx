"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The pause button on the facts rail.
 *
 * Anything that moves for more than five seconds needs a way to stop it
 * (WCAG 2.2.2), and the rail runs for as long as the page is open. It had
 * none until 26 December 2026: reduced motion stopped it for the people who
 * had set that preference, and nobody else could.
 *
 * It appears only once a script is running, because without one it could
 * not do anything. It sets `data-paused` on the rail's wrapper and the
 * stylesheet pauses the track; the rail also pauses under a pointer, which
 * needs no script at all.
 */
export default function TickPause() {
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => setReady(true), []);
  useEffect(() => {
    const wrap = ref.current?.closest(".tick-wrap");
    if (!wrap) return;
    if (paused) wrap.setAttribute("data-paused", "");
    else wrap.removeAttribute("data-paused");
  }, [paused, ready]);

  if (!ready) return null;
  return (
    <button
      ref={ref}
      type="button"
      className="tick-pause"
      aria-pressed={paused}
      aria-label="Pause the scrolling facts"
      onClick={() => setPaused((p) => !p)}
    >
      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
        {paused ? <path d="M4 2.5v11l9-5.5z" fill="currentColor" /> : <path d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z" fill="currentColor" />}
      </svg>
    </button>
  );
}
