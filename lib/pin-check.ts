import 'server-only'
import { headers } from 'next/headers'
import { delivery, type Delivery } from './frrata'
import { limiter, subject } from './limit'
import { PIN } from './pin-code'

// The product page's PIN check (owner R3): a GET form posts `?pin=` to the same page, and its server render is the check.
// It reads `delivery/{pin}` only when (1) the PIN is six digits, first not 0 (tested before it goes in the path; the raw
// query is never forwarded), (2) Sec-Fetch-Site is same-origin or none (a link from another site, or a request without
// the header, gets the general days), and (3) this shopper's address (IPv6 per /64) is under 10 checks a minute in this
// server's memory. With no answer (refused, limited, a 404 or a 429) the box shows the general days.

export type PinAnswer = { kind: 'none' } | { kind: 'bad'; pin: string } | { kind: 'answer'; pin: string; d: Delivery }
const allowed = limiter(10)

export async function pinCheck(raw: string | string[] | undefined): Promise<PinAnswer> {
  if (raw === undefined) return { kind: 'none' }
  if (typeof raw !== 'string') return { kind: 'none' }
  const pin = raw.trim()
  if (!PIN.test(pin)) return { kind: 'bad', pin: pin.slice(0, 6).replace(/\D/g, '') }
  const h = await headers()
  const site = h.get('sec-fetch-site')
  if (site !== 'same-origin' && site !== 'none') return { kind: 'none' }
  if (!allowed(subject(h))) return { kind: 'none' }
  const d = await delivery(pin)
  return d ? { kind: 'answer', pin, d } : { kind: 'none' }
}
