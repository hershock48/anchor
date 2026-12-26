/**
 * Every business fact on this site lives here.
 *
 * The rule from glaze.md: a correction is one edit. If a surface cannot read
 * from this file, it gets named in the README. Right now there is exactly one
 * such surface and it is named there: the proposal and logo pages under
 * `public/pitch/`, which are hand-written static HTML on purpose so they can be
 * edited on a phone.
 *
 * SINCE SEPTEMBER 1, 2026, THE CLIENT CAN EDIT SOME OF THESE HERSELF. The
 * workroom's facts screen stores edits for the fields whitelisted in
 * `lib/workroom/facts-def.ts` (owner name, phone, email, address, hours,
 * license numbers, two links), and `lib/content.ts` lays those over this
 * file for every customer page. This file is still the seed and the safety
 * net: an edit never destroys a value here, and clearing the edit restores
 * it. Read `getFacts()` on a customer page, never this object directly, for
 * any field on that whitelist. Everything else (names, tagline, carriers,
 * the giving program) is still only here, on purpose.
 *
 * PLACEHOLDER means the client has not supplied it yet. Every one of these is
 * an unchecked box in the README and must be said out loud at handover.
 * A placeholder that ships silently reads to a visitor as a real number.
 */

export type Placeholder = `PLACEHOLDER:${string}`;
export const isPlaceholder = (v: string): boolean => v.startsWith("PLACEHOLDER:");

/** Strips the marker for display, leaving a visibly bracketed blank. */
export const ph = (v: string): string =>
  isPlaceholder(v) ? `[${v.slice("PLACEHOLDER:".length)}]` : v;

