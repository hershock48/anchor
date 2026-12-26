"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Lockup } from "./Logo";
import { useHomeHref } from "./HomeLink";
import { site, isPlaceholder } from "@/lib/site";

const nav = [
  { href: "/coverage", label: "Coverage" },
  { href: "/giving", label: "Our giving" },
  // "PIP tool" until 26 December 2026: an abbreviation most drivers do not
  // know, for a page that is a guide and has nothing on it to operate.
  // "No-fault" is the word Michigan drivers do know. The footer and the
  // page's own kicker use the same two words.
  { href: "/tools/michigan-pip", label: "No-fault guide" },
  // The guides were in the footer and on the homepage and not in the menu.
  { href: "/guides", label: "Guides" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

/**
 * The phone arrives as props: this is a client component and cannot read the
 * workroom's edits through lib/content.ts, so the site layout resolves the
 * effective value and hands it down.
 */
export default function Header({ phone, phoneHref }: { phone: string; phoneHref: string }) {
  const pathname = usePathname();
  const home = useHomeHref();
  /**
   * THE MOBILE MENU IS A <details>, WITH NO JAVASCRIPT AT ALL.
   *
   * This took two wrong turns worth recording. First it was React state with
   * `hidden` rendered on the server, which left exactly one reachable header
   * link at 390px with JavaScript off. Fixing that by rendering the list
   * expanded and collapsing it on hydration fixed the links and introduced
   * something worse: the header shipped ~365px taller than it ends up, so
   * hydration collapsed it and threw the whole page upward. That measured
   * **CLS 0.3947** against a 0.1 bar, and only on a throttled connection,
   * which is exactly the profile a real phone has and a desktop test does not.
   *
   * A native disclosure has neither problem. It is collapsed in the server's
   * HTML, so nothing moves when React arrives, and it opens without any
   * JavaScript, so every link is reachable. It is also keyboard operable and
   * announced correctly for free.
   *
   * Do not replace this with a button and state to get a nicer animation.
   * The animation is not worth either failure.
   *
   * IT OPENS AND SHUTS WITH NO JAVASCRIPT, AND SCRIPT ADDS TWO THINGS ON TOP.
   * When the menu was React state it closed itself on every navigation
   * (`useEffect(() => setOpen(false), [pathname])`). The move to <details>
   * dropped that line and left its import behind, unused, as the only trace.
   * From then until 23 December 2026 the header, which stays mounted between
   * pages, kept the menu open across a tap: pick Coverage on a phone and the
   * Coverage page arrived with the seven-row menu still open over the top of
   * it. Found by tapping a link in it.
   *
   *  1. The menu closes when the page changes.
   *  2. Escape closes it and hands focus back to the Menu button, which is
   *     what a keyboard user expects of anything that opens.
   *
   * Neither is needed for the links to work, so the no-script behaviour and
   * the layout-shift measurement above are untouched.
   */
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (menu.current) menu.current.open = false;
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const d = menu.current;
      if (e.key !== "Escape" || !d || !d.open) return;
      d.open = false;
      d.querySelector("summary")?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const phoneReady = !isPlaceholder(phone);

  return (
    <header className="site-head">
      <div className="wrap head-in">
        <Link href={home} className="head-brand" aria-label={`${site.name} home`}>
          <Lockup markWidth={36} />
        </Link>

        <nav className="head-nav" aria-label="Main">
          <ul>
            {nav.map((n) => {
              const active = pathname === n.href || pathname.startsWith(n.href + "/");
              return (
                <li key={n.href}>
                  <Link href={n.href} aria-current={active ? "page" : undefined}>
                    {n.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Phones only (globals.css). The desktop header prints the number in
            words; a phone gets one tap to call, in the same row as the menu,
            where the second header row used to be. */}
        {phoneReady ? (
          <a className="head-call" href={`tel:${phoneHref}`} aria-label={`Call ${phone}`}>
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
              <path
                d="M6.6 3.5h2.6l1.4 4-1.9 1.4a11.5 11.5 0 0 0 6.4 6.4l1.4-1.9 4 1.4v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        ) : null}

        <div className="head-cta">
          {phoneReady ? (
            <a className="head-phone" href={`tel:${phoneHref}`}>
              {phone}
            </a>
          ) : null}
          {/* One button. "Pay a bill" sat beside it for a fortnight and came
              off with the payment service on 17 September 2026; the site does
              not take money, so it must not offer to.

              GOLD, LIKE THE EDGE TAB, since 26 December 2026. The first
              desktop screen had three quote controls in three styles: this
              one navy, the hero's coral, the tab gold. The two that follow
              the visitor down the page now look like each other, and the
              coral one in the hero is the only one that looks different,
              which is what "the one ask" was supposed to mean. */}
          <Link className="btn gold" href="/quote">
            Get a quote
          </Link>
        </div>

      </div>

      <details className="mnav" ref={menu}>
        <summary className="mnav-toggle" aria-label="Menu">
          <span className="mnav-word">Menu</span>
          <span aria-hidden="true" className="bars">
            <i /><i /><i />
          </span>
        </summary>
        <ul>
          {/* The page you are on is marked here too. The desktop menu
              always did; this one did not, so on a phone the open menu gave
              no sign of where you were. */}
          {nav.map((n) => {
            const active = pathname === n.href || pathname.startsWith(n.href + "/");
            return (
              <li key={n.href}>
                <Link href={n.href} aria-current={active ? "page" : undefined}>
                  {n.label}
                </Link>
              </li>
            );
          })}
          <li>
            <Link href="/quote" aria-current={pathname === "/quote" ? "page" : undefined}>
              Get a quote
            </Link>
          </li>
          {phoneReady ? (
            <li>
              <a href={`tel:${phoneHref}`}>{phone}</a>
            </li>
          ) : null}
        </ul>
      </details>

    </header>
  );
}
