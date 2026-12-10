import 'server-only'
import { cookies } from 'next/headers'
import { cache } from 'react'
import { PIN } from './pin-code'

// The store's Storefront API, read on the server only. The key never reaches the browser (scripts/scan-bundle.mjs).
// Answers are cached 60 s per address; Frrata purges its own copies when the store changes.
const ORIGIN = process.env.FRRATA_API_ORIGIN || 'https://api.frrata.shop'
const KEY = process.env.FRRATA_KEY || ''
const VERSION = '2026-12'
// The bag quote, a PIN code's delivery and a collection's own filter counts are 2027-01's (Starter 2). Until that version
// answers (a 404 before its release, or a 429), each falls back to what 2026-12 gives: never an error.
const NEXT = '2027-01'
// A test key (frs_test_…, before the store opens) reads drafts too. On your computer it is never cached, so an edit
// shows at once; deployed (a preview), its reads are kept 15 s so a busy preview stays inside the key's limit.
const DEPLOYED = !!process.env.VERCEL // Vercel sets it at build and at run; nothing sets it on your computer
// FRRATA_KEY_MODE=header: a build key (Studio, a preview, your computer through `npm run frrata`) travels in the
// Frrata-Key header, never the address. It reads drafts and hidden pages too and works from a server only; like a test
// key, it is never cached on your computer and kept 15 s when deployed (the cache is keyed by the header too).
const HEADER = process.env.FRRATA_KEY_MODE === 'header'
const DRAFTS = HEADER || KEY.startsWith('frs_test_')
const READ: RequestInit = {
  ...(DRAFTS ? (DEPLOYED ? { next: { revalidate: 15 } } : { cache: 'no-store' as const }) : { next: { revalidate: 60 } }),
  ...(HEADER ? { headers: { 'Frrata-Key': KEY } } : {}),
}
// A test or build key is limited to 300 reads a minute. Past it (429) a read gives this server's last good answer for
// the same address, up to 5 minutes old, rather than failing the page.
const lastGood = new Map<string, { at: number; body: unknown }>()
const KEEP_MS = 5 * 60_000
const at = (path: string, v = VERSION) => (HEADER ? `${ORIGIN}/${v}/${path}` : `${ORIGIN}/${v}/k/${KEY}/${path}`)
export const PREVIEW_COOKIE = '__Host-frrata-preview'

export type Image = { sizes: { width: number; url: string }[]; width: number; height: number; alt: string; colour: string | null }
export type Availability = { kind: string; left: number | null; shipsBy: string | null; leadDays: [number, number] | null }
export type Swatch = { value: string; family: string | null; hex: string | null }
export type Price = { min: number; max: number; priorPrice: number | null; percentOff?: number | null; saving?: number | null }
export type OfferKind = 'order' | 'product' | 'shipping' | 'payment' | 'bxgy' | 'gift'
export type Card = { id: string; handle: string; title: string; price: Price | null; availability: Availability | null; colours: Swatch[]; image: Image | null; badge: string | null
  offer?: { kind: OfferKind } | null; marks?: ('new' | 'bestseller' | 'back_in_stock')[] }
export type Variant = { id: string; values: string[]; price: number; priorPrice: number | null; mrp: number | null; availability: Availability; percentOff?: number | null; saving?: number | null }
export type Story = { title: string; text: string; notes: string[]; image: Image | null }
export type SizeChart = { columns: string[]; rows: { size: string; values: (number | null)[] }[]; howToMeasure: string }
export type Product = Card & {
  description: string; options: string[]; variants: Variant[]; images: Image[]; details: { name: string; value: string }[]
  model: { height: string; size: string } | null; stories: Story[]; pairs: Card[]; sizeChart: SizeChart | null
  offers: { label: string; endsAt: string | null }[]; seo: { title: string; description: string }
  collection?: { handle: string; title: string } | null; jsonLd?: string
}
export type Collection = { handle: string; title: string; description: string; seo: { title: string; description: string }; image?: Image | null }
export type Listing = { products: Card[]; page: number; pages: number; total: number; truncated: boolean }
export type Facet = { value: string; label: string; count: number }
export type Facets = { sizes: Facet[]; colours: (Facet & { hex?: string | null })[]; prices: { id: string; min: number; max: number | null; count: number }[]; inStock: number
  attributes?: { handle: string; label: string; values: Facet[] }[] }