export const site = {
  /**
   * What is on the door and what customers say. The short form of the
   * licensed entity below.
   *
   * This was "Insurance for a Cause" until August 28, 2026, when the client
   * decided at the pitch meeting that everything runs under the Anchor name.
   * The old name is retired outright: it briefly served as the tagline the
   * same day and the client said no to that too. It survives only as the
   * structured-data alternateName. Do not resurrect it anywhere visible.
   */
  name: "Anchor Insurance",
  /** The licensed entity. Has to appear, and is not the same string. */
  legalName: "Anchor Insurance and Risk Management",
  tagline: "Coverage that gives back",
  /**
   * anchorinsurancerm.com, from 20 October 2026: the agency's email is on
   * that domain and it is registered at Namecheap. It was assumed to be
   * anchorinsurancemi.com before that, and insuranceforacause.com before the
   * rename. `urlConfirmed` stays false until the DNS points at this site,
   * because `metadataBase` and the sitemap are built from this value and
   * must not advertise a host that answers nothing. Flip it the day the
   * domain is pointed; nothing else hardcodes the domain.
   */
  url: "https://anchorinsurancerm.com" as string,
  urlConfirmed: false,

  /**
   * Amanda, from her answers of 20 October 2026. She is the owner; an earlier
   * build carried a second "Amanda's role" placeholder on the assumption she
   * was a second producer, and that field is gone with the assumption. She
   * wrote "broker / owner"; it is set here in the house pattern the old
   * "Agent and owner" used.
   */
  owner: {
    name: "Amanda E. Starkey" as string,
    title: "Broker and owner",
  },

  contact: {
    phone: "(734) 212-5100" as string,
    /** Digits only, for tel: links. A phone number that is not a link is a
     *  usability finding we make about other people's sites. */
    phoneHref: "+17342125100" as string,
    email: "amanda@anchorinsurancerm.com" as string,
    street: "135 E. Main Street, Suite 205" as string,
    /**
     * MANCHESTER, WASHTENAW COUNTY.
     *
     * Corrected twice. The first build said Marshall, because that is Kevin's
     * town and nobody asked. The second said Grass Lake. It is Manchester: a
     * city of about 2,000 on the River Raisin with M-52 running through the
     * middle of it, in WASHTENAW county, roughly 70 miles east of Marshall.
     *
     * It is a CITY, not a village. It was a village from 1867 and voted for
     * cityhood in November 2023, which is recent enough that plenty of copy
     * still says village. Do not write village.
     *
     * The lesson from the first miss holds and is why this one was cheap: this
     * field and `nearby` are the only places a town name is allowed to live, so
     * correcting it is one edit instead of a hunt through four guides, the page
     * titles, the structured data and a rendered card image.
     */
    city: "Manchester",
    county: "Washtenaw",
    state: "MI",
    zip: "48158" as string,
    /** The towns a local guide may name. Anything not on this list is not local
     *  to them, however good the story is. */
    nearby: ["Chelsea", "Saline", "Clinton", "Tecumseh", "Ann Arbor"],
    /** True if there is no walk-in office. Changes how the contact page reads. */
    byAppointmentOnly: true,
  },

  /** Her answers, 20 October 2026: 9 to 5 on weekdays, Saturday by
   *  appointment, closed Sunday. Seasonal exceptions go here too. */
  hours: [
    { days: "Monday to Friday", open: "9am to 5pm" },
    { days: "Saturday", open: "By appointment" },
    { days: "Sunday", open: "Closed" },
  ] as { days: string; open: string }[],

  /** Michigan DIFS producer licensing. Required on the page, not optional. */
  license: {
    producerNumber: "0753439" as string,
    npn: "17814518" as string,
    states: ["Michigan"],
  },

  /**
   * Carrier appointments. The logo wall is the biggest trust element on an
   * insurance site and this is the fact we do not have.
   *
   * Do not add a carrier here without confirming the appointment AND the
   * carrier's marketing rules. Several carriers restrict how an agency may use
   * their mark, and a few require marketing review before anything publishes.
   *
   * A carrier row used to carry three payment fields too: that carrier's
   * own portal link, its billing line, and the per-carrier switch deciding
   * whether a bill was paid here or routed out to the carrier. They left
   * with the payment service on 17 September 2026 and sit on the archive
   * branch with it (README, "Payments, archived"). Adding a carrier now is
   * a name and a logo.
   *
   * THE NAMES BELOW ARE HER OWN LIST, 20 October 2026, in her order with the
   * three commercial carriers she named after it. NAMES ONLY, NO LOGOS: a
   * name is a statement of fact about an appointment and needs no marketing
   * review; a logo is a use of the carrier's mark and does. Each `logo`
   * stays unset until that carrier's rules are checked. She also said "and
   * more", which the homepage says in words under the list.
   */
  carriers: [
    { name: "Progressive" },
    { name: "AAA" },
    { name: "Nationwide" },
    { name: "Allstate" },
    { name: "Foremost" },
    { name: "Farm Bureau" },
    { name: "Farmers Insurance" },
    { name: "The Hanover" },
    { name: "Citizens" },
    { name: "The Hartford" },
  ] as {
    name: string;
    logo?: string;
  }[],

  social: {
    facebook: "PLACEHOLDER:Facebook URL" as string,
    google: "PLACEHOLDER:Google Business Profile URL" as string,
    /**
     * The direct write-a-review link, which is NOT the same string as the
     * profile URL above. Google issues it from the Business Profile dashboard
     * (a g.page/r/…/review URL). Until the profile exists, the review ask on
     * the homepage and contact page renders a marked blank instead of a
     * button, so nothing on the site links to a dead end.
     */
    googleReview: "PLACEHOLDER:Google review link" as string,
  },
} as const;

/**
 * THE GOOGLE REVIEW ASK IS ARCHIVED, not deleted. 5 October 2026, from the
 * client's meeting: the agency wants to build up some reviews first, and
 * asking for the first one in public on a page with none reads worse than
 * not asking. So the band is off on the homepage and the contact page, the
 * two places it rendered.
 *
 * Everything behind it is kept: components/ReviewBand.tsx, the review link
 * in site.social above, and the workroom box for it. Flip this to true and
 * the band comes back in both places, still gated on the review link being
 * filled in.
 */
export const showReviewAsk = false;

