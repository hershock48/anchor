/**
 * The glossary: insurance words, said the way we would say them on a call.
 *
 * Added 26 December 2026. The site used "declarations page" in four places
 * and explained it in none, and the same was true in smaller ways of
 * premium, deductible, endorsement and PIP. A reader who did not know a word
 * had the guides, which explain a topic, and nothing that explains a word.
 *
 * RULES FOR AN ENTRY.
 *  - Say what the thing is in one or two sentences a customer would repeat.
 *  - No dollar figures or day counts unless the same figure is already on
 *    the site with its source (the mini-tort cap, the attendant care price).
 *    A glossary is the page nobody rechecks, so it is the wrong place for a
 *    number that can change.
 *  - It describes what a word means in general. It never says what a
 *    particular policy covers, and the page says so at the top.
 *
 * `id` is the anchor, so another page can link to one word.
 */
export type Term = {
  id: string;
  term: string;
  /** Another name people use for the same thing. */
  aka?: string;
  def: string;
  /** A page on this site that goes further. */
  more?: { href: string; label: string };
};

export const glossary: Term[] = [
  {
    id: "actual-cash-value",
    term: "Actual cash value",
    def: "What something was worth just before it was damaged, which is the price of a new one less wear and age. A policy that pays actual cash value on a ten year old roof pays for a ten year old roof.",
  },
  {
    id: "binder",
    term: "Binder",
    def: "A short written promise of coverage from a carrier that holds until the policy itself is issued. A quote is a price. A binder is coverage.",
  },
  {
    id: "carrier",
    term: "Carrier",
    aka: "insurer, insurance company",
    def: "The company that issues the policy and pays the claims. We are the agency, and the carrier is the company whose name is on the policy.",
  },
  {
    id: "collision",
    term: "Collision",
    def: "The part of an auto policy that pays to repair your own car after a crash, whoever caused it. It has a deductible.",
  },
  {
    id: "commercial-insurance",
    term: "Commercial insurance",
    aka: "business insurance",
    def: "Insurance for a business or an organization. We call it business insurance on this site, and the two names mean the same thing.",
    more: { href: "/coverage/business", label: "Business insurance" },
  },
  {
    id: "comprehensive",
    term: "Comprehensive",
    def: "The part of an auto policy that pays for damage to your car from things other than a crash, such as theft, hail, a falling tree or a deer.",
  },
  {
    id: "declarations-page",
    term: "Declarations page",
    aka: "dec page",
    def: "The summary at the front of a policy, usually the first page or two. It lists who and what is covered, each limit, each deductible and what the policy costs. It is the page we ask for when we compare what you have against what we can find.",
  },
  {
    id: "deductible",
    term: "Deductible",
    def: "The part of a covered claim you pay yourself before the policy pays the rest. Choosing a higher deductible lowers the premium.",
  },
  {
    id: "endorsement",
    term: "Endorsement",
    aka: "rider",
    def: "A change written onto a policy that adds, removes or adjusts coverage. Water backup on a home policy is an endorsement.",
  },
  {
    id: "excess-attendant-care",
    term: "Excess attendant care",
    def: "An inexpensive addition to a Michigan auto policy that pays for in-home care by a family member beyond the 56 hours a week the policy otherwise covers.",
    more: { href: "/guides/excess-attendant-care", label: "The attendant care guide" },
  },
  {
    id: "general-liability",
    term: "General liability",
    def: "The basic business policy. It covers injury to other people and damage to their property that the business is responsible for.",
  },
  {
    id: "independent-agency",
    term: "Independent agency",
    def: "An agency that is appointed by several carriers and can compare them for you. A captive agent sells one company's policies.",
  },
  {
    id: "liability",
    term: "Liability coverage",
    def: "Coverage for injury or damage you cause to someone else. It pays them, and it pays for your defense if you are sued.",
  },
  {
    id: "limit",
    term: "Limit",
    def: "The most a policy will pay for one kind of loss. A policy has several limits, and each is printed on the declarations page.",
  },
  {
    id: "mini-tort",
    term: "Mini-tort",
    def: "The piece of Michigan law that lets you recover up to $3,000 of vehicle damage from the driver who was at fault, when your own coverage does not pay it.",
    more: { href: "/guides/mini-tort", label: "The mini-tort guide" },
  },
  {
    id: "no-fault",
    term: "No-fault",
    def: "Michigan's auto insurance system. After a crash your own policy pays your medical bills, whoever caused it.",
    more: { href: "/tools/michigan-pip", label: "The no-fault guide" },
  },
  {
    id: "non-renewal",
    term: "Non-renewal",
    def: "A carrier's decision not to offer the policy again when its term ends. The carrier sends a written notice ahead of the end date, and that is the time to call us.",
  },
  {
    id: "pip",
    term: "Personal injury protection",
    aka: "PIP",
    def: "The part of a Michigan auto policy that pays your own medical bills after a crash. Since July 2020 a driver chooses one of six levels, and the choice changes the price.",
    more: { href: "/tools/michigan-pip", label: "What each level saves" },
  },
  {
    id: "premium",
    term: "Premium",
    def: "What the policy costs. It is quoted for the policy's term, which is usually six months or a year, and can often be paid monthly.",
  },
  {
    id: "quote",
    term: "Quote",
    def: "A carrier's price for a policy, based on what you have told us. It is an offer. Nothing is covered until the carrier issues the policy or a binder.",
  },
  {
    id: "replacement-cost",
    term: "Replacement cost",
    def: "What it costs to repair or replace something with new materials today, with nothing taken off for age.",
  },
  {
    id: "term-life",
    term: "Term life",
    def: "Life insurance that lasts a set number of years, such as twenty. It pays if you die during the term and ends when the term does.",
  },
  {
    id: "umbrella",
    term: "Umbrella",
    def: "Extra liability coverage that starts where the liability limits on your auto and home policies stop.",
    more: { href: "/coverage/umbrella", label: "Umbrella coverage" },
  },
  {
    id: "workers-compensation",
    term: "Workers compensation",
    def: "Coverage that pays medical bills and lost wages for an employee hurt on the job. Michigan requires most employers to carry it.",
  },
];
