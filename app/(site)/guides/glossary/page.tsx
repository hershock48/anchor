import Link from "next/link";
import { glossary } from "@/lib/glossary";

export const metadata = {
  title: "Insurance words in plain English",
  description:
    "A short glossary of the insurance words people ask us about: declarations page, deductible, premium, PIP, mini-tort, endorsement and more.",
  alternates: { canonical: "/guides/glossary" },
};

/**
 * The glossary. lib/glossary.ts holds the words and the rules for adding
 * one. Each entry has an id, so any page can link straight to a word:
 * /guides/glossary#declarations-page.
 *
 * A definition list, because that is what this is, and a screen reader
 * announces each term with its definition.
 */
export default function Glossary() {
  return (
    <>
      <section className="pagehead">
        <div className="wrap" style={{ maxWidth: 820 }}>
          <p className="kicker">Guides</p>
          <h1>Insurance words in plain English</h1>
          <p className="lede" style={{ marginTop: 14 }}>
            These are the words that come up on a quote call. Each one is explained the way we
            would say it on the phone. Your own policy&rsquo;s wording decides what it covers, so
            ask us about anything that matters to you.
          </p>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="wrap" style={{ maxWidth: 820 }}>
          <dl className="gloss">
            {glossary.map((t) => (
              <div key={t.id} id={t.id}>
                <dt>
                  {t.term}
                  {t.aka ? <span className="gloss-aka"> also called {t.aka}</span> : null}
                </dt>
                <dd>
                  {t.def}
                  {t.more ? (
                    <>
                      {" "}
                      <Link href={t.more.href}>{t.more.label}</Link>
                    </>
                  ) : null}
                </dd>
              </div>
            ))}
          </dl>
          <p style={{ marginTop: 34 }}>
            Is there a word on your policy that is not here? <Link href="/contact">Ask us</Link> and
            we will explain it.
          </p>
        </div>
      </section>
    </>
  );
}