/**
 * The giving program.
 *
 * RESHAPED TWICE BY THE CLIENT, and both old shapes are recorded because
 * this file used to forbid each new one.
 *
 * August 28, 2026: the build's original receipts argument (a set percentage,
 * a published ledger, a goal bar, a public vote, and a rule here that read
 * never "a portion of proceeds") was dropped for the opposite: say a
 * percentage of what we earn goes back, commit to no number, and put the
 * effort into a write-up for each cause instead.
 *
 * September 1, 2026: the write-ups went too. The site is the landing page
 * and the business card; the specifics live on her social accounts, posted
 * as they happen. The site states the promise plainly and points at the
 * posts. /giving/causes is deleted and redirects to /giving, and the
 * `stories` field that fed it is retired below. Ledger, goal bar, causes
 * page and write-ups are all in git history if any of them is ever wanted
 * back.
 *
 * Michigan DIFS publishes six conditions on a producer donating commission.
 * They still apply, because the money is still commission and the giving is
 * still advertised on the site:
 *
 *   - The donation must be offered uniformly to all applicants and not tied to
 *     specific transactions. So the site never says "your policy bought X."
 *   - The insured must not control which organization receives the donation.
 *     The agency picks the causes itself, and there is no pick-your-charity
 *     control on the quote form. Do not add one.
 *
 * A third condition matters operationally: the recipient must not be a client
 * of the producer. That one is published in the footer only. See the note
 * below.
 *
 * None of this is legal advice and the program needs her attorney or E&O
 * carrier to sign off. DIFS closes its own FAQ recommending counsel.
 */
export const giving = {
  /**
   * Deliberately not a number, per the client. Keep the phrase in this one
   * field so a change of heart is one edit.
   */
  share: "a percentage of what we earn",

  /**
   * ONE PLACE: the rules section of the giving page (/giving#rules).
   * Michigan DIFS condition six is that the organization receiving the
   * donation may not be a client of the producer, so the recipient list and
   * the book stay disjoint.
   *
   * It has moved twice. First it was in three places, which was two too
   * many: in the body of the homepage and the giving page it read as
   * explaining a licensing constraint to a customer who never asked. Then it
   * was in the footer only, under every page of the site, where it was one
   * of two standing paragraphs a reader scrolled past on the privacy page
   * and the contact page alike. Since 26 December 2026 it sits with the
   * other rules the program runs under, and the footer keeps the shorter
   * disclosure below with a link to that section. Still published, still
   * findable, no longer repeated.
   */
  EXCLUSION_NOTE:
    "We do not donate to organizations we insure. Keeping those two lists separate is a Michigan licensing requirement and we think it is the right way to run this anyway.",

  DISCLOSURE:
    "No purchase necessary. The donation is the same whether or not you buy a policy, and no customer can direct where their own policy’s money goes.",

  /**
   * RETIRED, SEPTEMBER 1, 2026. A `stories` array lived here, one entry per
   * supported cause, feeding write-ups on /giving/causes. The client's
   * direction is simpler: specifics go up on her social accounts, the site
   * just says the promise and points there. The field and the page are in
   * git history before this date if the write-ups ever come back.
   */
} as const;

/**
 * ON-SITE PAYMENTS ARE ARCHIVED, NOT DELETED.
 *
 * A `payments` constant lived here, holding the checkout switch, the pay-link
 * lifetime, the reminder schedule and the flat 99 cent online-channel fee,
 * with the conditions for flipping the switch written above it. The client
 * decided on 17 September 2026 that the site does not take money for now,
 * "but will maybe eventually add it again", so the whole service came out
 * rather than sitting parked behind a flag where it would quietly rot: the
 * bill page, the signed pay links, the policy lookup, autopay, the nightly
 * reminder cron, the Stripe Connect wiring that split the fee, and the
 * workroom book every amount came from.
 *
 * It is whole on the branch archive/payments-2026-09 (tip 7133091), pushed
 * before a single file was deleted, so bringing it back is a merge and her
 * Stripe account, not a rebuild. The README section "Payments, archived"
 * lists every moving part, the fee research behind the 99 cents, and what has
 * to be true before any of it returns. Nothing in this file should pretend
 * the switch still exists.
 */

/**
 * Lines she writes. Each one gets its own page: still the strongest local
 * search factor there is, and a single "coverage" page will not rank.
 *
 * `pairs` is the cross-sell, per the client September 1: each line names up
 * to two other lines worth pricing on the same call, with the reason said
 * plainly. Rendered as ask-us prompts linking into /quote?line=, never as
 * advice about anyone's specific policy, because the site has no idea what
 * anyone's policy says and is built not to know.
 */
