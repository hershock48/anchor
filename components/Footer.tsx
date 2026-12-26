import Link from "next/link";
import { Mark, Wordmark } from "./Logo";
import GlazedPlate from "./GlazedPlate";
import { site, giving, lines, isPlaceholder } from "@/lib/site";
import Fact from "@/components/Fact";
import { getFacts } from "@/lib/content";
import { directionsHref } from "@/lib/directions";

export default async function Footer() {
  const facts = await getFacts();
  const phoneReady = !isPlaceholder(facts.contact.phone);
  const emailReady = !isPlaceholder(facts.contact.email);
  const addressReady = !isPlaceholder(facts.contact.street) && !isPlaceholder(facts.contact.zip);
  const address = (
    <>
      <Fact value={facts.contact.street} />
      <br />
      {facts.contact.city}, {facts.contact.state} <Fact value={facts.contact.zip} />
    </>
  );

  return (
    <footer className="site-foot">
      <div className="wrap foot-in">
        <div className="foot-brand">
          <Mark width={44} reverse />
          {/* The same wordmark as the header, reversed. The accessible name is
              the text itself, "anchor insurance". */}
          <p className="foot-name">
            <Wordmark ink="#fff" sub="#a8b9c6" />
          </p>
          <p className="foot-tag">{site.tagline}</p>
          <p className="foot-legal">
            The full name on the license is {site.legalName}. An independent agency, which means we shop several carriers for you instead of selling one company&rsquo;s product.
          </p>
        </div>

        <nav className="foot-col" aria-label="Coverage">
          <h2>Coverage</h2>
          <ul>
            {lines.map((l) => (
              <li key={l.slug}>
                <Link href={`/coverage/${l.slug}`}>{l.name}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="foot-col" aria-label="More">
          <h2>More</h2>
          <ul>
            <li><Link href="/giving">Our giving</Link></li>
            <li><Link href="/tools/michigan-pip">No-fault guide</Link></li>
            <li><Link href="/guides">Guides</Link></li>
            <li><Link href="/about">About</Link></li>
            <li><Link href="/contact">Contact</Link></li>
            <li><Link href="/privacy">Privacy</Link></li>
          </ul>
        </nav>

        <div className="foot-col">
          <h2>Reach us</h2>
          <ul>
            <li>
              {phoneReady ? (
                <a href={`tel:${facts.contact.phoneHref}`}>{facts.contact.phone}</a>
              ) : (
                <Fact value={facts.contact.phone} />
              )}
            </li>
            <li>
              {emailReady ? (
                <a href={`mailto:${facts.contact.email}`}>{facts.contact.email}</a>
              ) : (
                <Fact value={facts.contact.email} />
              )}
            </li>
            {/* A link to directions when the address is real: on a phone
                it opens the maps app. lib/directions.ts. */}
            <li className="foot-addr">
              {addressReady ? (
                <a href={directionsHref(facts.contact)} aria-label={`Directions to ${facts.contact.street}, ${facts.contact.city}`}>
                  {address}
                </a>
              ) : (
                address
              )}
            </li>
          </ul>
          {/* The hours were on the contact page and nowhere else, so a
              visitor on any other page had to go and find them. */}
          <dl className="foot-hours">
            {facts.hours.map((h) => (
              <div key={h.days}>
                <dt>{h.days}</dt>
                <dd>{isPlaceholder(h.open) ? <Fact value={h.open} /> : h.open}</dd>
              </div>
            ))}
          </dl>
          <p className="foot-lic">
            Michigan producer license <Fact value={facts.license.producerNumber} />
            <br />
            NPN <Fact value={facts.license.npn} />
            <br />
            Licensed in {facts.license.states.join(", ")}.
          </p>
        </div>
      </div>

      {/* ONE STANDING LINE ABOUT THE GIVING, where there were two paragraphs
          under every page. The disclosure a reader of an advertisement is
          owed stays here; the rule about who the causes may be moved to the
          rules section of the giving page, which this links to. lib/site.ts,
          EXCLUSION_NOTE, has the history. */}
      <div className="wrap foot-give">
        <p>
          {giving.DISCLOSURE} <Link href="/giving#rules">The rules our giving runs under.</Link>
        </p>
      </div>

      <div className="wrap foot-bottom">
        {/* No year. `new Date()` in a statically generated page freezes at
            build time, so a "dynamic" copyright year is a lie that gets more
            wrong every January. A notice without one is never stale. */}
        <p>&copy; {site.legalName}. All rights reserved.</p>
        <p>
          Nothing on this site is a contract, a quote, or a binder. Coverage exists only
          when a carrier issues a policy.
        </p>
      </div>

      <GlazedPlate line="Baked by" />
    </footer>
  );
}
