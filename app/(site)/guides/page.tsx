import Link from "next/link";
import { guides } from "@/lib/guides";

export const metadata = {
  title: "Guides",
  description:
    "Plain explanations of the Michigan coverage rules people actually ask about: mini-tort, attendant care, and why your address still affects your rate.",
  alternates: { canonical: "/guides" },
};

export default function GuidesIndex() {
  return (
    <>
      <section className="pagehead">
        <div className="wrap">
          <p className="kicker">Guides</p>
          <h1>The questions we get asked</h1>
          <p className="lede" style={{ marginTop: 14 }}>
            Written out properly, so you can read the answer at eleven at night without calling
            anybody.
          </p>
        </div>
      </section>
      <section style={{ paddingTop: 0 }}>
        <div className="wrap">
          <ul className="guide-list">
            {/* The no-fault guide has a page of its own (the client's word,
                16 September) and was not listed here, so the page called
                Guides left out the biggest one. */}
            <li className="reveal">
              <Link href="/tools/michigan-pip">
                <h2>The no-fault guide: what each PIP level saves you</h2>
                <p>All six levels of Michigan personal injury protection, and who can pick each.</p>
              </Link>
            </li>
            {guides.map((g) => (
              <li key={g.slug} className="reveal">
                <Link href={`/guides/${g.slug}`}>
                  <h2>{g.title}</h2>
                  <p>{g.dek}</p>
                </Link>
              </li>
            ))}
            <li className="reveal">
              <Link href="/guides/glossary">
                <h2>Insurance words in plain English</h2>
                <p>Declarations page, deductible, endorsement and the rest, a sentence or two each.</p>
              </Link>
            </li>
          </ul>
        </div>
      </section>
    </>
  );
}
