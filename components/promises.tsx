import type { Shop } from '@/lib/frrata'
import { deliveryLine, freeAbove, returnsLine } from '@/lib/words'
import { Icon, type IconName } from './icons'

/** The store's promises as it sets them (mockup § Home): pay on delivery, returns, free delivery (else the delivery days).
 *  A promise it doesn't make isn't drawn. */
export function Promises({ shop }: { shop: Shop }) {
  const items: [IconName, string][] = []
  if (shop.payOnDelivery.on) items.push(['cash', 'Pay on delivery'])
  const r = returnsLine(shop)
  if (r) items.push(['return', r])
  const d = freeAbove(shop) ?? deliveryLine(shop)
  if (d) items.push(['truck', d])
  if (!items.length) return null
  return <div className="proms">{items.map(([icon, words]) => <div className="prom" key={icon}><Icon name={icon} /><span>{words}</span></div>)}</div>
}
