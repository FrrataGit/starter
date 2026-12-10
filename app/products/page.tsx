import { notFound } from 'next/navigation'
import { chrome, facets, read, type Listing } from '@/lib/frrata'
import { storeHref } from '@/lib/links'
import { apiPage, apiQuery, applied, inFacets, parseQuery } from '@/lib/query'
import { ListingView } from '@/components/listing'

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export async function generateMetadata({ searchParams }: Props) {
  const q = parseQuery(await searchParams)
  return { title: 'All products', ...(q && (applied(q) || q.sort !== 'featured') ? { robots: { index: false, follow: true } } : {}) }
}

/** Every listed product (home's "View all"), with the collection page's filters, sort and pages; the store-wide counts. */
export default async function AllProducts({ searchParams }: Props) {
  const q = parseQuery(await searchParams)
  if (!q) notFound()
  const at = apiPage(q.page)
  const path = `filter/page/${at.page}${apiQuery(q)}`
  // Unfiltered, the list reads beside the counts; a filter waits for the counts that check its values (a bad one reads
  // nothing). The empty state's chips are the chrome's menu (cached, no read).
  const [f, ch, first] = await Promise.all([facets(), chrome(), applied(q) ? null : read<Listing>(path)])
  if (!inFacets(q, f)) notFound()
  const list = first ?? (applied(q) ? await read<Listing>(path) : null)
  if (!list || (q.page > 1 && at.from >= list.products.length)) notFound() // a page past the last
  return <ListingView title="All products" base="/products" q={q} f={f} list={list} from={at.from} sortBest crumb={[{ label: 'All products', href: null }]} empty={ch.menu.flatMap((m) => { const href = storeHref(m.link, ch.shop); return href ? [{ label: m.label, href }] : [] })} />
}