export type Shop = {
  name: string; tagline: string; language: string; status: string; pause: { from: string; to: string | null } | null; pricesIncludeGst: boolean
  checkoutOrigin: string; cart?: { url: string; maxLines: number; maxQty: number }; mediaOrigin?: string | null
  payOnDelivery: { on: boolean; min: number; max: number; charge: number }
  payments?: { online: boolean; methods: string[] }
  delivery: { charge: number; freeAbove: number; dispatchDays: number; metroDays: number; restDays: number }
  returns: { kind: string; days: number }
  legal: { legalName: string; address: string; gstin?: string | null; customerCare: { email: string; phone: string; hours?: string | null }; grievanceOfficer: { name: string; role: string; email: string; phone: string } }
  policies: { kind: string; title: string; url: string }[]; social: { instagram: string | null; whatsapp: string | null }
  /** The main logo, never an SVG (an SVG logo comes here as its PNG once made, else null). Every logo file is in brand. */
  logo: string | null
  seo: { title: string; description: string }; jsonLd?: string
  /** The store's brand record (Console › Brand). Draw the site from it: <BrandStyle> and <Logo>, never copies in code. */
  brand?: Brand | null
}
export type Brand = {
  logos: { main: string | null; mark: string | null; stacked: string | null; reversed: string | null }
  colours: { background: string; panel: string; text: string; secondaryText: string; accent: string; onAccent: string; controlEdge: string; hairline: string; success: string; warning: string; error: string }
  fonts: { headings: string; body: string }
  radius: number
  density: string
  season: { name: string; until: string | null } | null
}
type Run = { text: string; bold: boolean; italic: boolean; link: string | null }
export type FaqItem = { question: string; answer: string | null; policy: string | null }
export type Block = { kind: string; level?: number; text?: string; paragraphs?: Run[][]; image?: Image; label?: string; link?: string; items?: FaqItem[]; blocks?: Block[] }
export type StorePage = { handle: string; title: string; blocks: Block[] }
/** A menu entry: a store path, up to three levels (a link, its children, theirs). */
export type MenuLink = { label: string; link: string; icon: string | null; image?: Image | null; children?: MenuLink[] }
export type Content = {
  announcements: { text: string; link: string | null; scheme: string; endsAt: string | null }[]
  menus: { main: MenuLink[] | null; footer: MenuLink[] | null; tabs: MenuLink[] | null }
  contact: string | null
  pages: { handle: string; title: string; kind: string }[]
}
export type ListedOffer = { title: string; label: string; code: string | null; kind: OfferKind; minSubtotal: number | null; endsAt: string | null; need: string }
export type Offers = { bar: { text: string; endsAt: string | null } | null; listed?: ListedOffer[] }
/** One PIN code's delivery terms (2027-01 `delivery/{pin}`). */
export type Delivery = { place: { city: string; state: string } | null; deliverable: boolean; charge: number; freeAbove: number | null
  payOnDelivery: { on: true; charge: number; min: number; max: number | null } | { on: false; why: string }; arrivesBy: string | null }
/** The bag priced by the store (2027-01 `quote`): every sum the bag shows. The site works out none. */
export type Quote = { lines: { variantId: string; qty: number; unitPrice: number | null; priorPrice: number | null; problem: 'gone' | 'sold_out' | 'reduced' | null }[]
  subtotal: number; savings: number; applied: { label: string; amount: number }[]; delivery: number; freeDeliveryRemaining: number | null; prepaidTotal: number
  payOnDelivery: { total: number; charge: number; savings: number; applied: { label: string; amount: number }[] } | null; savesOnline: number; online: boolean
  listed: ListedOffer[]; deliverable: boolean; arrivesBy: string | null; empty: boolean; missing: string[] }
export type Search = { q: string; products: Card[] }
export type Faq = { handle: string; title: string; items: FaqItem[] }

/** One read. Null for any 404 (unknown, deleted, hidden: the API gives one answer for all). */
export async function api<T>(path: string): Promise<T | null> {
  if (!KEY) throw new Error('FRRATA_KEY is not set')
  // A failed call never throws or logs its address: the address holds the key (security LOW-2).
  const res = await fetch(at(path), READ).catch(() => { throw new Error('Frrata: not available') })
  if (res.status === 404) return null
  const kept = res.status === 429 ? lastGood.get(path) : undefined
  if (kept && Date.now() - kept.at < KEEP_MS) return kept.body as T
  if (!res.ok) throw new Error(`Frrata ${res.status}`)
  const body = (await res.json()) as T
  if (DRAFTS) {
    if (lastGood.size >= 500) lastGood.delete(lastGood.keys().next().value as string) // a bound: the oldest goes first
    lastGood.delete(path) // re-set at the end, so the oldest stays first
    lastGood.set(path, { at: Date.now(), body })
  }
  return body
}

