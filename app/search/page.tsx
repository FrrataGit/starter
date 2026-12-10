import { chrome, collections, read, type Search } from '@/lib/frrata'
import { whatsappHref } from '@/lib/links'
import { ProductCard } from '@/components/card'
import { Popular, SearchBar } from '@/components/search'
import { CollectionTiles } from '@/components/tiles'
import { Icon } from '@/components/icons'

// Never in the title or the metadata, never indexed (plan, Review fixes): the words a shopper typed are theirs.
export const metadata = { title: 'Search', robots: { index: false, follow: true } }

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

/** The words as searched: trimmed, spaces collapsed, lower case, cut at 60; under 2 characters is no search. */
const clean = (v: string | string[] | undefined) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').toLowerCase().slice(0, 60).trim() : '')

/** /search?q= (mockup § Search). One read of the store's search; the chips and tiles are the collections already read. A
 *  busy search (429) says so on its own. Search has no pages: the API answers up to 48 products. */
export default async function SearchPage({ searchParams }: Props) {
  const q = clean((await searchParams).q)
  const [{ shop: s }, cols, got] = await Promise.all([chrome(), collections(), q.length >= 2 ? read<Search>(`search?${new URLSearchParams({ q })}`).catch((e: unknown) => e) : null])
  const all = cols?.collections ?? []
  const titles = all.slice(0, 8).map((c) => c.title)
  let found: Search | null = null
  let busy = false
  if (got instanceof Error || (got !== null && typeof got !== 'object')) { if (/429/.test(String(got))) busy = true; else throw got }
  else found = got as Search | null
  const wa = whatsappHref(s?.social.whatsapp)
  const tiles = all.length ? <div className="sgrp"><h3>Shop by category</h3><CollectionTiles items={all.slice(0, 10)} /></div> : null
  const n = found?.products.length ?? 0
  return (
    <>
      <SearchBar q={q} />
      {busy ? (
        <div className="empty"><Icon name="search" size={40} /><h1>Search is busy.</h1><p>Try again in a minute.</p></div>
      ) : n ? (
        <>
          <div className="h1b"><h1>{n} {n === 1 ? 'result' : 'results'} for “{q}”</h1></div>
          <div className="sec pgrid pd" style={{ paddingTop: 'var(--s4)' }}>{found!.products.map((p, i) => <ProductCard key={p.id} p={p} priority={i === 0} />)}</div>
        </>
      ) : q.length >= 2 ? (
        <>
          <div className="empty"><Icon name="search" size={40} /><h1>No results for “{q}”</h1><p>Check the spelling or pick a category.</p></div>
          <Popular titles={titles} label={null} />
          {wa ? <div className="sgrp"><a className="warow" href={wa}><Icon name="whatsapp" size={20} /><span>Can’t find it? Ask us on WhatsApp</span><Icon name="chev-r" size={20} /></a></div> : null}
          {tiles}
        </>
      ) : (
        <>
          <h1 className="sr-only">Search</h1>
          <Popular titles={titles} />
          {tiles}
        </>
      )}
    </>
  )
}
