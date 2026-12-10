import { api, chrome, collections, previewOr, type Card, type Listing, type StorePage } from '@/lib/frrata'
import { instagramHref } from '@/lib/links'
import { ProductCard } from '@/components/card'
import { CollectionTiles } from '@/components/tiles'
import { Editorial, Hero, homeParts, RestBlocks } from '@/components/hero'
import { Promises } from '@/components/promises'
import { Icon } from '@/components/icons'
import { ButtonLink } from '@/components/ui/button'

/** Home (mockup § Home), in the drawn order: the hero, the promises, Shop by category, New in, Bestsellers, the editorial
 *  banner, Instagram. A section with nothing to show isn't drawn. Reads: the layout's, then home, collections, New in and
 *  Bestsellers, in one round (a card's colour dots carry their own hex). */
export default async function Home() {
  const { shop: s, content } = await chrome()
  const hasHome = !!content?.pages.some((p) => p.handle === 'home')
  const [home, cols, fresh, best] = await Promise.all([
    hasHome ? previewOr<StorePage>('pages/home') : null,
    collections(),
    api<Listing>('filter/page/1?sort=new'),
    api<Listing>('filter/page/1?sort=best').catch(() => null),
  ])
  const parts = home ? homeParts(home.blocks, s) : { hero: null, edit: null, rest: [] }
  const tiles = (cols?.collections ?? []).slice(0, 10)
  const news = (fresh?.products ?? []).slice(0, 8)
  // Bestsellers only when the store has marked ones (an answer without `marks` is an older store: no section).
  const sellers = (best?.products ?? []).some((p) => p.marks?.includes('bestseller')) ? best!.products.slice(0, 8) : []
  const ig = instagramHref(s?.social.instagram)
  const rail = (title: string, items: Card[], href: string) => (
    <section className="sec wrap rv">
      <div className="sec-h"><h2>{title}</h2><a className="lk" href={href}>View all</a></div>
      <div className="rail">{items.map((p) => <ProductCard key={p.id} p={p} sizes="(max-width: 1023px) 45vw, 25vw" />)}</div>
    </section>
  )
  return (
    <>
      {parts.hero ? <Hero l={parts.hero} shop={s} /> : <h1 className="sr-only">{s?.name}</h1>}
      {s ? <Promises shop={s} /> : null}
      {tiles.length ? (
        <section className="sec wrap">
          <div className="sec-h"><h2>Shop by category</h2></div>
          <CollectionTiles items={tiles} />
        </section>
      ) : null}
      {news.length ? rail('New in', news, '/products?sort=new') : null}
      {sellers.length ? rail('Bestsellers', sellers, '/products?sort=best') : null}
      {parts.edit ? <Editorial l={parts.edit} /> : null}
      <RestBlocks blocks={parts.rest} shop={s} />
      {ig ? (
        <section className="insta rv">
          <Icon name="insta" size={32} />
          <h2>@{s?.social.instagram}</h2>
          <ButtonLink href={ig}><Icon name="insta" size={20} />Follow on Instagram</ButtonLink>
        </section>
      ) : null}
      {s?.jsonLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: s.jsonLd }} /> : null}
    </>
  )
}
