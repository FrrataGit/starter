import type { Collection } from '@/lib/frrata'
import { Icon } from './icons'
import { Photo } from './photo'

/** Collection tiles (mockup § Home "Shop by category"): a rail with a peek on a phone, 5 across on a desktop. The
 *  collection's own picture (none: the panel) and its title. `grid`: every collection, as a grid (/collections). */
export function CollectionTiles({ items, grid = false }: { items: Collection[]; grid?: boolean }) {
  return (
    <div className={grid ? 'pgrid' : 'rail tiles'}>
      {items.map((c) => (
        <a key={c.handle} href={`/collections/${c.handle}`} className="tile">
          <span className="im">{c.image ? <Photo image={c.image} sizes="(max-width: 1023px) 40vw, 20vw" /> : null}</span>
          <span>{c.title}<Icon name="chev-r" size={20} /></span>
        </a>
      ))}
    </div>
  )
}
