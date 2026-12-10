import type { Shop } from '@/lib/frrata'
import { shortDate } from '@/lib/format'
import { Icon } from './icons'

/** The store is not taking orders (paused, or not open yet): one band above the header says so, and the product page shows
 *  when orders open instead of Add (mockup § Paused). The API says to show the store as closed unless its status is "open". */
export const canOrder = (s: Shop | null) => s?.status === 'open'
/** "12 Dec", the day a pause ends, or null when it has no end. */
export const reopens = (s: Shop) => (s.pause?.to ? shortDate(s.pause.to) : null)

export function StatusBand({ shop }: { shop: Shop | null }) {
  if (!shop || canOrder(shop)) return null
  const back = reopens(shop)
  return (
    <div className="pband" role="status">
      <Icon name="pause" size={20} />
      {shop.status === 'opening_soon' ? <span>Opening soon. You can look around now.</span>
        : <span>We’re taking a short break — back {back ? <>on <b>{back}</b></> : 'soon'}. You can still look around.</span>}
    </div>
  )
}
