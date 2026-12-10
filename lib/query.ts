import type { Facets } from './frrata'

// A list page's address: ?size=&colour=&fabric=&price=&stock=in&sort=&page=. The API query is built only from these names,
// in the API's fixed order (collection, size, colour, fabric, price, stock, sort), with `URLSearchParams`; a value is taken
// only from the store's `facets` (a size, colour or fabric `value`, a price band `id`). Anything else is a 404 and reads
// nothing. The site shows 12 products a page, cut from the API's 48 (site page n is API page ⌈n/4⌉): pages 1 to 52.
export type Sort = 'featured' | 'best' | 'new' | 'price_asc' | 'price_desc'
export type Query = { size: string | null; colour: string | null; fabric: string | null; price: string | null; stock: boolean; sort: Sort; page: number }
export const EMPTY: Query = { size: null, colour: null, fabric: null, price: null, stock: false, sort: 'featured', page: 1 }
export const SORTS: readonly (readonly [Sort, string])[] = [['featured', 'Featured'], ['best', 'Best selling'], ['new', 'Newest'], ['price_asc', 'Price, low to high'], ['price_desc', 'Price, high to low']]
export const PER_PAGE = 12
const PER_API = 48
export const MAX_PAGE = 13 * (PER_API / PER_PAGE)

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const NAMES = new Set(['size', 'colour', 'fabric', 'price', 'stock', 'sort', 'page'])

/** The query from the address, by shape only (a name we don't know, a repeated one or a malformed value gives null: 404). */
export function parseQuery(sp: Record<string, string | string[] | undefined>): Query | null {
  const q: Query = { ...EMPTY }
  for (const [k, v] of Object.entries(sp)) {
    if (!NAMES.has(k) || typeof v !== 'string') return null
    if (k === 'size' || k === 'colour' || k === 'fabric') { if (!SLUG.test(v) || v.length > 40) return null; q[k] = v }
    else if (k === 'price') { if (!/^[a-z0-9]{1,10}$/.test(v)) return null; q.price = v }
    else if (k === 'stock') { if (v !== 'in') return null; q.stock = true }
    else if (k === 'sort') { if (v !== 'best' && v !== 'new' && v !== 'price_asc' && v !== 'price_desc') return null; q.sort = v }
    else { if (!/^[1-9]\d?$/.test(v) || Number(v) > MAX_PAGE) return null; q.page = Number(v) }
  }
  return q
}

/** The store's Fabric values (`facets.attributes`, handle fabric), or none. */
export const fabrics = (f: Facets | null) => f?.attributes?.find((a) => a.handle === 'fabric')?.values ?? []

/** Is every value one the store's facets offer? */
export function inFacets(q: Query, f: Facets | null): boolean {
  if (q.size && !f?.sizes.some((x) => x.value === q.size)) return false
  if (q.colour && !f?.colours.some((x) => x.value === q.colour)) return false
  if (q.fabric && !fabrics(f).some((x) => x.value === q.fabric)) return false
  if (q.price && !f?.prices.some((x) => x.id === q.price)) return false
  return true
}

/** How many filters are on (sort and page are not filters). */
export const applied = (q: Query) => (q.size ? 1 : 0) + (q.colour ? 1 : 0) + (q.fabric ? 1 : 0) + (q.price ? 1 : 0) + (q.stock ? 1 : 0)

/** The API's query string, in its order, defaults left out; `collection` first when given. */
export function apiQuery(q: Query, collection: string | null = null): string {
  const u = new URLSearchParams()
  if (collection) u.set('collection', collection)
  if (q.size) u.set('size', q.size)
  if (q.colour) u.set('colour', q.colour)
  if (q.fabric) u.set('fabric', q.fabric)
  if (q.price) u.set('price', q.price)
  if (q.stock) u.set('stock', 'in')
  if (q.sort !== 'featured') u.set('sort', q.sort)
  const s = u.toString()
  return s ? `?${s}` : ''
}

/** The API page that holds site page n, and where its 12 start in the API's 48. */
export const apiPage = (page: number) => ({ page: Math.ceil(page / (PER_API / PER_PAGE)), from: ((page - 1) % (PER_API / PER_PAGE)) * PER_PAGE })

/** This site's address for a query on a list page: the same order, then `page`. */
export function hrefFor(base: string, q: Query): string {
  const u = new URLSearchParams(apiQuery(q).slice(1))
  if (q.page > 1) u.set('page', String(q.page))
  const s = u.toString()
  return s ? `${base}?${s}` : base
}
