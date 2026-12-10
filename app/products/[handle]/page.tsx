import { notFound, permanentRedirect } from 'next/navigation'
import { chrome, product, read, rupees, type Listing, type MenuLink, type Product } from '@/lib/frrata'
import { shortDate } from '@/lib/format'
import { storeHref, whatsappHref } from '@/lib/links'
import { pinCheck } from '@/lib/pin-check'
import { bagWords, codDetail, deliveryLine, freeAbove, returnsLine } from '@/lib/words'
import { AddToBag } from '@/components/add-to-bag'
import { ProductCard } from '@/components/card'
import { DeliveryBox } from '@/components/delivery-box'
import { Gallery } from '@/components/gallery'
import { Icon } from '@/components/icons'
import { OffersSheet } from '@/components/offers-sheet'
import { Photo } from '@/components/photo'
import { SizeGuide, SizeGuideButton } from '@/components/size-guide'
import { canOrder, reopens } from '@/components/status-band'

type Props = { params: Promise<{ handle: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }

export async function generateMetadata({ params }: Props) {
  const p = await product((await params).handle)
  if (!p) return {}
  return { title: p.seo.title || p.title, description: p.seo.description || undefined, alternates: { canonical: `/products/${p.handle}` } }
}

/** The menu entries down to the product's collection (its parents, then itself), from the main menu; else the collection alone. */
function trail(menu: MenuLink[], handle: string): MenuLink[] | null {
  for (const m of menu) {
    if (m.link === `/collections/${handle}`) return [m]
    const below = trail(m.children ?? [], handle)
    if (below) return [m, ...below]
  }
  return null
}

const sizeAt = (p: Product) => Math.max(0, p.options.findIndex((o) => o.toLowerCase() === 'size'))
const colourAt = (p: Product) => p.options.findIndex((o) => /^colou?r$/i.test(o))

/** One product (mockup § Product), in the drawn order. An old address answers with the current handle. A ?colour= the
 *  product doesn't have is a 404; `?pin=` is the PIN check (lib/pin-check.ts). Only what the API gives: prices, percent
 *  off and M.R.P. as given, never worked out here. */
export default async function ProductPage({ params, searchParams }: Props) {
  const { handle } = await params
  const sp = await searchParams
  const [p, c, pin] = await Promise.all([product(handle), chrome(), pinCheck(sp.pin)])
  if (!p) notFound()
  if (p.handle !== handle) permanentRedirect(`/products/${p.handle}`)
  const s = c.shop
  if (!s) throw new Error('Frrata: the shop did not load')
  const values = p.colours.map((x) => x.value)
  const asked = typeof sp.colour === 'string' ? sp.colour : null
  if (sp.colour !== undefined && (asked === null || !values.includes(asked))) notFound()
  const colour = asked ?? values[0] ?? null
  const cAt = colourAt(p)
  const mine = p.images.filter((im) => !colour || !im.colour || im.colour === colour)
  const images = mine.length ? mine : p.images
  const pool = p.variants.filter((v) => cAt < 0 || !colour || v.values[cAt] === colour)
  const sizes = (pool.length ? pool : p.variants).map((v) => {
    const label = v.values[sizeAt(p)] ?? v.values.join(' / ')
    const a = v.availability
    const note = a.kind === 'low_stock' && a.left ? `Only ${a.left} left in ${label}`
      : a.kind === 'preorder' && a.shipsBy ? `Ships by ${shortDate(a.shipsBy)}`
      : a.kind === 'made_to_order' && a.leadDays ? `Ships in ${a.leadDays[0]}–${a.leadDays[1]} days` : null
    return { id: v.id, label, price: v.price, priorPrice: v.priorPrice, canBuy: a.kind !== 'sold_out', note, low: a.kind === 'low_stock' && !!a.left }
  })
  // "Wear it with": the product's pairs, filled from its collection (a second read only when it has fewer than four).
  const more = p.pairs.length < 4 && p.collection ? await read<Listing>(`collections/${p.collection.handle}/page/1`).catch(() => null) : null
  const pairs = [...p.pairs, ...(more?.products ?? []).filter((x) => x.id !== p.id && !p.pairs.some((y) => y.id === x.id))].slice(0, 8)
  const small = images[0]?.sizes[0]
  const thumb = images[0] && small ? { url: small.url, width: small.width, height: Math.round(small.width * images[0].height / images[0].width) } : null
  const first = p.variants.find((v) => v.mrp)
  const mrp = first?.mrp && p.price && first.mrp !== p.price.min ? first.mrp : null
  const path = trail(c.menu, p.collection?.handle ?? '') ?? (p.collection ? [{ label: p.collection.title, link: `/collections/${p.collection.handle}`, icon: null }] : [])
  const listed = c.offers?.listed ?? []
  const wa = whatsappHref(s.social.whatsapp)
  const care = p.details.filter((x) => /^care\b/i.test(x.name))
  const specs = p.details.filter((x) => !/^care\b/i.test(x.name))
  const model = p.model ? `The model is ${p.model.height} and wears ${p.model.size}.` : null
  const priceNode = p.price ? <><b>{p.price.min !== p.price.max ? 'From ' : ''}{rupees(p.price.min)}</b>{p.price.priorPrice ? <s>{rupees(p.price.priorPrice)}</s> : null}</> : null
  const trust = (
    <div className="trust">
      {s.payOnDelivery.on ? <span><Icon name="cash" size={16} />Pay on delivery</span> : null}
      {returnsLine(s) ? <span><Icon name="return" size={16} />{returnsLine(s)}</span> : null}
      {freeAbove(s) ? <span><Icon name="truck" size={16} />{freeAbove(s)}</span> : null}
    </div>
  )
  const shipping = [deliveryLine(s), s.payOnDelivery.on ? `Pay on delivery${codDetail(s) ? ` (${codDetail(s)})` : ''}` : null, returnsLine(s)].filter(Boolean).join('. ')
  const back = reopens(s)
  const here = `/products/${p.handle}`
  return (
    <>
      <nav className="crumb" aria-label="Breadcrumb">
        <a href="/">Home</a>
        {path.map((m) => { const h = storeHref(m.link, s); return <span key={m.link} style={{ display: 'contents' }}><Icon name="chev-r" size={16} />{h ? <a href={h}>{m.label}</a> : <span>{m.label}</span>}</span> })}
        <Icon name="chev-r" size={16} /><span aria-current="page">{p.title}</span>
      </nav>
      <div className="pdp">
        <Gallery images={images} vt={`p-${p.handle}`} />
        <div className="buy">
          <div className="ttl">
            <h1>{p.title}</h1>
            {p.price ? <p className="pr">{priceNode}{p.price.percentOff ? <span className="off">{p.price.percentOff}% off</span> : null}</p> : null}
            {mrp || s.pricesIncludeGst ? <p className="mrp">{mrp ? `M.R.P. ${rupees(mrp)}` : ''}{mrp && s.pricesIncludeGst ? ' · ' : ''}{s.pricesIncludeGst ? 'Inclusive of all taxes' : ''}</p> : null}
          </div>
          {p.offers.length ? (
            <div className="offs">
              {p.offers.slice(0, 2).map((o) => <p key={o.label}><Icon name="tag" size={20} /><span>{o.label}</span>{o.endsAt ? <span className="c2">· Ends {shortDate(o.endsAt)}</span> : null}</p>)}
              {listed.length ? <button type="button" className="more" popoverTarget="offers">More offers<span className="n">{listed.length}</span><Icon name="chev-r" size={20} /></button> : null}
            </div>
          ) : listed.length ? <div className="offs"><button type="button" className="more" popoverTarget="offers" style={{ borderTop: 0 }}>Offers<span className="n">{listed.length}</span><Icon name="chev-r" size={20} /></button></div> : null}
          {p.colours.length > 1 ? (
            <div>
              <p className="opt-l">Colour <span>{colour}</span></p>
              <div className="cols">
                {p.colours.map((x) => (
                  <a key={x.value} href={`${here}?colour=${encodeURIComponent(x.value)}`} aria-label={x.value} aria-current={x.value === colour ? 'true' : undefined} className={x.value === colour ? 'on' : undefined}>
                    <i style={x.hex ? { background: x.hex } : undefined} />
                  </a>
                ))}
              </div>
            </div>
          ) : null}
          {canOrder(s) ? (
            <AddToBag key={colour ?? ''} title={p.title} handle={p.handle} image={thumb} caps={bagWords(s).caps} colour={p.colours.length > 1 ? colour : null} sizes={sizes}
              guide={<SizeGuideButton chart={p.sizeChart} />} model={model} price={priceNode} trust={trust} />
          ) : (
            <div className="paused-add"><b>{back ? `Orders open again on ${back}` : 'Orders open again soon'}</b><span className="c2">Ask us anything in the meantime.</span>
              {wa ? <a className="warow" href={wa}><Icon name="whatsapp" size={20} /><span>Ask us on WhatsApp</span><Icon name="chev-r" size={20} /></a> : null}</div>
          )}
          {wa && canOrder(s) ? <a className="warow" href={wa}><Icon name="whatsapp" size={20} /><span>Questions about this product?<small>Ask us on WhatsApp</small></span><Icon name="chev-r" size={20} /></a> : null}
          <DeliveryBox shop={s} pin={pin} here={here} colour={asked} />
          <div className="acc">
            {p.description ? <Acc title="Description" open><p>{p.description}</p></Acc> : null}
            {specs.length || care.length ? <Acc title="Details" open><dl>{[...specs, ...care].map((x, i) => <div key={i}><dt>{x.name}</dt><dd>{x.value}</dd></div>)}</dl></Acc> : null}
            {shipping ? <Acc title="Shipping and returns"><p>{shipping}.</p></Acc> : null}
          </div>
        </div>
      </div>
      {p.stories.map((st, i) => (
        <section key={i} className="wrap sec story rv">
          {st.image ? <span className="im w"><Photo image={st.image} sizes="(max-width: 1023px) 100vw, 60vw" /></span> : null}
          <h2>{st.title}</h2><p>{st.text}</p>
          {st.notes.length ? <ul>{st.notes.map((n) => <li key={n}>{n}</li>)}</ul> : null}
        </section>
      ))}
      {pairs.length ? (
        <section className="wrap sec rv">
          <div className="sec-h"><h2>Wear it with</h2>{p.collection ? <a className="lk" href={`/collections/${p.collection.handle}`}>View all</a> : null}</div>
          <div className="rail">{pairs.map((x) => <ProductCard key={x.id} p={x} sizes="(max-width: 1023px) 45vw, 22vw" />)}</div>
        </section>
      ) : null}
      <SizeGuide chart={p.sizeChart} model={p.model} />
      <OffersSheet offers={listed} />
      {p.jsonLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: p.jsonLd }} /> : null}
    </>
  )
}

/** One accordion row: a <details> (no script), a plus when shut and a minus when open. */
function Acc({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return <details open={open}><summary className="q">{title}<span className="pl"><Icon name="plus" size={20} /></span><span className="mi"><Icon name="minus" size={20} /></span></summary><div className="a">{children}</div></details>
}
