'use client'

import { lineParam } from './quote-line'
import type { Line } from './bag'
import type { Quote } from './frrata'
import { PIN } from './pin-code'

// The bag priced by the store (Storefront API 2027-01 `quote`), read from the shopper's browser when the drawer opens, so
// the store counts the shopper's own address (owner R2). Under a live key the page gave `base` (the API's address with the
// live key, public by design: app/layout.tsx through browserKey()); under a test or build key it is null and the bag asks
// this site's own /bag/quote, which never hands out the key. The one read outside lib/frrata.ts (npm run check, rule 7).
// Any failure (the version not released yet, a 429, no network) is null: the bag then shows its words and Check out.

export type QuoteAnswer = Quote

export async function readQuote(base: string | null, lines: Line[], pin: string | null, signal: AbortSignal): Promise<QuoteAnswer | null> {
  if (!lines.length) return null
  const q = new URLSearchParams({ l: lineParam(lines), ...(pin && PIN.test(pin) ? { pin } : {}) })
  try {
    const res = await fetch(base ? `${base}/quote?${q}` : `/bag/quote?${q}`, { cache: 'no-store', signal, credentials: 'omit' })
    return res.ok ? ((await res.json()) as QuoteAnswer) : null
  } catch { return null }
}
