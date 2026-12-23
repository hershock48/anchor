import Link from "next/link";
import { site, giving, lines, isPlaceholder, showReviewAsk } from "@/lib/site";
import Fact from "@/components/Fact";
import { getFacts } from "@/lib/content";
import { pipLevels } from "@/lib/pip";
import ReviewBand from "@/components/ReviewBand";
import AnchorHero from "@/components/AnchorHero";
import Wave from "@/components/Wave";
import Ticker from "@/components/Ticker";
import QuoteForm from "@/components/QuoteForm";
import { marketNotes } from "@/lib/ticker";

/**
 * Static, and no longer on a timer. The 300 second window existed to refresh
 * the market rail's baked-in share prices; that rail came off on September
 * 16, 2026 and took the site's only remote data source with it, so what is
 * left re-renders when the workroom saves a fact and calls
 * revalidatePath("/", "layout"), which is the only thing on this page that
 * changes between deploys.
 */

export async function generateMetadata() {
  const facts = await getFacts();
  return {
  /**
   * `absolute`, because this page has moved relative to the template. As
   * app/page.tsx it shared the root segment with the layout defining the
   * `%s | name` template, which only applies to CHILD segments, so the name
   * had to be written in (the homepage shipped with no brand in its title at
   * all before the August 2026 rename made somebody read the tab). The (site)
   * route group then made it a child segment, the template started applying,
   * and the tab read "Anchor Insurance | ... | Anchor Insurance" on
   * production for a day. `absolute` opts out of the template either way.
   */
  title: { absolute: `${site.name} | Independent agency in ${facts.contact.city}, Michigan` },
  description:
    "Auto, home and business insurance from an independent Michigan agency. We shop several carriers, and a percentage of what we earn comes back to the community.",
  alternates: { canonical: "/" },
  // The card leads with the tagline rather than the tab title. A page's
  // openGraph replaces the layout's wholesale, so the image comes along.
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${site.name} | ${site.tagline}`,
    description:
      "Independent auto, home and business insurance in Michigan. A percentage of what we earn comes back to the community.",
    url: "/",
    images: [
      {
        /* ?v= IS A CACHE KEY, NOT DECORATION. Phones and social sites cache
           a link card by its URL and keep the old picture for weeks. The
           card was redrawn on 29 September 2026 (tools/demo-og-card.html),
           so the URL moved with it. Bump this every time og.jpg is
           re-rendered, in BOTH places it appears. */
        url: "/og.jpg?v=2",
        width: 1200,
        height: 630,
        alt: `${site.name}. ${site.tagline}. An independent agency in Michigan.`,
      },
    ],
  },
  };
}

/** The hand-drawn underline. Glazed's own h1 puts one under "crave". */
function Underline() {
  return (
    <svg viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path
        d="M4 10 C 42 3, 88 3, 118 7 C 148 11, 178 8, 196 4"
        fill="none"
        stroke="var(--gold)"
        strokeWidth="7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default async function Home() {
  const facts = await getFacts();
  const cheapDrop = pipLevels.find((l) => l.id === "500k")!;
  /* Commercial leads the coverage section and the rest follow it, per the
     client. Split here rather than reordering lib/site.ts, because that array
     also drives /coverage, the footer and the sitemap, and the order that
     suits a homepage argument is not automatically the order that suits a
     directory. If she wants commercial first everywhere, move it there. */
  const commercial = lines.find((l) => l.slug === "business");
  const personal = lines.filter((l) => l.slug !== "business");

  return (
    <>
      {/* ── hero ──────────────────────────────────────────────────────────
          THE HEADLINE IS THE SHOPPING, THEN THE TAGLINE, from the 5 October
          2026 meeting. It read "Your policies, shopped. Our commission,
          shared." with the tagline as a separate line under it; the client
          dropped the commission line and moved the tagline up into the
          headline, so the separate tagline line went with it (the same words
          twice in a row would be a stutter). The second line is typed here
          because the underline needs its own element; it must match
          site.tagline in lib/site.ts, which the footer and link cards read.

          THE LINE ABOVE THE HEADLINE NAMES THE LINES SHE WRITES, also from
          that meeting, business first because commercial is where she wants
          the work. It replaced the "Independent agency · Michigan" kicker:
          a label and a sentence stacked over a two-line headline is three
          openers. "Independent" is still said in the lede, in plain words.

          MANCHESTER IS NOT NAMED IN THE MARKETING COPY, also hers: a town in
          the line above the headline would read as the only place she writes. The town still appears
          where it is a fact rather than a pitch (the contact page, the
          footer, the structured data), because that is what local search
          reads and removing it there would cost her the map listing. */}
      <section className="hero">
        {/* LIQUID GLASS. Five drifting orbs of colored light, and a smoked
            pane over the copy that frosts whatever passes under it. The orbs
            are decoration and hidden from assistive tech; globals.css carries
            the contrast arithmetic and the reason the anchor has no lens. */}
        <div className="hero-orbs" aria-hidden="true">
          <span className="orb orb-coral" />
          <span className="orb orb-aqua" />
          <span className="orb orb-lavender" />
          <span className="orb orb-sky" />
          <span className="orb orb-gold" />
        </div>
        <div className="wrap hero-in">
          <div className="hero-glass">
            <p className="hero-spec">
              Specializing in Michigan business, auto, home and life insurance.
            </p>
            <h1>
              Your policies, shopped.
              <br />
              Coverage that{" "}
              <em>
                gives back
                <Underline />
              </em>
              .
            </h1>
            <p className="lede hero-lede">
              We compare several carriers instead of selling one company&rsquo;s product.
              Then <strong>{giving.share}</strong> goes back to causes close to home.
            </p>
            <div className="hero-cta">
              {/* coral: the one bright button on the site, on the darkest
                  ground, for the one ask. globals.css says why there is only
                  one. */}
              <Link className="btn coral" href="/quote">
                Get a quote
              </Link>
              <Link className="btn onnavy ghost-on-navy" href="/giving">
                How the giving works
              </Link>
            </div>
            {/* The client's favourite line, so it is set as a feature rather
                than as fine print: globals.css, "the promise". */}
            <p className="hero-promise">
              <span>
                <span className="hero-promise-lead">No obligation.</span> We will tell you if
                we cannot beat what you already have.
              </span>
            </p>
          </div>

          <div className="hero-mark">
            <AnchorHero />
          </div>
        </div>
      </section>

      {/* ONE RAIL, NOT TWO. The market-quote rail came off on September 16,
          2026 at the client's word ("remove stock ticker"): live share prices
          on an agency's homepage read as somebody else's business, and it was
          also the one remote data source on the site. The Michigan facts stay,
          because the education is what she likes and what the site is for.
          lib/ticker.ts still holds the width budget for this rail. */}
      {/* SPEEDS KEPT FROM THE SEVEN-ITEM RAIL, measured 5 October 2026: it
          ran 2,341px in 112s on desktop (21px a second) and 1,846px in 112s
          below 1200 (16.5px a second). Three copies of four items is 4,242px
          a half above 1200, so 203s; one copy below is 1,116px, so 68s. If
          the items change, re-measure and redo the arithmetic. */}
      <Ticker
        tone="gold"
        seconds={203}
        narrowSeconds={68}
        wideCopies={3}
        reverse
        items={marketNotes.map((n) => (
          <span key={n}>
            <span className="tick-dot" />
            <span>{n}</span>
          </span>
        ))}
      />

      {/* ── what we offer ─────────────────────────────────────────────────
          Her running order, from the same meeting: scroll into how it works,
          which is the coverage and the person who explains it, THEN what the
          giving looks like, and the product knowledge kept separate from
          both. So coverage now leads the page and the giving follows it,
          where the giving card and a second giving pitch used to sit.

          COMMERCIAL LEADS IT ("really want to focus on commercial"). It is a
          card of its own above the grid rather than another equal tile,
          because a list of six in alphabetical comfort says nothing about
          where she wants the work. The blurb is the line's own, from
          lib/site.ts, so this cannot drift from /coverage/business. */}
      <section>
        <div className="wrap">
          <p className="kicker reveal">What we offer</p>
          <h2 className="reveal">Coverage, and a person who explains it</h2>
          <p className="lede reveal" style={{ marginTop: 12 }}>
            Every line has its own page, because &ldquo;we do auto and home&rdquo; is not an
            answer to a question anybody actually has.
          </p>

          {commercial ? (
            <Link href={`/coverage/${commercial.slug}`} className="cov-feature reveal">
              <div>
                <p className="kicker quiet">Where we put our weight</p>
                <h3>{commercial.name} insurance</h3>
                <p className="cov-feature-lede">{commercial.blurb}</p>
                <span className="cov-more" aria-hidden="true">
                  See commercial coverage
                </span>
              </div>
              <ul className="cov-feature-points">
                {commercial.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </Link>
          ) : null}

          <ul className="cov-grid">
            {personal.map((l) => (
              <li key={l.slug} className="reveal">
                <Link href={`/coverage/${l.slug}`} className={`cov-card acc-${l.slug}`}>
                  <h3>{l.name}</h3>
                  <p>{l.short}</p>
                  <span className="cov-more" aria-hidden="true">
                    Read more
                  </span>
                </Link>
              </li>
            ))}
            {/* THE SIXTH TILE IS AN ASK, NOT A SEVENTH LINE OF COVERAGE.
                With commercial lifted into its own card above, five lines
                were left for a three-column grid, which landed as three over
                two with a hole on the right, and as two, two and one alone at
                tablet width. Six divides evenly at three, two and one
                columns. The sixth is not an invented line of business: it is
                the declarations-page offer the coverage pages already make,
                in navy so it reads as a different kind of tile. If a real
                sixth personal line is ever added to lib/site.ts, this tile
                makes it seven and should come out. */}
            <li className="reveal">
              <Link href="/quote" className="cov-card cov-ask">
                <h3>Not sure which one?</h3>
                <p>
                  Send the declarations page from your current policy. We will tell you what is
                  missing and what is overbought.
                </p>
                <span className="cov-more" aria-hidden="true">
                  Ask us
                </span>
              </Link>
            </li>
          </ul>
        </div>
      </section>

      <Wave fill="var(--lime)" bg="var(--paper)" flip />

      {/* ── what giving back looks like ───────────────────────────────────
          One giving section, not two. A card and a headline used to make the
          case up at the top of the page and these three steps made it again
          four screens later; the argument is stronger once, after the
          coverage, which is the order the client asked for. */}
      <section className="band-navy band-lime" style={{ paddingTop: 40 }}>
        <div className="wrap">
          {/* The headline here was "Everybody says they give back. We built it
              in.", a contrast headline, and Kevin had it removed on
              2026-09-29 (glaze/standards.md, "the contrast that corrects
              nobody"). The section still needs a heading, so the plain label
              that was the kicker is the heading now. Do not write a clever
              one back in. */}
          <p className="kicker reveal">Our giving</p>
          <h2 className="reveal">What giving back looks like</h2>
          <p className="lede reveal" style={{ marginTop: 16, maxWidth: "62ch" }}>
            Almost every independent agency in the country donates to something, and it usually
            amounts to one sentence in a footer. Ours is part of how the agency is set up, and
            every cause gets told about properly: the organization, the reason, the result.
          </p>

          <ol className="steps">
            <li className="reveal">
              <span className="step-n" aria-hidden="true">
                1
              </span>
              <h3>We set a share aside</h3>
              <p>
                A percentage of what this agency earns goes to local giving. It comes out of
                our commission, so nothing is ever added to your premium.
              </p>
            </li>
            <li className="reveal">
              <span className="step-n" aria-hidden="true">
                2
              </span>
              <h3>We pick close to home</h3>
              <p>
                A school program, a shelter, a food bank, the fund a neighbor set up, in the
                communities the policies come from.
              </p>
            </li>
            <li className="reveal">
              <span className="step-n" aria-hidden="true">
                3
              </span>
              <h3>We tell you about it</h3>
              <p>
                Each cause goes up on our social pages as it happens: who they are, why we
                picked them, and what came of it.
              </p>
            </li>
          </ol>

          <div className="give-cta reveal">
            <Link className="btn onnavy" href="/giving">
              Read the whole program
            </Link>
            <p>
              A donation is never tied to a particular policy, and no customer can direct one.
              Michigan rules require both, and we would run it that way anyway.
            </p>
          </div>
        </div>
      </section>

      <Wave fill="var(--paper)" bg="var(--lime)" />

      {/* ── what we explain ──────────────────────────────────────────────
          PRODUCT KNOWLEDGE, KEPT SEPARATE FROM THE PRODUCT LIST, which is the
          client's own distinction: what we offer is one question and what we
          can explain is another, and running them together made the homepage
          read as one long brochure.

          The PIP calculator moved off this page to the page it has always
          had ("likes the PIP, wants it on its own page"). The number stays
          here as the reason to go there, at reading size rather than as the
          200px display figure, which is now the picture on the tool's own
          page where it belongs. */}
      <section>
        <div className="wrap">
          <p className="kicker reveal">What we explain</p>
          <h2 className="reveal">The parts nobody walks you through</h2>
          <p className="lede reveal" style={{ marginTop: 12 }}>
            Coverage is sold in levels and endorsements almost nobody explains, and the choices
            cost real money. These are ours to explain whether or not you ever buy anything
            from us.
          </p>

          <ul className="cov-grid two">
            <li className="reveal">
              <Link href="/tools/michigan-pip" className="cov-card acc-auto">
                <h3>What each Michigan PIP level saves you</h3>
                <p>
                  Dropping from unlimited medical to $500,000 saves about {cheapDrop.savings}%.
                  Not thirty percent. All six levels, with the eligibility rules most sites get
                  wrong.
                </p>
                <span className="cov-more" aria-hidden="true">
                  Open the tool
                </span>
              </Link>
            </li>
            <li className="reveal">
              <Link href="/guides" className="cov-card acc-umbrella">
                <h3>The guides</h3>
                <p>
                  Mini-tort, excess attendant care, storm claims after March 6, and why your
                  rate still depends on where you live.
                </p>
                <span className="cov-more" aria-hidden="true">
                  Read the guides
                </span>
              </Link>
            </li>
          </ul>
        </div>
      </section>

      {/* ── carriers ─────────────────────────────────────────────────────── */}
      <section className="band-sand" style={{ paddingTop: 44, paddingBottom: 44 }}>
        <div className="wrap">
          <p className="kicker quiet reveal">Who we place with</p>
          {site.carriers.length > 0 ? (
            <>
              <ul className="carrier-wall reveal">
                {site.carriers.map((c) => (
                  <li key={c.name}>{c.name}</li>
                ))}
              </ul>
              {/* Her words, 20 October 2026: "commercial carriers, and more,
                  not exclusively home and auto." The list is names, not
                  logos; lib/site.ts says why. */}
              <p className="carrier-more reveal">
                And more, for personal and commercial lines alike. The list above is not the
                whole of it: we shop whichever of our carriers fits you.
              </p>
            </>
          ) : (
            <p className="lede reveal" style={{ marginTop: 10 }}>
              <span className="ph">Carrier list to come</span>. This is where the companies we
              place with get named. It stays blank until the appointments are confirmed rather
              than filled with logos we are not entitled to show.
            </p>
          )}
        </div>
      </section>

      {/* ── the review ask, on the same sand ground as the carriers ────────
          Archived until there are reviews to show: showReviewAsk in
          lib/site.ts says why and how it comes back. */}
      {showReviewAsk && (
        <section className="band-sand" style={{ paddingTop: 0, paddingBottom: 52 }}>
          <div className="wrap reveal">
            <ReviewBand />
          </div>
        </section>
      )}

      <Wave fill="var(--gold)" bg="var(--sand)" />

      {/* ── get a quote ──────────────────────────────────────────────────
          "Add Get a quote on the homepage", from the same meeting. The page
          had two quote BUTTONS, in the header and the hero, and no quote
          section: it closed on a different ask entirely (send us your
          declarations page). That ask is the better second line, so it sits
          under this one rather than replacing it. */}
      <section className="closeband" id="quote">
        <div className="wrap close-in with-card reveal">
          <div>
            {/* REWRITTEN 2026-09-29. This read "Four fields. Then a person calls
                you." over a paragraph that opened on a verbless list, leaned on
                "a conversation rather than a form" and closed on a punchline.
                Kevin caught the headline; glaze/standards.md ("Write like a
                person") names the rest: the fragment, the contrast that
                corrects nobody, the neat landing. What passes is one idea per
                sentence, subject then verb. Do not tighten these back into
                fragments because they scan better. The headline is Kevin's
                own wording, the same day. */}
            <h2>Fill this out and we will give you a jingle.</h2>
            <p className="lede" style={{ marginTop: 14 }}>
              We ask for your name, your phone number, your ZIP and what you need covered, and
              we go through the rest with you on the call. You can also send the declarations
              page from your current policy, and we will tell you whether we can do better,
              including when we cannot.
            </p>
            {/* The call button sits under the words now, because the form took
                the column it used to share with a link to the form. Plain
                ghost: navy text on gold passes, white on gold does not. */}
            <p className="close-call">
              {!isPlaceholder(facts.contact.phone) ? (
                <a className="btn ghost" href={`tel:${facts.contact.phoneHref}`}>
                  Call {facts.contact.phone}
                </a>
              ) : (
                <span className="close-ph">
                  Phone: <Fact value={facts.contact.phone} />
                </span>
              )}
            </p>
          </div>
          {/* THE FORM ITSELF, since 23 December 2026. Her note of 16 September
              asked for "Get a quote on the homepage", and what she got was a
              button on the homepage that went to the quote page. The four
              boxes are here now, on a cream card so every color pair in the
              form is one that is already measured; nothing is set on the
              gold. QuoteForm.tsx has the rest, including why the request is
              sent before the optional questions are shown. */}
          <div className="close-card">
            <QuoteForm variant="band" />
          </div>
        </div>
      </section>
    </>
  );
}
