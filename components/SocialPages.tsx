import { isPlaceholder } from "@/lib/site";

/**
 * "our social pages", as a link when there is somewhere to send people.
 *
 * Four sentences on the site say the causes go up on the agency's social
 * pages, and until 26 December 2026 only one of them could ever be a link.
 * The other three told a reader to go and look somewhere and did not say
 * where. All four go through here: with a Facebook address in the workroom's
 * site facts they read "our Facebook page" and link to it, and without one
 * they keep the plain words, which is still the one honest thing to say.
 */
export default function SocialPages({ facebook }: { facebook: string }) {
  return isPlaceholder(facebook) ? <>our social pages</> : <a href={facebook}>our Facebook page</a>;
}
