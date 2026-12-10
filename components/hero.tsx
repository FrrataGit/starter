import type { Block, Shop } from '@/lib/frrata'
import { storeHref } from '@/lib/links'
import { Blocks } from './blocks'
import { Photo } from './photo'
import { ButtonLink } from './ui/button'

const OVER = new Set(['heading', 'text', 'button'])
type Lead = { image: NonNullable<Block['image']>; heading: string | null; text: string | null; button: { label: string; href: string } | null }

/** A picture and the heading, words and button right after it, from the store's `home` page. */
function lead(blocks: Block[], at: number, shop: Shop | null): { lead: Lead; next: number } | null {
  const b = blocks[at]
  if (b?.kind !== 'image' || !b.image) return null
  const l: Lead = { image: b.image, heading: null, text: null, button: null }
  let i = at + 1
  for (; i < blocks.length && i <= at + 3 && OVER.has(blocks[i]!.kind); i++) {
    const x = blocks[i]!
    if (x.kind === 'heading' && !l.heading) l.heading = x.text ?? null
    else if (x.kind === 'text' && !l.text) l.text = x.paragraphs?.flat().map((r) => r.text).join(' ') ?? null
    else if (x.kind === 'button' && !l.button) { const href = storeHref(x.link, shop); if (href) l.button = { label: x.label ?? '', href } }
  }
  return { lead: l, next: i }
}

/** The store's `home` page (mockup § Home). When it opens with a picture, that picture and the words after it are the hero
 *  (words over the photo on a phone; 5 columns of words beside 7 of photo on a desktop). Its second picture with words is
 *  the editorial banner (`edit`). The hero's heading is the page's h1 (the store's name, unseen, when it has none). */
export function homeParts(blocks: Block[], shop: Shop | null) {
  const hero = lead(blocks, 0, shop)
  const rest = hero ? blocks.slice(hero.next) : blocks
  const at = rest.findIndex((b) => b.kind === 'image' && b.image)
  const ed = at >= 0 ? lead(rest, at, shop) : null
  const after = ed ? [...rest.slice(0, at), ...rest.slice(ed.next)] : rest
  return { hero: hero?.lead ?? null, edit: ed?.lead ?? null, rest: after }
}

export function Hero({ l, shop }: { l: Lead; shop: Shop | null }) {
  return (
    <div className="hero">
      <div className="wrap g12">
        <div className="lft">
          {l.heading ? <h1>{l.heading}</h1> : <h1 className="sr-only">{shop?.name}</h1>}
          {l.text ? <p>{l.text}</p> : null}
          {l.button ? <ButtonLink href={l.button.href}>{l.button.label}</ButtonLink> : null}
        </div>
        <div className="rgt"><span className="im"><Photo image={l.image} sizes="(max-width: 1023px) 100vw, 58vw" priority /></span></div>
      </div>
    </div>
  )
}

export function Editorial({ l }: { l: Lead }) {
  return (
    <section className="sec edit rv">
      <div className="g12">
        <span className="im w"><Photo image={l.image} sizes="(max-width: 1023px) 100vw, 58vw" /></span>
        <div className="tx">
          {l.heading ? <h2>{l.heading}</h2> : null}
          {l.text ? <p>{l.text}</p> : null}
          {l.button ? <ButtonLink kind="ghost" small href={l.button.href}>{l.button.label}</ButtonLink> : null}
        </div>
      </div>
    </section>
  )
}

export function RestBlocks({ blocks, shop }: { blocks: Block[]; shop: Shop | null }) {
  return blocks.length ? <div className="wrap prose"><Blocks blocks={blocks} shop={shop} /></div> : null
}
