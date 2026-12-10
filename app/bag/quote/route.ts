import { headers } from 'next/headers'
import { parseCartLink } from '@/lib/cart-link'
import { quoteForSite } from '@/lib/frrata'
import { lineParam } from '@/lib/quote-line'
import { limiter, subject } from '@/lib/limit'
import { PIN } from '@/lib/pin-code'

// The bag's quote under a test or build key (previews, Studio, your computer), where the key must never reach the
// browser (owner R2). GET only; Sec-Fetch-Site same-origin; `l` re-parsed and rebuilt by the generated bag-link code and
// `pin` checked before either reaches a path (the raw query is never forwarded); never cached; 30 a minute per shopper
// address in this server's memory. Under a live key (the browser asks the API itself) and on any refusal or failure it
// answers one fixed body, which never names the API's address.
export const dynamic = 'force-dynamic'
const NO = () => Response.json({ error: 'not_available' }, { status: 404, headers: { 'Cache-Control': 'no-store' } })
const allowed = limiter(30)

export async function GET(req: Request) {
  const h = await headers()
  if (h.get('sec-fetch-site') !== 'same-origin') return NO()
  if (!allowed(subject(h))) return NO()
  const url = new URL(req.url)
  const lines = parseCartLink(url.search)
  if (!lines?.length) return NO()
  const pin = url.searchParams.get('pin')
  if (pin !== null && !PIN.test(pin)) return NO()
  const q = await quoteForSite(lineParam(lines), pin)
  return q ? Response.json(q, { headers: { 'Cache-Control': 'no-store' } }) : NO()
}
