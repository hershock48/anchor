/**
 * A per-instance counter, shared by every door on the site that a script
 * could lean on: the workroom login, the quote form and the intake sheet.
 * (It also guarded the find-your-bill lookup until payments were archived.)
 *
 * Lifted out of the login route, whose header records the measurement that
 * earned it: 30 unthrottled attempts landed in 43ms, so an ungated door is a
 * sweep, not a guess. Counters live in memory per instance, which on
 * serverless means an attacker spread across enough cold starts gets more
 * tries than the number suggests. Still worth having: it turns a fast sweep
 * into something slow, noisy and obvious. A shared store is the upgrade if a
 * door ever guards more than it does today.
 */

type Bucket = { failures: number[] };

export function limiter(name: string, opts: { windowMs: number; max: number }) {
  const g = globalThis as typeof globalThis & { __anchorLimiters?: Map<string, Map<string, Bucket>> };
  if (!g.__anchorLimiters) g.__anchorLimiters = new Map();
  if (!g.__anchorLimiters.has(name)) g.__anchorLimiters.set(name, new Map());
  const buckets = g.__anchorLimiters.get(name)!;

  const prune = (key: string) => {
    const now = Date.now();
    const b = buckets.get(key) ?? { failures: [] };
    b.failures = b.failures.filter((t) => now - t < opts.windowMs);
    buckets.set(key, b);
    return b;
  };

  return {
    /** True when this key may try again. */
    allowed(key: string): boolean {
      return prune(key).failures.length < opts.max;
    },
    /**
     * Seconds until this key may try again. With no key it is the whole
     * window, which is the most it can ever be. With one it is the real
     * wait: the oldest counted try has to age out before there is room.
     */
    retryAfterSec(key?: string): number {
      if (!key) return Math.ceil(opts.windowMs / 1000);
      const oldest = prune(key).failures[0];
      if (oldest === undefined) return 0;
      return Math.max(1, Math.ceil((oldest + opts.windowMs - Date.now()) / 1000));
    },
    fail(key: string): void {
      prune(key).failures.push(Date.now());
      // Housekeeping, so a spray from many addresses cannot grow this map for
      // as long as the instance lives: past a few thousand keys, drop the ones
      // whose window has emptied.
      if (buckets.size > 4000) {
        for (const [k] of buckets) if (prune(k).failures.length === 0) buckets.delete(k);
      }
    },
    /**
     * The same counter, for doors where every knock counts and not only the
     * wrong ones: the quote form and the intake sheet, where there is no
     * right or wrong answer to tell a person from a script. Named apart from
     * fail() so a call site reads as what it means.
     */
    hit(key: string): void {
      this.fail(key);
    },
    clear(key: string): void {
      buckets.delete(key);
    },
  };
}

/** The caller's address, as the platform reports it. */
export function clientKey(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  return (fwd ? fwd.split(",")[0] : req.headers.get("x-real-ip"))?.trim() || "unknown";
}