export const lines = [
  {
    slug: "auto",
    name: "Auto",
    short: "Cars, trucks, motorcycles and the Michigan rules nobody explains.",
    blurb:
      "Michigan is the only state that still offers unlimited lifetime medical on an auto policy, and the choice you make about it is the most consequential one on the whole form. We walk you through it instead of reading you the levels.",
    points: [
      "Personal injury protection, explained in dollars, not in tiers",
      "Mini-tort, which covers your vehicle damage and almost nothing else",
      "Uninsured and underinsured motorist",
      "Multi-car and multi-policy",
    ],
    pairs: [
      {
        line: "umbrella",
        reason:
          "Your auto liability stops at its limit, and an umbrella is the inexpensive layer above it. It is the coverage most people are underweight on.",
      },
      {
        line: "home",
        reason:
          "Carriers price auto better when the house rides along, and if you rent, a renters policy does the same job for the bundle.",
      },
    ],
  },
  {
    slug: "home",
    name: "Home",
    short: "Houses, condos and the coverage that quietly stops keeping up.",
    blurb:
      "Most homeowners policies are underinsured for the same reason: the amount was right the year it was written. We check the rebuild figure against what building actually costs now, and we go through the wind and hail deductible before a storm makes it interesting.",
    points: [
      "Replacement cost against actual cash value",
      "Wind and hail deductibles, in dollars",
      "Water backup, service line and other things people find out about late",
      "Scheduled items for the ring, the tools, the collection",
    ],
    pairs: [
      {
        line: "umbrella",
        reason:
          "A serious injury on your property can pass your liability limit. The umbrella picks up where the homeowners policy stops.",
      },
      {
        line: "auto",
        reason:
          "The bundle usually pays for itself: same carrier, both policies priced together.",
      },
    ],
  },
  {
    slug: "renters",
    name: "Renters",
    short: "The cheapest policy we sell and the one people skip.",
    blurb:
      "A renters policy is usually a small monthly number and it covers your things anywhere, not just in the apartment. It also carries liability, which is the part that actually matters and the part nobody thinks about.",
    points: [
      "Your belongings, including away from home",
      "Liability if somebody is hurt",
      "Loss of use if you cannot live there for a while",
      "Bundles with auto, which usually pays for itself",
    ],
    pairs: [
      {
        line: "auto",
        reason:
          "Bundling renters with auto usually covers the cost of the renters policy outright.",
      },
      {
        line: "life",
        reason:
          "Term life is cheapest while you are young and healthy, which is usually when you are renting.",
      },
    ],
  },
  {
    slug: "umbrella",
    name: "Umbrella",
    short: "Liability above what your auto and home policies stop at.",
    blurb:
      "An umbrella sits on top of the liability you already have and picks up where those limits end. It is inexpensive relative to what it does, and it is the coverage most people are underweight on.",
    points: [
      "Extra liability across auto, home and boat at once",
      "Defense costs",
      "Usually requires certain underlying limits, which we set up first",
    ],
    pairs: [
      {
        line: "auto",
        reason:
          "An umbrella requires certain underlying auto limits. We set those first, and it sometimes changes the auto price for the better.",
      },
      {
        line: "home",
        reason:
          "Same story on the house: the umbrella sits on top of homeowners liability, so both get looked at together.",
      },
    ],
  },
  {
    slug: "life",
    name: "Life",
    short: "Term, mostly, and an honest conversation about how much.",
    blurb:
      "Most people need term and are sold something more complicated. We start from what would actually need to be paid for if you were gone, then work back to a number and a length.",
    points: ["Term", "Whole and universal where it fits", "Coverage through work, and its gaps"],
    pairs: [
      {
        line: "home",
        reason:
          "The mortgage is the reason most people buy term. While we are at it, we check the rebuild number on the house it protects, because that figure drifts.",
      },
    ],
  },
  {
    slug: "business",
    name: "Business",
    short: "Small businesses, and the nonprofits and churches nobody will quote.",
    blurb:
      "Small business, contractors, and the organizations in the middle of a hard market right now. Churches and nonprofits are seeing large increases and non-renewals with short deadlines, and a lot of them cannot get anyone to return a call.",
    points: [
      "General liability and property",
      "Commercial auto",
      "Workers compensation",
      "Nonprofits, churches and schools",
    ],
    pairs: [
      {
        line: "life",
        reason:
          "Key-person and buy-sell coverage are life policies wearing work clothes. If the business depends on one person, price it.",
      },
      {
        line: "umbrella",
        reason:
          "A commercial umbrella sits above the general liability the same way a personal one sits above auto, and hard-market limits make it worth pricing.",
      },
    ],
  },
] as const;

export type Line = (typeof lines)[number];
