"use client";

import { useEffect, useState } from "react";
import { LEAD_STATUSES, STATUS_MEANING, type Lead } from "@/lib/workroom/leads";
import { ago, telHref } from "./format";

/**
 * The leads queue: the workroom's front door.
 *
 * The counter opens this to work, so the front door is the list of people
 * waiting on a call, not a summary of numbers (devine put its dashboard here
 * for a few hours before Kevin put the board back the same day; same
 * reasoning).
 *
 * The default filter is deliberately NOT "all". It is the open work: new and
 * called. A queue that opens showing every lead she ever won is a queue she
 * scrolls past, and the whole point is that Tuesday morning has a short list.
 *
 * FINDING, ORDERING AND TAKING AWAY, since 26 December 2026. The list had
 * six piles and nothing else: no way to find the Hendersons among two
 * hundred rows, no way to see the oldest waiting call first, and no way to
 * get the list out into a spreadsheet. All three work on the leads already
 * in the browser, so none of them is another request.
 *
 * THE SPREADSHEET FILE IS MADE HERE, IN THE BROWSER, from what the screen
 * is showing, and goes nowhere but her downloads folder. Every cell that
 * starts with =, +, - or @ gets an apostrophe in front, because a
 * spreadsheet runs a cell like that as a formula and this list is typed by
 * strangers.
 */

const FILTERS = [
  { key: "open", label: "Open" },
  ...LEAD_STATUSES.map((s) => ({ key: s, label: s[0].toUpperCase() + s.slice(1) })),
  { key: "all", label: "All" },
] as const;

type FilterKey = (typeof FILTERS)[number]["key"];

const SORTS = [
  { key: "newest", label: "Newest first" },
  { key: "oldest", label: "Longest waiting first" },
  { key: "name", label: "Name, A to Z" },
] as const;
type SortKey = (typeof SORTS)[number]["key"];

/** Everything about a lead that a search could mean, lower case, one string. */
function haystack(l: Lead): string {
  return [l.name, l.phone, l.phone.replace(/\D/g, ""), l.email, l.zip, l.line, l.address, l.currentCarrier, l.notes, l.workNotes]
    .join(" ")
    .toLowerCase();
}

function csvCell(v: string): string {
  const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
  return `"${safe.replace(/"/g, '""')}"`;
}

function toCsv(leads: Lead[]): string {
  const head = ["Came in", "Status", "Name", "Phone", "Email", "Coverage", "ZIP", "Address", "Current carrier", "Renewal", "Their note", "Your notes"];
  const rows = leads.map((l) => [
    new Date(l.createdAt).toLocaleString("en-US"),
    l.status,
    l.name,
    l.phone,
    l.email,
    l.line,
    l.zip,
    l.address,
    l.currentCarrier,
    l.renewal,
    [l.about, l.notes].filter(Boolean).join(" "),
    l.workNotes,
  ]);
  // The byte order mark makes Excel read the file as UTF-8.
  return "\uFEFF" + [head, ...rows].map((r) => r.map((c) => csvCell(String(c ?? ""))).join(",")).join("\r\n");
}

