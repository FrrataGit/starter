import type { MenuLink, Shop } from '@/lib/frrata'
import { storeHref } from '@/lib/links'
import { Icon } from './icons'
import { Photo } from './photo'

// The desktop's links and their panels (mockup § Mega panel). A top item with no children is a plain link. A panel holds
// up to 5 columns on the 12-column grid: link groups 2 each (each opens with "View all"), feature tiles 3 each (a
// second-level entry with a menu `image`). It opens on hover and on focus inside (a click or Enter), with a 12 px bridge
// so the pointer can cross; no scrim. Escape closes it, and the item's aria-expanded follows it (components/nav-keys.ts,
// run by the header's bag button).

const sale = (label: string) => /\bsale\b/i.test(label)

export function DesktopNav({ items, shop }: { items: MenuLink[]; shop: Shop | null }) {
  return (
    <nav className="nav do" aria-label="Main">
      {items.map((m, i) => {
        const href = storeHref(m.link, shop)
        if (!href) return null
        const has = (m.children ?? []).some((k) => storeHref(k.link, shop))
        return (
          <div className="mi" key={i}>
            <a href={href} className={sale(m.label) ? 'sale' : undefined} aria-expanded={has ? false : undefined}>{m.label}</a>
            <Panel m={m} shop={shop} />
          </div>
        )
      })}
    </nav>
  )
}

function Panel({ m, shop }: { m: MenuLink; shop: Shop | null }) {
  const kids = (m.children ?? []).filter((k) => storeHref(k.link, shop))
  if (!kids.length) return null
  const feats = kids.filter((k) => k.image).slice(0, 2)
  const groups: { label: string; href: string; links: MenuLink[] }[] = []
  const loose = kids.filter((k) => !k.children?.length && !feats.includes(k))
  for (const k of kids) if (k.children?.length) groups.push({ label: k.label, href: storeHref(k.link, shop)!, links: k.children.filter((c) => storeHref(c.link, shop)) })
  if (loose.length) groups.unshift({ label: m.label, href: storeHref(m.link, shop)!, links: loose })
  const room = Math.floor((12 - feats.length * 3) / 2)
  return (
    <div className="mega">
      <div className="wrap g12">
        {groups.slice(0, room).map((g, i) => (
          <div key={i} style={{ gridColumn: 'span 2' }}>
            <h4>{g.label}</h4>
            <ul>
              <li className="all"><a href={g.href}>View all<Icon name="arrow-r" size={16} /></a></li>
              {g.links.map((l, j) => <li key={j}><a href={storeHref(l.link, shop)!}>{l.label}</a></li>)}
            </ul>
          </div>
        ))}
        {feats.map((f, i) => (
          <a key={i} className="feat" href={storeHref(f.link, shop)!} style={{ gridColumn: 'span 3' }}>
            <span className="im w"><Photo image={f.image!} sizes="25vw" /></span><b>{f.label}</b><span className="lk">Shop {f.label}<Icon name="arrow-r" size={16} /></span>
          </a>
        ))}
      </div>
    </div>
  )
}
