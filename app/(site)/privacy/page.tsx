import { site, isPlaceholder } from "@/lib/site";
import Fact from "@/components/Fact";
import { getFacts } from "@/lib/content";

export const metadata = {
  title: "Privacy",
  description: "What this site collects, where it goes, and how long it is kept.",
  alternates: { canonical: "/privacy" },
};

export default async function Privacy() {
  const facts = await getFacts();
  return (
    <>
      <section className="pagehead">
        <div className="wrap" style={{ maxWidth: 760 }}>
          <p className="kicker">Privacy</p>
          <h1>What we collect and where it goes</h1>
          <p className="lede" style={{ marginTop: 14 }}>
            Short, specific, and written to be read. A privacy page that nobody can follow is
            not a privacy page.
          </p>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="wrap prose" style={{ maxWidth: 760 }}>
          <h2>The quote form</h2>
          <p>
            The form asks for a name, a phone number, a ZIP code and optionally an email
            address, a street address, who covers you now and when it renews. That is all it
            asks for. If you mistype your phone number you can correct it for two hours after
            you send the form, from the same screen.
          </p>
          <p>
            <strong>It deliberately does not ask for dates of birth, driver&rsquo;s license
            numbers or vehicle identification numbers.</strong> A rater needs those, but they come up on the phone, with a person.
          </p>

          <h2>Where it goes</h2>
          <p>
            A submission goes into {site.legalName}&rsquo;s private workroom, so your request
            is not lost between calls. A backup copy is also recorded in the site&rsquo;s server
            logs, which the site operator can access. Email delivery to the agency is not
            connected yet. Your information is not sold or shared with a lead broker, and it
            is not handed to a carrier unless we are quoting you with that carrier at your request.
          </p>
          <p>
            Nobody outside the agency can see that list. It holds what you typed on the form
            and the notes we make while working on your quote, and nothing else about you.
          </p>
          {/* ONLY BEFORE LAUNCH, like the box on the about page. It is a
              question to the client and it was on a public page. After
              launch it must be a sentence with her number in it: the
              README's launch list will not let the flag flip without one,
              because this page's own description promises "how long it is
              kept". */}
          {!site.urlConfirmed && (
            <p className="ph-block">
              <span className="ph">Your answer goes here</span>: how long you want to keep a quote
              request you did not write. Tell us the number of months and this box becomes
              that sentence.
            </p>
          )}

          <h2>Payments</h2>
          <p>
            <strong>This site does not take payments.</strong> There is no checkout on it, it
            holds no card numbers, no policy numbers and no billing details, and it keeps no
            list of customers. Premiums are paid the way your policy says: to your carrier, or
            to the agency directly. If that ever changes, this page changes with it before the
            first payment, not after.
          </p>

          <h2>Calls and texts</h2>
          <p>
            The form asks you to agree that we may call or text you about your request. That
            consent is for this request only. Replying STOP to a text ends them, and asking us
            on the phone works just as well.
          </p>

          <h2>What this site tracks</h2>
          <p>
            No advertising trackers and no third-party analytics that follow you elsewhere. The
            fonts are served from this site&rsquo;s own domain, not loaded from Google,
            so visiting this page does not tell anyone else you were here.
          </p>

          <h2>The giving program</h2>
          <p>
            The giving pages ask nothing of you. There is no signup and no list, and no
            donation is ever connected to a policy. Michigan rules would not allow a
            policyholder to direct one anyway.
          </p>

          <h2>Questions</h2>
          <p>
            Ask us. {isPlaceholder(facts.contact.email) ? (
              <Fact value={facts.contact.email} />
            ) : (
              <a href={`mailto:${facts.contact.email}`}>{facts.contact.email}</a>
            )}
            .
          </p>
        </div>
      </section>
    </>
  );
}