export default function LeadsQueue() {
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [backend, setBackend] = useState<"postgres" | "memory">("postgres");
  const [filter, setFilter] = useState<FilterKey>("open");
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<SortKey>("newest");

  function download() {
    const blob = new Blob([toCsv(shown)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `anchor-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/workroom/leads", { headers: { Accept: "application/json" } });
        const data = (await res.json().catch(() => ({}))) as {
          leads?: Lead[];
          backend?: "postgres" | "memory";
          error?: string;
        };
        if (!res.ok) {
          setError(data.error || "Could not load the queue.");
          setLeads([]);
          return;
        }
        setLeads(data.leads ?? []);
        if (data.backend) setBackend(data.backend);
      } catch {
        setError("Could not reach the site.");
        setLeads([]);
      }
    })();
  }, []);

  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const picked = (leads ?? [])
    .filter((l) =>
      filter === "all" ? true : filter === "open" ? l.status === "new" || l.status === "called" : l.status === filter
    )
    .filter((l) => {
      if (words.length === 0) return true;
      const hay = haystack(l);
      return words.every((w) => hay.includes(w));
    })
    .sort((a, b) => b.createdAt - a.createdAt);
  // Longest waiting is the newest-first list turned over, and not a second
  // sort: two requests that land in the same millisecond would keep their
  // order in both, and then the two lists would not be mirror images.
  const shown =
    sort === "newest"
      ? picked
      : sort === "oldest"
        ? [...picked].reverse()
        : [...picked].sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }));

  const counts = (key: FilterKey) =>
    (leads ?? []).filter((l) =>
      key === "all" ? true : key === "open" ? l.status === "new" || l.status === "called" : l.status === key
    ).length;

  return (
    <>
      <div className="wr-head">
        <h1>Leads</h1>
        <p className="wr-muted">Everyone who asked for a quote.</p>
      </div>

      {backend === "memory" && (
        <p className="wr-warn" role="status">
          <strong>No database is connected yet</strong>, so leads are held only in memory and this
          list can miss ones that landed a minute ago. Every request is still written to the site
          log in full, so nothing is lost. Connect a database in Vercel (Storage, then Neon) and
          this warning goes away.
        </p>
      )}

      <div className="wr-filters" role="tablist" aria-label="Filter leads">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            role="tab"
            aria-selected={filter === f.key}
            className={filter === f.key ? "on" : ""}
            onClick={() => setFilter(f.key)}
          >
            {f.label} <span className="wr-count">{counts(f.key)}</span>
          </button>
        ))}
      </div>

      {/* What the five piles mean. One-word filters told her which pile a
          lead was in and nothing about when to move it. */}
      <details className="wr-legend">
        <summary>What each pile means</summary>
        <dl>
          <div>
            <dt>Open</dt>
            <dd>New and Called together: everyone still waiting on you.</dd>
          </div>
          {LEAD_STATUSES.map((s) => (
            <div key={s}>
              <dt>{s[0].toUpperCase() + s.slice(1)}</dt>
              <dd>{STATUS_MEANING[s]}</dd>
            </div>
          ))}
        </dl>
      </details>

      <div className="wr-toolbar">
        <div className="wr-search">
          <label className="wr-sr" htmlFor="wr-q">
            Search these leads
          </label>
          <input
            id="wr-q"
            type="search"
            value={q}
            placeholder="Search by name, phone, ZIP or anything they wrote"
            autoComplete="off"
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <label className="wr-sort">
          <span className="wr-sr">Order</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
            {SORTS.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <button className="wr-link" type="button" disabled={shown.length === 0} onClick={download}>
          Download these as a spreadsheet
        </button>
      </div>
      <p className="wr-sr" role="status">
        {leads === null ? "" : `${shown.length} lead${shown.length === 1 ? "" : "s"} shown`}
      </p>

      {error && (
        <p className="wr-error" role="alert">
          {error}
        </p>
      )}

      {leads === null ? (
        <p className="wr-muted">Loading…</p>
      ) : shown.length === 0 ? (
        <div className="wr-empty">
          <h2>{(leads ?? []).length === 0 ? "No leads yet." : "Nothing in this pile."}</h2>
          <p>
            {(leads ?? []).length === 0
              ? "Every quote request from the site lands here the moment it is sent."
              : q
                ? "Nothing here matches that search. Try fewer words, or the All pile."
                : "Try another pile."}
          </p>
        </div>
      ) : (
        <ul className="wr-list">
          {shown.map((l) => (
            <li key={l.id}>
              <a className="wr-row" href={`/workroom/leads/${l.id}`}>
                <span className="wr-row-main">
                  <span className="wr-row-name">{l.name || "No name given"}</span>
                  <span className="wr-row-sub">
                    {[l.line, l.zip].filter(Boolean).join(" · ") || "No coverage line given"}
                  </span>
                </span>
                <span className="wr-row-when">{ago(l.createdAt)}</span>
                <span className={`wr-chip wr-chip-${l.status}`}>{l.status}</span>
              </a>
              {/* The call is the job, so it is one tap from the list and not
                  only from the detail page. */}
              {l.phone && (
                <a className="wr-row-call" href={`tel:${telHref(l.phone)}`}>
                  Call {l.phone}
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
