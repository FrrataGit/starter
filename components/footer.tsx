import type { ReactNode } from 'react'
import type { Content, MenuLink, Shop } from '@/lib/frrata'
import { instagramHref, mailHref, policyHref, returnsHref, storeHref, telHref, whatsappHref } from '@/lib/links'
import { freeAbove, returnsLine } from '@/lib/words'
import { Icon, type IconName } from './icons'
import { ButtonLink } from '@/components/ui/button'
import { IconLink } from '@/components/ui/icon-button'

const PAY: Record<string, string> = { upi: 'UPI', card: 'Cards', netbanking: 'Netbanking', cod: 'Pay on delivery' }
type L = { label: string; href: string | null }

/** The footer (mockup § Footer). Row A: the brand, Shop, Help, About, Talk to us. Row B: the trust strip. Row C: policies
 *  and "We accept". Row D (the legal line, `legal`) and the Contact & grievance link (`contact`) come from app/layout.tsx,
 *  which npm run check reads. No grievance officer here: he is on /contact. */
export function Footer({ shop: s, content, menu, logo, contact, legal }: { shop: Shop; content: Content | null; menu: MenuLink[]; logo: ReactNode; contact: ReactNode; legal: ReactNode }) {
  const wa = whatsappHref(s.social.whatsapp), ig = instagramHref(s.social.instagram)
  const mail = mailHref(s.legal.customerCare.email), tel = telHref(s.legal.customerCare.phone)
  const ret = returnsHref(s)
  const shopLinks: L[] = menu.slice(0, 8).map((m) => ({ label: m.label, href: storeHref(m.link, s) }))
  const help: L[] = [
    { label: 'Return or exchange', href: ret },
    { label: 'Shipping', href: policyHref(s, 'shipping') },
    { label: 'Returns and exchanges', href: ret },
    { label: 'Questions', href: content?.pages.some((p) => p.kind === 'faq') ? '/faq' : null },
  ]
  const about: L[] = (content?.pages ?? []).filter((p) => p.handle !== 'home' && p.kind !== 'faq').slice(0, 6).map((p) => ({ label: p.title, href: `/pages/${p.handle}` }))
  for (const m of content?.menus.footer ?? []) if (!m.children?.length) about.push({ label: m.label, href: storeHref(m.link, s) })
  const trust: [IconName, string][] = []
  if (s.payOnDelivery.on) trust.push(['cash', 'Pay on delivery'])
  const r = returnsLine(s); if (r) trust.push(['return', r])
  const f = freeAbove(s); if (f) trust.push(['truck', f])
  trust.push(['lock', 'Secure checkout'])
  const methods = (s.payments?.methods ?? []).filter((m) => PAY[m])
  const list = (ls: L[]) => ls.filter((l) => l.href).map((l, i) => <li key={i}>{l.href!.startsWith('/') ? <a href={l.href!}>{l.label}</a> : <a href={l.href!}>{l.label}</a>}</li>)
  return (
    <footer className="ft">
      <div className="fa">
        <div className="brand">
          <span className="logo">{logo}</span>
          {s.tagline ? <p>{s.tagline}</p> : null}
          {ig || wa ? (
            <div className="soc">
              {ig ? <IconLink bordered href={ig} icon="insta" label={`${s.name} on Instagram`} /> : null}
              {wa ? <IconLink bordered href={wa} icon="whatsapp" label={`${s.name} on WhatsApp`} /> : null}
            </div>
          ) : null}
        </div>
        {shopLinks.some((l) => l.href) ? <nav className="c-shop" aria-label="Shop"><h4>Shop</h4><ul>{list(shopLinks)}</ul></nav> : null}
        <nav className="c-help" aria-label="Help"><h4>Help</h4><ul>{list(help)}<li>{contact}</li></ul></nav>
        {about.some((l) => l.href) ? <nav className="c-about" aria-label="About"><h4>About</h4><ul>{list(about)}</ul></nav> : null}
        {wa || tel || mail ? (
          <div className="ct">
            <h4>Talk to us</h4>
            {wa ? <ButtonLink small href={wa}><Icon name="whatsapp" size={20} />WhatsApp us</ButtonLink> : null}
            {tel ? <a className="r" href={tel}><Icon name="phone" /><span className="po">Call us</span><span className="do">{s.legal.customerCare.phone}</span></a> : null}
            {mail ? <a className="r" href={mail}><Icon name="mail" /><span className="po">Email us</span><span className="do">{s.legal.customerCare.email}</span></a> : null}
            {s.legal.customerCare.hours ? <span className="hrs"><Icon name="clock" />{s.legal.customerCare.hours}</span> : null}
          </div>
        ) : null}
      </div>
      <div className="fb">{trust.map(([icon, words]) => <div key={icon}><Icon name={icon} />{words}</div>)}</div>
      <div className="fc2">
        {s.policies.length ? <nav className="pol" aria-label="Policies">{s.policies.map((p) => <a key={p.kind} href={p.url}>{p.title}</a>)}</nav> : null}
        {methods.length ? <div className="pay"><em>We accept</em>{methods.map((m) => <span key={m}>{PAY[m]}</span>)}</div> : null}
      </div>
      {legal}
    </footer>
  )
}
