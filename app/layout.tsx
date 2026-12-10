import './globals.css'
import { browserKey, chrome, QUOTE_BASE } from '@/lib/frrata'
import { storeHref } from '@/lib/links'
import { BrandStyle } from '@/components/frrata/brand-style'
import { Logo } from '@/components/frrata/logo'
import { Icon, IconSprite } from '@/components/icons'
import { Announce } from '@/components/announce'
import { StatusBand } from '@/components/status-band'
import { MenuButton, PhoneMenu } from '@/components/menu'
import { DesktopNav } from '@/components/mega'
import { Footer } from '@/components/footer'
import { BagButton } from '@/components/bag-button'
import { BagDrawerLoader } from '@/components/bag-drawer-loader'
import { bagWords } from '@/lib/words'
import { IconLink } from '@/components/ui/icon-button'

// Every page reads the store when asked (the reads themselves are cached 60 s, lib/frrata.ts), so a build needs no key
// and a preview deploy without one still builds.
export const dynamic = 'force-dynamic'

// Only the production deployment is indexed (app/robots.ts says the same in robots.txt).
export async function generateMetadata() {
  const { shop: s } = await chrome()
  return {
    title: { default: s?.seo.title || s?.name || 'Store', template: `%s | ${s?.name ?? 'Store'}` }, description: s?.seo.description || s?.tagline,
    ...(process.env.VERCEL_ENV === 'production' ? {} : { robots: { index: false, follow: false } }),
  }
}

/** Every page (mockup § Header, § Footer): the bar, the header, the phone menu, the footer with the legal line (legal name,
 *  GSTIN, registered address) and Contact & grievance, which India's E-Commerce Rules ask for; the officer is on /contact. */
export default async function Layout({ children }: { children: React.ReactNode }) {
  const { shop: s, content, offers, menu } = await chrome()
  const name = s?.name ?? 'Store'
  const year = new Date().getFullYear()
  const live = browserKey() // a live key only (public by design), for the bag's quote from the browser; null under a test key
  const popular = menu.slice(0, 6).flatMap((m) => { const href = storeHref(m.link, s); return href ? [{ label: m.label, href }] : [] })
  return (
    <html lang="en-IN">
      <head>
        <BrandStyle brand={s?.brand} />
        {/* The page-change opt-in sits in the HTML, so the next page has it when it first paints (B·17). In a stylesheet
            chunk the arriving page can paint before the rule applies, and no transition plays. */}
        <style>{'@media (prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}'}</style>
      </head>
      <body>
        <IconSprite />
        <a className="skip" href="#main">Skip to content</a>
        <StatusBand shop={s} />
        <Announce content={content} offers={offers} shop={s} />
        <header className="hd">
          <div className="l po">
            <MenuButton />
            <IconLink href="/search" icon="search" label="Search" />
          </div>
          <a href="/" className="logo"><Logo brand={s?.brand} name={name} fallback={s?.logo ?? null} /></a>
          <DesktopNav items={menu} shop={s} />
          <form className="sfd do" action="/search" method="get" role="search">
            <Icon name="search" size={20} /><input type="search" name="q" placeholder="Search the store" aria-label="Search the store" minLength={2} maxLength={60} required enterKeyHint="search" />
          </form>
          <div className="r"><BagButton icon={<Icon name="bag" />} /></div>
        </header>
        <PhoneMenu items={menu} shop={s} logo={<Logo brand={s?.brand} name={name} fallback={s?.logo ?? null} />} />
        <main id="main">{children}</main>
        {s ? (
          <Footer shop={s} content={content} menu={menu} logo={<Logo brand={s?.brand} name={name} fallback={s?.logo ?? null} />}
            contact={<a href="/contact">Contact &amp; grievance</a>}
            legal={<div className="fd"><span>© {year} {s.legal.legalName}</span>{s.legal.gstin ? <span>GSTIN {s.legal.gstin}</span> : <span />}<span>{s.legal.address}</span></div>} />
        ) : null}
        {s ? <div id="bag" data-quote={live ? QUOTE_BASE + live : undefined}><BagDrawerLoader words={bagWords(s, popular)} /></div> : null}
      </body>
    </html>
  )
}
