import { rupees, type Card, type Swatch } from '@/lib/frrata'
import { Icon } from './icons'
import { Photo } from './photo'
import { Tag } from './ui/tag'

const HEX = /^#[0-9A-Fa-f]{6}$/

/** The card's one badge, top left (mockup § Cards): the offer first, then Bestseller, then New. Words from the API only. */
export function badgeOf(p: Card): string | null {
  if (p.badge) return p.badge
  if (p.marks?.includes('bestseller')) return 'Bestseller'
  if (p.marks?.includes('new')) return 'New'
  return null
}

/** The colours a product comes in, as 12 px dots on a 16 px row (the API's own hex, else the family's from the store's
 *  facets; a colour with neither is left out), "+N" after four, and "Only 2 left" at the row's end. */
export function Dots({ colours, family, left }: { colours: Swatch[]; family?: Map<string, string>; left: number | null }) {
  const shown = colours.map((c) => ({ v: c.value, hex: c.hex && HEX.test(c.hex) ? c.hex : (c.family && family?.get(c.family)) || null })).filter((c) => c.hex)
  if (!shown.length && !left) return <span className="sws" aria-hidden="true" />
  const more = shown.length - 4
  return (
    <span className="sws">
      {shown.length ? <span className="sr-only">Colours: {colours.map((c) => c.value).join(', ')}</span> : null}
      {shown.slice(0, 4).map((c) => <i key={c.v} style={{ background: c.hex! }} aria-hidden="true" />)}
      {more > 0 ? <span aria-hidden="true">+{more}</span> : null}
      {left ? <span className="lo">Only {left} left</span> : null}
    </span>
  )
}

/** A product in a list (mockup § Cards): photo with its one badge, the title on two lines, price, struck prior price and
 *  "24% off" (the API's `percentOff`), the colour row. Sold out: the photo at half, a label on it, still a link. */
export function ProductCard({ p, priority = false, sizes = '(max-width: 1023px) 50vw, 25vw', family }: { p: Card; priority?: boolean; sizes?: string; family?: Map<string, string> }) {
  const sold = p.availability?.kind === 'sold_out'
  const badge = sold ? null : badgeOf(p)
  const left = p.availability?.kind === 'low_stock' ? p.availability.left : null
  return (
    <a href={`/products/${p.handle}`} className={sold ? 'cd so' : 'cd'} style={{ '--vt': `p-${p.handle}` } as React.CSSProperties}>
      <span className="ph">
        {p.image ? <span className="im"><Photo image={p.image} sizes={sizes} priority={priority} /></span> : <span className="im g-none"><Icon name="bag" size={32} /></span>}
        {badge ? <Tag>{badge}</Tag> : null}
        {sold ? <Tag className="bt">Sold out</Tag> : null}
      </span>
      <span className="t">{p.title}</span>
      {p.price ? (
        <span className="p">
          <b>{p.price.min !== p.price.max ? 'From ' : ''}{rupees(p.price.min)}</b>
          {p.price.priorPrice ? <s>{rupees(p.price.priorPrice)}</s> : null}
          {p.price.percentOff ? <span className="off">{p.price.percentOff}% off</span> : null}
        </span>
      ) : null}
      <Dots colours={p.colours} family={family} left={left} />
    </a>
  )
}
