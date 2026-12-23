import { site, isPlaceholder } from "@/lib/site";
import { getFacts } from "@/lib/content";
import { siteOrigin } from "@/lib/url";
import { openingHours } from "@/lib/hours";

/**
 * InsuranceAgency structured data.
 *
 * launch.md requires LocalBusiness data with hours and address on the homepage,
 * and the Griffin Claw proposal makes "no LocalBusiness schema anywhere" one of
 * its findings, so shipping without it would be us doing the thing we charge
 * other people for.
 *
 * BUT: every field it wants is a placeholder right now. Address, phone and
 * hours are all unknown, and structured data is a machine-readable claim to
 * Google about a real business. Emitting "[phone]" as a telephone number is not
 * a placeholder any more, it is a false fact published in the one format that
 * gets believed without a human looking at it.
 *
 * So this emits only what is actually known and OMITS the rest. When the facts
 * arrive, in lib/site.ts or through the workroom, they appear here automatically, because every field is
 * gated on the same isPlaceholder check the visible pages use. The missing ones
 * are on the README checklist.
 *
 * InsuranceAgency rather than LocalBusiness: it is a subtype of LocalBusiness,
 * so it satisfies anything expecting the parent while being more specific.
 */
export default async function LocalBusinessSchema() {
  const origin = siteOrigin();
  const facts = await getFacts();

  // Machine-readable or absent. lib/hours.ts says why "By appointment" and
  // "Closed" produce no row at all rather than a description nobody parses.
  const hours = openingHours(facts.hours.filter((h) => !isPlaceholder(h.open)));

  const address: Record<string, string> = { "@type": "PostalAddress" };
  if (!isPlaceholder(facts.contact.street)) address.streetAddress = facts.contact.street;
  address.addressLocality = facts.contact.city;
  address.addressRegion = facts.contact.state;
  if (!isPlaceholder(facts.contact.zip)) address.postalCode = facts.contact.zip;
  address.addressCountry = "US";

  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "InsuranceAgency",
    name: site.name,
    legalName: site.legalName,
    // The former DBA, kept as an alternate name so anything that indexed the
    // agency under it before the August 2026 rename still resolves here.
    alternateName: "Insurance for a Cause",
    url: origin,
    logo: `${origin}/icon.png`,
    image: `${origin}/og.jpg`,
    slogan: site.tagline,
    description:
      "An independent Michigan insurance agency. We compare several carriers instead of selling one company’s product, and a percentage of what we earn goes back to local causes.",
    address,
    areaServed: { "@type": "State", name: "Michigan" },
    knowsAbout: [
      "Auto insurance",
      "Homeowners insurance",
      "Renters insurance",
      "Umbrella insurance",
      "Life insurance",
      "Commercial insurance",
      "Michigan no-fault personal injury protection",
    ],
  };

  // Only real values. A placeholder in structured data is a false fact in the
  // one format nobody eyeballs before believing it.
  // The digits-only form with the country code, which is what Google asks
  // for in `telephone`; the display form is for people and stays on the page.
  if (!isPlaceholder(facts.contact.phone)) data.telephone = facts.contact.phoneHref;
  if (!isPlaceholder(facts.contact.email)) data.email = facts.contact.email;
  if (hours.length) data.openingHoursSpecification = hours;

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJsonForScript(data) }}
    />
  );
}

/**
 * JSON that cannot end the script tag it is printed inside.
 *
 * THIS COMPONENT USED TO SAY its data was "a literal object we built, never
 * from user input", and that stopped being true on 1 September 2026, when
 * the workroom's facts screen began feeding the street, the city, the email
 * and the hours into it. JSON.stringify escapes quotes and leaves `<` alone,
 * so a street address of `</script><script>...` closed this tag and ran
 * whatever followed, on every page of the public site, for every visitor.
 * Found on 23 December 2026 by typing exactly that into the facts screen.
 *
 * It needed the workroom passcode, so it was not open to the internet. But
 * the passcode can be four characters, and "anyone who learns it can change
 * her phone number" is a much smaller sentence than "anyone who learns it can
 * run code in her customers' browsers".
 *
 * Escaping at the point of output is the fix that cannot be forgotten: it
 * holds for facts stored before the input check existed and for any field
 * added later. `<`, `>` and `&` become their \u forms, which JSON parsers
 * read back as the same characters, so the data is unchanged. U+2028 and
 * U+2029 are legal in JSON and line terminators to older script parsers.
 */
function safeJsonForScript(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
