import QuoteForm from "@/components/QuoteForm";
import Fact from "@/components/Fact";
import { isPlaceholder } from "@/lib/site";
import type { Facts } from "@/lib/content";

/**
 * The gold band with the quote form in it.
 *
 * It closed the homepage alone until 26 December 2026. A usability pass that
 * day found every coverage page sending people to another page to ask for a
 * price on the thing they had just read about, so the band is a component
 * and the coverage pages end on it too, with their own line already chosen.
 *
 * THE HEADLINE IS KEVIN'S WORDING (29 September 2026) and is the same
 * sentence as the quote page's, so the three cannot drift. It has a second
 * half that the stylesheet shows once the form has been sent
 * ([data-quote-scope], .q-ask and .q-sent in globals.css): before that fix
 * the band went on saying "Fill this out" beside a box that said "Got it".
 *
 * The call button is a plain ghost: navy text on gold passes, white on gold
 * does not.
 */
export default function QuoteBand({
  facts,
  line,
  children,
}: {
  facts: Facts;
  /** A coverage slug to preselect in the form. */
  line?: string;
  /** The paragraph under the headline, shown until the form is sent. */
  children: React.ReactNode;
}) {
  const phoneReady = !isPlaceholder(facts.contact.phone);
  const email = isPlaceholder(facts.contact.email) ? undefined : facts.contact.email;
  return (
    <section className="closeband" id="quote" data-quote-scope>
      <div className="wrap close-in with-card reveal">
        <div>
          <h2>
            <span className="q-ask">Fill this out and we will give you a jingle.</span>
            <span className="q-sent">Your request is in.</span>
          </h2>
          <p className="lede q-ask" style={{ marginTop: 14 }}>
            {children}
          </p>
          <p className="lede q-sent" style={{ marginTop: 14 }}>
            We will call you at the number you gave us. If you would rather not wait, call us.
          </p>
          <p className="close-call">
            {phoneReady ? (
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
        {/* On a cream card so every color pair in the form is one that is
            already measured; nothing is set on the gold. */}
        <div className="close-card">
          <QuoteForm variant="band" line={line} email={email} />
        </div>
      </div>
    </section>
  );
}
