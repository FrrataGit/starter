import type { ReactNode } from 'react'
import type { MenuLink, Shop } from '@/lib/frrata'
import { instagramHref, returnsHref, storeHref, whatsappHref } from '@/lib/links'
import { Icon } from './icons'
import { IconButton } from './ui/icon-button'

// The phone's menu (mockup § Menu): a sheet from the left, search first, 56 px rows in the headings font, Sale in the
// accent, each level a nested popover that leads with "View all", and the help block. No script: `popover` and
// `popovertarget` open and close it (Escape closes one level) and focus goes back to the button that opened it.
// The desktop's links and panels are components/mega.tsx: the same tree, drawn for a pointer.

export function MenuButton() {
  return <IconButton icon="menu" label="Menu" popoverTarget="menu" />
}

const sale = (label: string) => /\bsale\b/i.test(label)

export function PhoneMenu({ items, shop, logo }: { items: MenuLink[]; shop: Shop | null; logo: ReactNode }) {
  const wa = whatsappHref(shop?.social.whatsapp), ig = instagramHref(shop?.social.instagram), ret = returnsHref(shop)
  return (
    <nav id="menu" popover="auto" className="sheet left" aria-label="Menu">
      <div className="shh"><span className="logo">{logo}</span><IconButton icon="close" label="Close menu" popoverTarget="menu" popoverTargetAction="hide" /></div>
      <div className="shb">
        <form className="msrch" action="/search" method="get" role="search">
          <div className="fld"><Icon name="search" size={20} /><input type="search" name="q" placeholder="Search the store" aria-label="Search the store" minLength={2} maxLength={60} required enterKeyHint="search" /></div>
        </form>
        <ul>{items.map((m, i) => <Item key={i} m={m} id={`m${i}`} depth={1} up="Menu" shop={shop} />)}</ul>
        <div className="mhelp">
          {ret ? <a href={ret}><Icon name="return" size={20} />Return or exchange</a> : null}
          <a href="/contact"><Icon name="file" size={20} />Contact &amp; grievance</a>
          {wa ? <a href={wa}><Icon name="whatsapp" size={20} />WhatsApp us</a> : null}
          {ig ? <a href={ig}><Icon name="insta" size={20} />Instagram<span className="c2">@{shop?.social.instagram}</span></a> : null}
        </div>
      </div>
    </nav>
  )
}

function Item({ m, id, depth, up, shop }: { m: MenuLink; id: string; depth: number; up: string; shop: Shop | null }) {
  const href = storeHref(m.link, shop)
  if (!href) return null
  const kids = (depth < 3 ? m.children ?? [] : []).filter((k) => storeHref(k.link, shop))
  const cls = sale(m.label) ? 'mrow sale' : 'mrow'
  if (!kids.length) return <li><a className={cls} href={href}>{m.label}</a></li>
  return (
    <li>
      <button type="button" className={cls} popoverTarget={id}>{m.label}<Icon name="chev-r" size={20} /></button>
      <div id={id} popover="auto" className="sheet left sub" role="dialog" aria-label={m.label}>
        <div className="shh">
          <button type="button" className="mback" popoverTarget={id} popoverTargetAction="hide"><Icon name="chev-l" />{up}</button>
          <IconButton icon="close" label="Close menu" popoverTarget="menu" popoverTargetAction="hide" />
        </div>
        <div className="shb">
          <h2 className="mtitle">{m.label}</h2>
          <a className="mrow all" href={href}>View all {m.label}<Icon name="arrow-r" size={20} /></a>
          <ul>{kids.map((k, i) => <Item key={i} m={k} id={`${id}-${i}`} depth={depth + 1} up={m.label} shop={shop} />)}</ul>
        </div>
      </div>
    </li>
  )
}
