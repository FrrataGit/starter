import { rupees, type Facets, type Listing } from '@/lib/frrata'
import { applied, fabrics, hrefFor, PER_PAGE, SORTS, type Query } from '@/lib/query'
import { ProductCard } from './card'
import { ChipChoice, ChipLink, ChipRemove } from './ui/chip'
import { RadioRow, SwitchRow } from './ui/choice'
import { Sheet } from './ui/sheet'
import { Icon } from './icons'
import { Button, ButtonLink } from './ui/button'

// A list of products with its filters (mockup § Collection, § Sheets): a collection, or every product. All server HTML:
// the filter form is the phone's bottom sheet and the desktop's side column (one form), the sort list a bottom sheet on a
// phone and a popover on a desktop, the chips and pages links. No script. The API takes one value of each filter.

export const priceLabel = (b: Facets['prices'][number]) => (b.max === null ? `Above ${rupees(b.min)}` : b.min === 0 ? `Under ${rupees(b.max)}` : `${rupees(b.min)} to ${rupees(b.max)}`)
const word = (n: number) => `${n} ${n === 1 ? 'product' : 'products'}`

type Props = { title: string; base: string; q: Query; f: Facets | null; list: Listing; from: number; sortBest: boolean; crumb: { label: string; href: string | null }[]; empty: { label: string; href: string }[] }

export function ListingView({ title, base, q, f, list, from, sortBest, crumb, empty }: Props) {
  const fab = fabrics(f)
  const hasMenu = !!f && (f.sizes.length > 0 || f.colours.length > 0 || fab.length > 0 || f.prices.length > 0 || f.inStock > 0)
  const n = applied(q)
  const without = (k: 'size' | 'colour' | 'fabric' | 'price' | 'stock'): Query => ({ ...q, [k]: k === 'stock' ? false : null, page: 1 }) as Query
  const chips: { label: string; href: string }[] = []
  if (f) {
    if (q.size) chips.push({ label: `Size ${f.sizes.find((x) => x.value === q.size)?.label ?? q.size}`, href: hrefFor(base, without('size')) })
    if (q.colour) chips.push({ label: `Colour ${f.colours.find((x) => x.value === q.colour)?.label ?? q.colour}`, href: hrefFor(base, without('colour')) })
    if (q.fabric) chips.push({ label: `Fabric ${fab.find((x) => x.value === q.fabric)?.label ?? q.fabric}`, href: hrefFor(base, without('fabric')) })
    const band = f.prices.find((x) => x.id === q.price)
    if (q.price && band) chips.push({ label: priceLabel(band), href: hrefFor(base, without('price')) })
    if (q.stock) chips.push({ label: 'In stock only', href: hrefFor(base, without('stock')) })
  }
  const sorts = SORTS.filter(([v]) => v !== 'best' || sortBest)
  const sortLabel = sorts.find(([v]) => v === q.sort)?.[1] ?? 'Featured'
  const clear = hrefFor(base, { ...q, size: null, colour: null, fabric: null, price: null, stock: false, page: 1 })
  const shown = list.products.slice(from, from + PER_PAGE)
  const pages = Math.max(1, Math.ceil(list.total / PER_PAGE))
  const first = (q.page - 1) * PER_PAGE + 1
  const picked = (k: 'size' | 'colour' | 'fabric' | 'price', v: string) => q[k] === v
  return (
    <>
      <nav className="crumb" aria-label="Breadcrumb">
        <a href="/">Home</a>
        {crumb.map((c, i) => <span key={i} style={{ display: 'contents' }}><Icon name="chev-r" size={16} />{c.href ? <a href={c.href}>{c.label}</a> : <span>{c.label}</span>}</span>)}
      </nav>
      <div className={hasMenu ? 'coll' : 'coll solo'}>
        {hasMenu && f ? (
          <aside className="side" aria-label="Filter">
            <Sheet id="filters" title="Filter" close="Close filter" place="bot" form={{ method: 'get', action: base }}
              foot={<><ButtonLink kind="ghost" href={clear}>Clear all</ButtonLink><Button type="submit">Show {word(list.total)}</Button>{n ? <a className="lk do" href={clear} style={{ justifyContent: 'center' }}>Clear all</a> : null}</>}>
              {f.sizes.length ? <div className="fgr"><h3>Size{q.size ? <span className="c2">{f.sizes.find((x) => x.value === q.size)?.label}</span> : null}</h3>
                <div className="fopts">{f.sizes.map((x) => <ChipChoice key={x.value} name="size" value={x.value} label={x.label} checked={picked('size', x.value)} large />)}</div></div> : null}
              {f.colours.length ? <div className="fgr"><h3>Colour{q.colour ? <span className="c2">{f.colours.find((x) => x.value === q.colour)?.label}</span> : null}</h3>
                <div>{f.colours.map((x) => <RadioRow key={x.value} name="colour" value={x.value} label={x.label} count={x.count} dot={x.hex ?? null} checked={picked('colour', x.value)} />)}</div></div> : null}
              {fab.length ? <div className="fgr"><h3>Fabric{q.fabric ? <span className="c2">{fab.find((x) => x.value === q.fabric)?.label}</span> : null}</h3>
                <div>{fab.map((x) => <RadioRow key={x.value} name="fabric" value={x.value} label={x.label} count={x.count} checked={picked('fabric', x.value)} />)}</div></div> : null}
              {f.prices.length ? <div className="fgr"><h3>Price</h3>
                <div>{f.prices.map((x) => <RadioRow key={x.id} name="price" value={x.id} label={priceLabel(x)} count={x.count} checked={picked('price', x.id)} />)}</div></div> : null}
              {f.inStock > 0 ? <div className="fgr"><SwitchRow name="stock" value="in" label="In stock only" count={f.inStock} checked={q.stock} /></div> : null}
              {q.sort !== 'featured' ? <input type="hidden" name="sort" value={q.sort} /> : null}
            </Sheet>
          </aside>
        ) : null}
        <div className="main">
          <div className="mainh">
            <h1>{title}</h1>
            {hasMenu ? <button type="button" className="sbtn do" popoverTarget="sort">Sort <span className="c2">{sortLabel}</span><Icon name="chev-d" size={20} /></button> : null}
          </div>
          {hasMenu ? (
            <div className="tbar po">
              <button type="button" className="tool" popoverTarget="filters"><Icon name="sliders" />Filter{n ? <b>{n}</b> : null}</button>
              <button type="button" className="tool" popoverTarget="sort"><Icon name="sort" />Sort <span className="c2">{sortLabel}</span></button>
            </div>
          ) : null}
          {chips.length ? <div className="chs">{chips.map((c) => <ChipRemove key={c.label} href={c.href} label={c.label} />)}<a className="lk" href={clear}>Clear all</a></div> : null}
          {shown.length ? (
            <>
              <p className="cnt-line">Showing <b>{first}–{first + shown.length - 1}</b> of <b>{list.total}</b></p>
              <div className="pgrid c3">{shown.map((p, i) => <ProductCard key={p.id} p={p} priority={i === 0 && q.page === 1} sizes="(max-width: 1023px) 50vw, 25vw" />)}</div>
              <Pager base={base} q={q} pages={pages} />
            </>
          ) : (
            <div className="empty">
              <Icon name="search" size={40} />
              <h2>{n ? 'No products match' : 'No products here yet'}</h2>
              {n ? <ButtonLink kind="ghost" href={clear}>Clear all</ButtonLink> : <ButtonLink href="/">Go home</ButtonLink>}
              {empty.length ? <div className="chs">{empty.slice(0, 6).map((c) => <ChipLink key={c.href} href={c.href}>{c.label}</ChipLink>)}</div> : null}
            </div>
          )}
        </div>
      </div>
      {hasMenu ? (
        <Sheet id="sort" title="Sort" close="Close sort" place="bot" dpop>
          {sorts.map(([v, label]) => (
            <a key={v} className={q.sort === v ? 'srow on' : 'srow'} href={hrefFor(base, { ...q, sort: v, page: 1 })} aria-current={q.sort === v ? 'true' : undefined}>{label}{q.sort === v ? <Icon name="check" /> : null}</a>
          ))}
        </Sheet>
      ) : null}
    </>
  )
}

