import Link from "next/link";
import { site, giving } from "@/lib/site";
import Fact from "@/components/Fact";
import { getFacts } from "@/lib/content";
import SocialPages from "@/components/SocialPages";

export async function generateMetadata() {
  const facts = await getFacts();
  return {
  title: "About",
  description: `${site.legalName}, an independent insurance agency in ${facts.contact.city}, Michigan.`,
  alternates: { canonical: "/about" },
  };
}

export default async function About() {
  const facts = await getFacts();
  return (
    <>
      <section className="pagehead">
        <div className="wrap">
          <p className="kicker">About</p>
          <h1>Why we built the agency this way</h1>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="wrap prose-2">
          <div>
            {/* THIS IS THE ONE PAGE THAT CANNOT BE WRITTEN WITHOUT HER.
                It is placeholder prose on purpose and it is on the README
                checklist. The real version comes out of a recorded hour with
                the owner, in her own words. Anything invented here would be
                the single most damaging thing on the site, because the whole
                brand rests on being believable. */}
            {/* Written TO her. This box read "Her story goes here ... in her
                own words" until 23 December 2026, which is a note the studio
                left for itself on a page she is the one reading. The house
                rule since 2 December: a before-launch box speaks to the
                client as "you". */}
            {/* ONLY BEFORE LAUNCH. This box is a note to the client, and it
                was on a page any visitor could open. It shows while the
                site is still on the studio's address (urlConfirmed false)
                and is gone the day the site moves to hers. If her story is
                not written by then the page opens on "What independent
                means", which reads fine and says less: the README's launch
                list carries it. */}
            {!site.urlConfirmed && (
              <p className="ph-block">
                <span className="ph">Your story goes here</span>, written from a recorded
                conversation in your own words. Why you started the agency, why the giving is
                built into it, what you did before this, and who you are in this town.
              </p>
            )}

            <h2>What independent means</h2>
            <p>
              We are not a captive agent for one insurance company. We hold appointments with
              several carriers and we compare them for you, which means the recommendation can
              actually change based on your situation instead of always landing on the same product.
            </p>
            <p>
              It also means that when a carrier stops being competitive, we can move you
              instead of defending them.
            </p>

            {/* Was "The giving is the point, not the marketing", the "X, not
                Y" form, removed by Kevin on 2026-09-29. A plain label in the
                same voice as "The agency" beside it. */}
            <h2>The giving</h2>
            <p>
              {giving.share.charAt(0).toUpperCase() + giving.share.slice(1)} comes back to
              causes in the community. We pick them close to home, and we post each one as it
              happens on <SocialPages facebook={facts.social.facebook} />, with who they are,
              why we picked them and what came of it.
            </p>
            <p>
              We are new, so the record starts short, and we would rather it grow honestly
              than look padded. <Link href="/giving">How the giving works.</Link>
            </p>
          </div>

          <aside className="side">
            <h2>The agency</h2>
            <dl className="factlist">
              {/* There was a "Doing business as" row here when the site ran
                  under the Insurance for a Cause name. The client folded
                  everything under Anchor Insurance on August 28, 2026, and
                  "Anchor Insurance" is a short form, not a registered DBA, so
                  claiming it as one would be a false fact on the about page. */}
              <dt>Legal name</dt>
              <dd>{site.legalName}</dd>
              <dt>Owner</dt>
              <dd>
                <Fact value={facts.owner.name} />
                {/* Her title under her name, from her answers of 20 October
                    2026. It lives in lib/site.ts (owner.title) and this is
                    the one place on the customer site that shows it. */}
                <span className="factlist-title">{facts.owner.title}</span>
              </dd>
              <dt>Licensed in</dt>
              <dd>{facts.license.states.join(", ")}</dd>
              <dt>Producer license</dt>
              <dd><Fact value={facts.license.producerNumber} /></dd>
              <dt>NPN</dt>
              <dd><Fact value={facts.license.npn} /></dd>
            </dl>
            <p className="side-fine">
              You can check any Michigan producer&rsquo;s license and complaint history through
              the Department of Insurance and Financial Services. We would rather you did.
            </p>
          </aside>
        </div>
      </section>
    </>
  );
}
