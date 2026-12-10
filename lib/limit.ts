import 'server-only'

// One in-memory limit per shopper address, for this server only (the PIN check, the bag's quote route): the address from
// the platform's client header, an IPv6 address counted per /64. A bounded map, ordered by when an address was last
// seen: at the bound, the address seen longest ago goes first (a busy address is never the one dropped).
const BOUND = 5000

export function subject(h: Headers): string {
  const raw = (h.get('x-forwarded-for') ?? '').split(',')[0]!.trim() || h.get('x-real-ip') || 'unknown'
  return raw.includes(':') ? raw.split(':').slice(0, 4).join(':') : raw
}

/** `allowed(who)` is true while `who` is under `limit` in the last minute, and counts the call. */
export function limiter(limit: number) {
  const hits = new Map<string, number[]>()
  return function allowed(who: string, now = Date.now()): boolean {
    const recent = (hits.get(who) ?? []).filter((t) => now - t < 60_000)
    hits.delete(who) // re-inserted below: the map's order is last seen
    const ok = recent.length < limit
    if (ok) recent.push(now)
    hits.set(who, recent)
    if (hits.size > BOUND) hits.delete(hits.keys().next().value as string)
    return ok
  }
}
