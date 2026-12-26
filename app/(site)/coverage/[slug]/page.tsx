import Link from "next/link";
import { notFound } from "next/navigation";
import { lines, isPlaceholder } from "@/lib/site";
import Fact from "@/components/Fact";
import { getFacts } from "@/lib/content";
import QuoteBand from "@/components/QuoteBand";
import Wave from "@/components/Wave";

export function generateStaticParams() {
  return lines.map((l) => ({ slug: l.slug }));
}

/** Every route gets its own title and description. A shared one is a finding
 *  we make about other people's sites. */
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const facts = await getFacts();
  const line = lines.find((l) => l.slug === slug);
  if (!line) return {};
  return {
    title: `${line.name} insurance in ${facts.contact.city}, Michigan`,
    description: line.short,
    alternates: { canonical: `/coverage/${line.slug}` },
  };
}

export default async function CoveragePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const facts = await getFacts();
  const line = lines.find((l) => l.slug === slug);
  if (!line) notFound();

  const others = lines.filter((l) => l.slug !== slug);

  return (
    <>
      <section className={`pagehead acc-${line.slug}`}>
        <div className="wrap">
          <p className="kicker">Coverage</p>
          <h1>{line.name}</h1>
          <p className="lede" style={{ marginTop: 14 }}>
            {line.blurb}
            {/* One name for the line, everywhere: Business. "Commercial" is
                the word a policy and a search use, so it is said once here
                and explained in the glossary. */}
            {line.slug === "business" ? " It is also called commercial insurance." : null}
          </p>
          {/* To the form at the foot of this page, with this line already
              chosen. It used to leave for /quote. */}
          <p style={{ marginTop: 22 }}>
            <a className="btn" href="#quote">
              Get a {line.name.toLowerCase()} quote
            </a>
          </p>
        </div>
      </section>

      {/* This section had paddingTop: 0, which was right while the page head
          above it was plain paper and wrong from the day the head became a
          band of the line's color: the first heading sat flush against the
          band's bottom rule. globals.css, .after-head. */}
      <section className="after-head">
        <div className="wrap prose-2">
          <div>
            <h2>What we go through with you</h2>
            <ul className="ticks">
              {line.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            {line.slug === "auto" ? (
              <p className="callout">
                Before you pick a personal injury protection level, look at what each one
                actually saves. <Link href="/tools/michigan-pip">Our no-fault guide lists all six.</Link>
              </p>
            ) : null}

            {/* The cross-sell, per the client: prompts to ask, never advice
                about anyone's specific policy. The site has no idea what a
                visitor's policy says, and is built not to know, so every card
                is an invitation into the quote flow with the line preselected. */}
            {line.pairs.length > 0 && (
              <>
                <h2 style={{ marginTop: 34 }}>Worth pricing on the same call</h2>
                <div className="rules" style={{ marginTop: 18 }}>
                  {line.pairs.map((p) => {
                    const other = lines.find((l) => l.slug === p.line);
                    if (!other) return null;
                    return (
                      <div className={`card acc-${other.slug}`} key={p.line}>
                        <h3>{other.name}</h3>
                        <p>{p.reason}</p>
                        <p style={{ marginTop: 10 }}>
                          <Link href={`/quote?line=${other.slug}`}>
                            Ask for {/^[aeiou]/i.test(other.name) ? "an" : "a"}{" "}
                            {other.name.toLowerCase()} price too
                          </Link>
                        </p>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
          <aside className="side">
            <h2>Ask a person</h2>
            <p>
              {isPlaceholder(facts.contact.email) ? (
                "Send us"
              ) : (
                <a href={`mailto:${facts.contact.email}`}>Email us</a>
              )}{" "}
              the{" "}
              <Link href="/guides/glossary#declarations-page">declarations page</Link> from your
              current policy, which is the summary at the front. We will read it and tell you
              plainly what is missing and what is overbought.
            </p>
            {!isPlaceholder(facts.contact.phone) ? (
              <p><a className="btn ghost" href={`tel:${facts.contact.phoneHref}`}>Call {facts.contact.phone}</a></p>
            ) : (
              <p>Phone: <Fact value={facts.contact.phone} /></p>
            )}
            <h2 style={{ marginTop: 26 }}>Other coverage</h2>
            <ul className="sidelist">
              {others.map((o) => (
                <li key={o.slug} className={`acc-${o.slug}`}><Link href={`/coverage/${o.slug}`}>{o.name}</Link></li>
              ))}
            </ul>
          </aside>
        </div>
      </section>

      <Wave fill="var(--gold)" bg="var(--paper)" />
      <QuoteBand facts={facts} line={line.slug}>
        We ask for your name, your phone number and your ZIP code, and we go through the rest
        with you on the call. We compare several carriers for {line.name.toLowerCase()} coverage
        and tell you if we cannot beat what you have.
      </QuoteBand>
    </>
  );
}
