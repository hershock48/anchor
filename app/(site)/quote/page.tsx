import Link from "next/link";
import QuoteForm from "@/components/QuoteForm";
import OpenNow from "@/components/OpenNow";
import { isPlaceholder } from "@/lib/site";
import Fact from "@/components/Fact";
import { getFacts } from "@/lib/content";

export const metadata = {
  title: "Get a quote",
  description:
    "Four fields and we will call you back. An independent Michigan agency shopping several carriers for you.",
  alternates: { canonical: "/quote" },
};

/**
 * Static on purpose. Reading `searchParams` here forced a dynamic render, and
 * the router's prefetch of a dynamic route 307'd and then failed in the
 * console on every page that links here. The `?line=` hint is read inside
 * QuoteForm instead, which is already a client component, so the page is
 * static and the prefetch is clean.
 */
export default async function Quote() {
  const facts = await getFacts();
  return (
    /* data-quote-scope: once the form is sent it marks this wrapper, and the
       stylesheet swaps the headline's two halves. The headline went on
       saying "Fill this out" above a box that said "Got it". */
    <div data-quote-scope>
      <section className="pagehead">
        <div className="wrap">
          <p className="kicker">Get a quote</p>
          {/* Kevin's wording, 2026-09-29. It replaced "Four fields. Then a
              person calls you.", a verbless fragment and a punchline, which
              glaze/standards.md rules out. Same words as the homepage's
              closing band so the two never drift apart. */}
          <h1>
            <span className="q-ask">Fill this out and we will give you a jingle.</span>
            <span className="q-sent">Your request is in.</span>
          </h1>
          <p className="lede" style={{ marginTop: 14 }}>
            We are independent, so this gets shopped across several carriers instead of one company&rsquo;s rater. If we cannot beat what you have, we will say so.
          </p>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="wrap qf-grid">
          <QuoteForm email={isPlaceholder(facts.contact.email) ? undefined : facts.contact.email} />
          <aside className="side">
            <h2>Rather just talk?</h2>
            {!isPlaceholder(facts.contact.phone) ? (
              <>
                <p><a className="btn ghost" href={`tel:${facts.contact.phoneHref}`}>Call {facts.contact.phone}</a></p>
                <OpenNow rows={facts.hours} />
              </>
            ) : (
              <p>Phone: <Fact value={facts.contact.phone} /></p>
            )}
            <h2 style={{ marginTop: 26 }}>What happens next</h2>
            <ol className="sidesteps">
              <li>We call you back, same business day where we can.</li>
              <li>We ask the details a rater needs. That part is a conversation, not a form.</li>
              <li>You get options with the differences explained, not just prices.</li>
            </ol>
            <p className="side-fine">
              Not sure what a word means? <Link href="/guides/glossary">Insurance words in plain English.</Link>
            </p>
            <p className="side-fine">
              Submitting this does not bind coverage and does not change the policy you have
              now.
            </p>
          </aside>
        </div>
      </section>
    </div>
  );
}