/** Previous and Next (off at the ends); "Page 1 of 11" on a phone, the numbers on a desktop. */
function Pager({ base, q, pages }: { base: string; q: Query; pages: number }) {
  if (pages < 2) return null
  const at = (page: number) => hrefFor(base, { ...q, page })
  const nums = [...new Set([1, q.page - 1, q.page, q.page + 1, pages].filter((x) => x >= 1 && x <= pages))].sort((a, b) => a - b)
  return (
    <nav className="pager" aria-label="Pages">
      {q.page > 1 ? <a className="pv" href={at(q.page - 1)}><Icon name="chev-l" />Previous</a> : <span className="pv dis"><Icon name="chev-l" />Previous</span>}
      <span className="mid po">Page {q.page} of {pages}</span>
      <div className="pn do">
        {nums.map((x, i) => (
          <span key={x} style={{ display: 'contents' }}>
            {i > 0 && x - nums[i - 1]! > 1 ? <span aria-hidden="true">…</span> : null}
            {x === q.page ? <span className="on" aria-current="page">{x}</span> : <a href={at(x)}>{x}</a>}
          </span>
        ))}
      </div>
      {q.page < pages ? <a className="pv nx" href={at(q.page + 1)}>Next<Icon name="chev-r" /></a> : <span className="pv nx dis">Next<Icon name="chev-r" /></span>}
    </nav>
  )
}
