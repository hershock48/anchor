import type { NextConfig } from "next";

/**
 * ANY glazedweb.com subdomain is a pitch host, and so is any vercel.app preview.
 *
 * This started as the single literal host `insuranceforacause.glazedweb.com`,
 * which was the wrong shape twice over. The subdomain actually created was
 * `anchor.glazedweb.com`, named for the repo rather than the DBA, so nothing
 * matched and the pitch host served the client's homepage instead of the
 * proposal. And scoping to the custom domain alone meant /logo and /demo were
 * 404 on the preview URL, which is the host you open before DNS is pointed.
 *
 * Matching the pattern rather than the name removes both failures and the whole
 * class they belong to. A glazedweb.com subdomain is never the client's own
 * domain, so there is no case where this matches something it should not.
 *
 * Everything it matches is noindex below.
 */
const PITCH_HOSTS = "([a-z0-9-]+\\.glazedweb\\.com|[a-z0-9-]+\\.vercel\\.app)";
const onPitchHost = [{ type: "host" as const, value: PITCH_HOSTS }];

/**
 * Where the proposal's own files may be opened: a pitch host, or this
 * machine. Anywhere else, which means the client's own domain, they are a
 * 404.
 *
 * The rewrites below put the proposal at "/" on a pitch host and nowhere on
 * hers. But the proposal is a file in /public, and a file in /public is
 * served at its own path on every host the project answers to. So until 23
 * December 2026, the day her domain is pointed here,
 * anchorinsurancerm.com/pitch/anchor/index.html would have opened the
 * proposal, with the price, the comparison to her alternatives and the
 * studio's letter to her, and with no noindex header on it, because that
 * header is scoped to pitch hosts too. Found by asking for that path with
 * her domain in the Host header. The README's plan is to delete the pitch
 * after she signs; this makes the gap between launch and that deletion safe
 * instead of relying on the order of two chores.
 */
const PROPOSAL_HOSTS = `(${PITCH_HOSTS}|localhost|127\\.0\\.0\\.1)(:\\d+)?`;
const proposalHosts = [{ type: "host" as const, value: PROPOSAL_HOSTS }];

const nextConfig: NextConfig = {
  // "X-Powered-By: Next.js" tells a scanner which advisories to try first and
  // tells a visitor nothing.
  poweredByHeader: false,

  async rewrites() {
    /**
     * THE HOST SPLIT.
     *
     * On a pitch host: the proposal at the root, the logo presentation at
     * /logo, and the whole real site under /demo. On the client's own domain:
     * the site at the root and no proposal anywhere.
     *
     * THESE MUST BE IN `beforeFiles`. A plain `rewrites()` array is
     * `afterFiles`, which only runs once Next has failed to find a page, and
     * app/page.tsx already answers "/", so the root rewrite would silently
     * never fire and the pitch host would serve the client's homepage.
     *
     * Host scoping rather than `basePath: "/demo"`, because basePath is global
     * to a build and would bury the real site under /demo the day the domain
     * goes live.
     *
     * One known wart: links are root-relative, so the /demo prefix drops off
     * after the first click. Nothing 404s.
     */
    return {
      beforeFiles: [
        { source: "/", destination: "/pitch/anchor/index.html", has: onPitchHost },
        { source: "/logo", destination: "/pitch/anchor/logo.html", has: onPitchHost },
        { source: "/demo", destination: "/", has: onPitchHost },
        { source: "/demo/:path*", destination: "/:path*", has: onPitchHost },
        // Off a pitch host the proposal's files do not exist. The destination
        // is a path with no page behind it, so the answer is the site's own
        // 404, with a 404 status.
        { source: "/pitch/:path*", destination: "/proposal-is-not-on-this-address", missing: proposalHosts },
      ],
      afterFiles: [],
      fallback: [],
    };
  },

  async redirects() {
    /**
     * /giving/causes existed from August 28 to September 1, 2026, when the
     * client simplified the program again: specifics live on her social
     * accounts, so the write-up page is gone. The proposal deep-linked it
     * and it sat in the sitemap, so it redirects rather than 404s.
     * `permanent: true` is a 308, which preserves method; see the /api trap
     * in glaze.md for why not 301.
     */
    return [
      { source: "/giving/causes", destination: "/giving", permanent: true },
      /**
       * The agreement lived in this repo at /agreement from September 2 to
       * September 10, 2026, then moved to the studio site with the other
       * custom orders (glazedweb.com/agreement/anchor, registry-driven, with
       * the card form and the build page beside it). Anyone holding the old
       * link, including the proposal as it was texted around, lands on the
       * right page.
       */
      { source: "/agreement", destination: "https://www.glazedweb.com/agreement/anchor", permanent: true },
      /**
       * /pay and everything under it existed from September 2 to September 17,
       * 2026. The client decided against a checkout for now, so the service
       * was archived to the branch archive/payments-2026-09 (README,
       * "Payments, archived"). No pay link was ever signed or sent, because
       * the secret was never set, so nothing in an inbox is broken by this.
       * What it catches is the preview URL in someone's history: a person to
       * talk to reads better than a 404 on a page about money.
       *
       * `permanent: false` on purpose, unlike the two above. She may well turn
       * payments back on, and a 308 cached in a browser would outlive the
       * decision that caused it.
       */
      { source: "/pay", destination: "/contact", permanent: false },
      { source: "/pay/:path*", destination: "/contact", permanent: false },
    ];
  },

  async headers() {
    return [
      {
        /**
         * Same host set as the rewrites, so the two cannot drift apart. The
         * preview host is indexable by default and is the same
         * duplicate-content risk as the pitch domain.
         */
        source: "/:path*",
        has: [{ type: "host", value: PITCH_HOSTS }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          // The site uses none of these, so no page and no script on it may
          // ask for them.
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
        ],
      },
      {
        // Belt and braces for the rewrite above: wherever a proposal file is
        // served from, it says noindex itself.
        source: "/pitch/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
