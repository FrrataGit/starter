import type { ListedOffer } from '@/lib/frrata'
import { shortDate } from '@/lib/format'
import { CopyCode } from './copy-code'
import { Sheet } from './ui/sheet'
import { Tag } from './ui/tag'

/** The Offers sheet (mockup § Product): every offer the store lists now, its words and conditions, and its code with Copy
 *  code, or "No code needed". Codes are typed at checkout; an offer may be used up before it ends (checkout decides). */
export function OffersSheet({ offers }: { offers: ListedOffer[] }) {
  if (!offers.length) return null
  return (
    <Sheet id="offers" title="Offers" close="Close offers" place="bot">
      <p className="ofn">Type a code at checkout. One code an order.</p>
      {offers.map((o, i) => (
        <div className="ofr" key={i}>
          <b>{o.title}</b>
          <span className="c2">{[o.need, o.endsAt ? `Ends ${shortDate(o.endsAt)}.` : null].filter(Boolean).join(' ')}</span>
          {o.code ? <div className="cdrow"><span className="code">{o.code}</span><CopyCode code={o.code} /></div> : <Tag tone="ok" plain>No code needed</Tag>}
        </div>
      ))}
    </Sheet>
  )
}
