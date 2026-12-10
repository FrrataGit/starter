import type { Content, Offers, Shop } from '@/lib/frrata'
import { storeHref } from '@/lib/links'
import { Icon } from './icons'

type Item = { text: string; link: string | null }

/** The bar above the header (mockup § Header): the running offer first, then the store's announcements, 44 px on a phone.
 *  With more than one, "2 more" opens the rest (a <details>, no script). No timer and no countdown (CCPA dark patterns). */
export function Announce({ content, offers, shop }: { content: Content | null; offers: Offers | null; shop: Shop | null }) {
  const now = Date.now()
  const live = (end: string | null) => !end || Date.parse(end) > now
  const items: Item[] = [
    ...(offers?.bar && live(offers.bar.endsAt) ? [{ text: offers.bar.text, link: null }] : []),
    ...(content?.announcements ?? []).filter((a) => live(a.endsAt)).map((a) => ({ text: a.text, link: a.link })),
  ]
  if (!items.length) return null
  const one = (i: Item) => { const href = storeHref(i.link, shop); return href ? <a href={href}>{i.text}</a> : <span>{i.text}</span> }
  if (items.length === 1) return <div className="ann"><div className="sum">{one(items[0]!)}</div></div>
  return (
    <div className="ann">
      <details>
        <summary className="sum"><span>{items[0]!.text}</span><span className="more">{items.length - 1} more<Icon name="chev-d" size={16} /></span></summary>
        <ul>{items.slice(1).map((i, n) => <li key={n}>{one(i)}</li>)}</ul>
      </details>
    </div>
  )
}
