import { notFound, permanentRedirect } from 'next/navigation'
import { chrome, collectionFacets, collections, facets, read, type Collection, type Facets, type Listing } from '@/lib/frrata'
import { storeHref } from '@/lib/links'
import { apiPage, apiQuery, applied, hrefFor, inFacets, parseQuery, type Query } from '@/lib/query'
import { ListingView } from '@/components/listing'

type Props = { params: Promise<{ handle: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }
type Read = { collection: Collection; list: Listing; jsonLd?: string; q: Query; f: Facets | null; chips: { label: string; href: string }[] }

/** The collection's own page when nothing is filtered or sorted (it carries the collection too); a filtered or sorted one is
 *  the filter read (`filter/page/{n}?collection=…`). The filter counts are the collection's own (`facets/{collection}`,
 *  2027-01), else the store's. Site page n reads API page ⌈n/4⌉ and shows its 12; a page past the last is a 404. Bad values
 *  read nothing. */
async function load(handle: string, sp: Record<string, string | string[] | undefined>): Promise<Read | null> {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(handle) || handle.length > 100) return null
  const q = parseQuery(sp)
  if (!q) return null
  const at = apiPage(q.page)
  const filtered = applied(q) || q.sort !== 'featured'
  // One round: the collection's own counts, the chrome (cached: the empty state's chips are its menu) and, unfiltered,
  // the collection's page itself; filtered, the collection's record from the list (the filter read waits for the counts
  // that check its values). The store's counts are read only when the collection's own are not answered.
  const [own, ch, page, cols] = await Promise.all([
    collectionFacets(handle), chrome(),
    filtered ? null : read<Listing & { collection: Collection; jsonLd?: string }>(`collections/${handle}/page/${at.page}`),
    filtered ? collections() : null,
  ])
  const f = own ?? (await facets())
  const chips = ch.menu.flatMap((m) => { const href = storeHref(m.link, ch.shop); return href && href !== `/collections/${handle}` ? [{ label: m.label, href }] : [] })
  if (filtered) {
    if (!inFacets(q, f)) return null
    const collection = cols?.collections.find((c) => c.handle === handle)
    if (!collection) return null
    const l = await read<Listing>(`filter/page/${at.page}${apiQuery(q, handle)}`)
    if (!l || (q.page > 1 && at.from >= l.products.length)) return null // a page past the last
    return { collection, list: l, q, f, chips }
  }
  if (!page || (q.page > 1 && at.from >= page.products.length)) return null
  return { collection: page.collection, list: page, jsonLd: page.jsonLd, q, f, chips }
}

export async function generateMetadata({ params, searchParams }: Props) {
  const r = await load((await params).handle, await searchParams)
  if (!r) return {}
  return { title: r.collection.seo.title || r.collection.title, description: r.collection.seo.description || undefined, ...(applied(r.q) || r.q.sort !== 'featured' ? { robots: { index: false, follow: true } } : {}) }
}

export default async function CollectionPage({ params, searchParams }: Props) {
  const { handle } = await params
  const r = await load(handle, await searchParams)
  if (!r) notFound()
  if (r.collection.handle !== handle) permanentRedirect(hrefFor(`/collections/${r.collection.handle}`, r.q)) // a renamed collection answers with its current handle
  return (
    <>
      <ListingView title={r.collection.title} base={`/collections/${handle}`} q={r.q} f={r.f} list={r.list} from={apiPage(r.q.page).from} sortBest
        crumb={[{ label: r.collection.title, href: null }]} empty={r.chips} />
      {r.jsonLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: r.jsonLd }} /> : null}
    </>
  )
}