/** The shop, read once per request however many parts of the page ask (the layout, its metadata, the page). */
export const shop = cache(() => api<Shop>('shop'))
/** One product, read once per request (the page and its metadata both ask). */
export const product = cache((handle: string) => api<Product>(`products/${encodeURIComponent(handle)}`))
/** Any read, once per request (a page and its metadata both ask for the same list). */
export const read = cache((path: string) => api<unknown>(path)) as <T>(path: string) => Promise<T | null>
/** The store's filter menu: sizes, colour families, price bands, with counts. */
export const facets = cache(() => api<Facets>('facets'))
export const collections = cache(() => api<{ collections: Collection[] }>('collections'))

/** What every page's chrome needs, read once per request in one round: the shop, its content (menus, bars, contact) and
 *  the running offer. A shop with no main menu gets its collections as the menu (one more read, only then). The layout
 *  and its metadata ask for this; a page that needs only the shop calls `shop()`. */
export const chrome = cache(async () => {
  // A second round only for a store with no main menu: reading the collections in the first round would cost every
  // store that has one a read on every page (speed review: accepted as the cheaper trade).
  const [s, content, offers] = await Promise.all([shop(), api<Content>('content'), api<Offers>('offers')])
  const menu: MenuLink[] = content?.menus.main ?? ((await collections())?.collections ?? []).slice(0, 8).map((c) => ({ label: c.title, link: `/collections/${c.handle}`, icon: null }))
  return { shop: s, content, offers, menu }
})

/** A hidden page while the brand previews it (/frrata-preview set the cookie): never cached, the token in a header. */
export async function previewOr<T>(path: string): Promise<T | null> {
  const token = HEADER ? null : (await cookies()).get(PREVIEW_COOKIE)?.value // a build key already reads hidden pages
  if (!token) return api<T>(path)
  const res = await fetch(`${ORIGIN}/${VERSION}/k/${KEY}/preview/${path}`, { cache: 'no-store', headers: { 'Frrata-Preview': token } })
  return res.ok ? (res.json() as Promise<T>) : api<T>(path)
}

export { rupees } from './money'

/** A 2027-01 read (Starter 2): the answer, or null for anything else (a 404 before the version's release, a 429, a
 *  failure). Never throws, never logs the address (it holds the key). `revalidate` per address; a test or build key reads
 *  as every other read does. */
async function next<T>(path: string, revalidate: number): Promise<T | null> {
  if (!KEY) return null
  try {
    const res = await fetch(at(path, NEXT), DRAFTS ? READ : { next: { revalidate } })
    return res.ok ? ((await res.json()) as T) : null
  } catch { return null }
}
/** A collection's own filter counts (2027-01); null until that version answers, then the store-wide `facets()` is drawn. */
export const collectionFacets = cache((handle: string) => (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(handle) ? next<Facets>(`facets/${handle}`, 60) : Promise.resolve(null)))
/** One PIN code's delivery terms, read by lib/pin-check.ts only (it checks the PIN, the caller and the limit first). */
export const delivery = (pin: string) => (PIN.test(pin) ? next<Delivery>(`delivery/${pin}`, 60) : Promise.resolve(null))
/** The bag quote for app/bag/quote/route.ts, under a test or build key only (a live key's quote comes from the shopper's
 *  browser). `l` and `pin` were rebuilt and checked by the route; nothing else is forwarded. Never cached. */
export async function quoteForSite(l: string, pin: string | null): Promise<Quote | null> {
  if (!KEY || !DRAFTS) return null
  const q = new URLSearchParams({ l, ...(pin ? { pin } : {}) })
  try {
    const res = await fetch(at(`quote?${q}`, NEXT), { cache: 'no-store', ...(HEADER ? { headers: { 'Frrata-Key': KEY } } : {}) })
    return res.ok ? ((await res.json()) as Quote) : null
  } catch { return null }
}
/** The live key, for the bag quote from the shopper's browser (a live key is public by design: it reads only what the
 *  store's pages show). A test or build key is never given out: null, and the bag asks this site's /bag/quote instead.
 *  The one way the key leaves this file (npm run check, rule 11); only app/layout.tsx calls it. */
export const browserKey = (): string | null => (!HEADER && /^frs_pub_[0-9A-Za-z]+$/.test(KEY) ? KEY : null)
/** The API's address and the next version, for the browser's quote (no key in it). */
export const QUOTE_BASE = `${ORIGIN}/${NEXT}/k/`
