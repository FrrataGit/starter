import type { Shop } from '@/lib/frrata'
import { rupees } from '@/lib/money'
import { dayName } from '@/lib/format'
import type { PinAnswer } from '@/lib/pin-check'
import { codDetail, deliveryLine, freeAbove, metroLine, returnsLine } from '@/lib/words'
import { Icon } from './icons'
import { PIN } from '@/lib/pin-code'
import { whatsappHref } from '@/lib/links'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/field'

/** The delivery box (mockup § Product, R3): the PIN form (a GET form to this page, `#delivery`), then the general days,
 *  pay on delivery and returns; or one of the three answers for a checked PIN. Words from the API's own figures. */
export function DeliveryBox({ shop: s, pin, here, colour }: { shop: Shop; pin: PinAnswer; here: string; colour: string | null }) {
  const ret = returnsLine(s)
  const wa = whatsappHref(s.social.whatsapp)
  const retRow = ret ? <div><Icon name="return" size={20} /><span><b>{ret}</b></span></div> : null
  const form = (bad: string | null) => (
    <form method="get" action={`${here}#delivery`}>
      <div><Icon name="pin" size={20} /><span style={{ flex: 1 }}><b>Delivery to your PIN code</b>
        <span className="pin">
          {colour ? <input type="hidden" name="colour" value={colour} /> : null}
          <Field as="span" name="pin" id="pin" inputMode="numeric" pattern={PIN.source.slice(1, -1)} maxLength={6} autoComplete="postal-code" placeholder="PIN code" aria-label="PIN code" defaultValue={bad ?? undefined}
            error={bad !== null ? 'Enter a 6-digit PIN code.' : null} />
          <Button kind="ghost" small type="submit">Check PIN code</Button>
        </span>
      </span></div>
    </form>
  )
  if (pin.kind === 'answer') {
    const d = pin.d
    const change = <a className="lk" href={`${here}${colour ? `?colour=${encodeURIComponent(colour)}` : ''}#delivery`}>Change</a>
    if (!d.deliverable) {
      return (
        <div className="dbox" id="delivery">
          <div className="nor"><Icon name="alert" size={20} /><span style={{ flex: 1 }}><b>We don’t deliver to {pin.pin} yet</b><span>{wa ? <>Try another PIN code, or <a href={wa}>ask us on WhatsApp</a>.</> : 'Try another PIN code.'}</span></span></div>
          {form(null)}
          {retRow}
        </div>
      )
    }
    const free = d.freeAbove !== null && d.freeAbove > 0 ? `Free delivery above ${rupees(d.freeAbove)}` : d.charge === 0 ? 'Free delivery' : null
    const pod = d.payOnDelivery
    return (
      <div className="dbox" id="delivery">
        <div><Icon name="pin" size={20} /><span style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--s2)' }}><b>Delivery to {pin.pin}{d.place ? `, ${d.place.city}` : ''}</b>{change}</span></div>
        <div className="okr"><Icon name="truck" size={20} /><span><b>{d.arrivesBy ? `Delivery by ${dayName(d.arrivesBy)}` : deliveryLine(s) ?? 'We deliver here'}</b>{free ? <span>{free}</span> : null}</span></div>
        {pod.on ? <div className="okr"><Icon name="cash" size={20} /><span><b>Pay on delivery available</b><span>{[pod.charge > 0 ? `${rupees(pod.charge)} extra` : null, pod.max ? `orders up to ${rupees(pod.max)}` : null].filter(Boolean).join(' · ')}</span></span></div> 
          : <div className="nor"><Icon name="cash" size={20} /><span><b>Pay on delivery isn’t available here</b></span></div>}
        {retRow}
      </div>
    )
  }
  const d = deliveryLine(s)
  const sub = [metroLine(s), freeAbove(s)?.replace('Free delivery above', 'Free above')].filter(Boolean).join(' · ')
  return (
    <div className="dbox" id="delivery">
      {form(pin.kind === 'bad' ? pin.pin : null)}
      {d ? <div><Icon name="truck" size={20} /><span><b>{d}</b>{sub ? <span>{sub}</span> : null}</span></div> : null}
      {s.payOnDelivery.on ? <div><Icon name="cash" size={20} /><span><b>Pay on delivery</b>{codDetail(s) ? <span>{codDetail(s)}</span> : null}</span></div> : null}
      {retRow}
    </div>
  )
}
