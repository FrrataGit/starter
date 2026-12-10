'use client'

import { useEffect, useState } from 'react'
import { cartLink } from '@/lib/cart-link'
import { useBag, type Caps } from '@/lib/bag'
import { pin as pinStore, usePin } from '@/lib/pin'
import { remove, setQty } from '@/lib/bag-ops'
import { rupees } from '@/lib/money'
import { readQuote, type QuoteAnswer } from '@/lib/quote'
import { CopyCode } from './copy-code'
import { Icon } from './icons'
import { Button } from './ui/button'
import { ChipLink } from './ui/chip'
import { IconButton } from './ui/icon-button'

export type BagWords = { checkoutOrigin: string; caps: Caps; delivery: string; cod: string | null; secure: string; popular: { label: string; href: string }[] }

/** The bag (mockup § Bag): the free-delivery bar, the lines, the codes that suit it, the totals and Check out. Every sum
 *  is the store's own quote (lib/quote.ts): the site adds nothing up. Until a quote answers (or when it can't), the bag
 *  shows unit prices, the delivery and pay-on-delivery words, and Check out. The drawer and /bag share it. */
export function BagView({ words, quoteBase, onContinue }: { words: BagWords; quoteBase: string | null; onContinue?: () => void }) {
  const lines = useBag()
  const pin = usePin()
  const [quote, setQuote] = useState<QuoteAnswer | null>(null)
  const { caps } = words
  const key = lines.map((l) => `${l.variantId}:${l.qty}`).join(',')
  useEffect(() => {
    // One quote for a burst of taps on + and − (300 ms after the last), never one a tap.
    const c = new AbortController()
    const t = setTimeout(() => readQuote(quoteBase, lines, pin, c.signal).then((q) => { if (!c.signal.aborted) setQuote(q) }), quote ? 300 : 0)
    return () => { clearTimeout(t); c.abort() }
  }, [key, pin, quoteBase]) // eslint-disable-line react-hooks/exhaustive-deps -- the lines are in `key`
  const keep = (cls: string, label: string) => <a className={cls} href="/" onClick={onContinue ? (e) => { e.preventDefault(); onContinue() } : undefined}>{label}</a>
  if (!lines.length) {
    return (
      <div className="empty">
        <Icon name="bag" size={40} />
        <h2>Your bag is empty</h2>
        {keep('btn', 'Start shopping')}
        {words.popular.length ? <><p className="lbl">Popular</p><div className="chs">{words.popular.map((p) => <ChipLink key={p.href} href={p.href}>{p.label}</ChipLink>)}</div></> : null}
      </div>
    )
  }
  const checkout = () => {
    let utm: Record<string, string> = {}
    try { utm = Object.fromEntries([...new URLSearchParams(sessionStorage.getItem('landing') ?? '')].filter(([k]) => k.startsWith('utm_'))) } catch { /* private window */ }
    location.assign(cartLink(words.checkoutOrigin, lines, utm))
  }
  const q = quote && !quote.empty ? quote : null
  const byId = new Map(q?.lines.map((l) => [l.variantId, l]) ?? [])
  // Free delivery from the quote alone: the delivery it answers is 0, or what is left to reach it. No fill: the quote
  // doesn't answer the zone's own line, and the site works out nothing (rule 2).
  const free = q?.delivery === 0
  const remaining = free ? null : q?.freeDeliveryRemaining ?? null
  const codes = (q?.listed ?? []).filter((o) => o.code)
  return (
    <>
      <div className="shb lines">
        {free || (remaining !== null && remaining > 0) ? (
          <div className={free ? 'prog done' : 'prog'} role="status">
            <span>{free ? 'You get free delivery' : <><b>{rupees(remaining!)}</b> more for free delivery</>}</span>
          </div>
        ) : null}
        {lines.map((l) => {
          const ql = byId.get(l.variantId)
          const gone = ql?.problem === 'gone' || ql?.problem === 'sold_out'
          const why = ql?.problem === 'sold_out' ? 'Sold out' : 'No longer available'
          return (
            <div className="ln" key={l.variantId}>
              <span className="im">{l.image ? <img src={l.image.url} width={l.image.width} height={l.image.height} alt="" loading="lazy" /> : null}</span>
              <div className="b">
                <span className="t">{l.handle ? <a href={`/products/${l.handle}`}>{l.title}</a> : l.title}
                  <IconButton icon="trash" size={20} label={`Remove ${l.title}`} onClick={() => remove(l.variantId)} /></span>
                {l.size ? <span className="m">{l.size}</span> : null}
                {gone ? <span className="gone">{why}</span> : (
                  <span className="pp"><b>{rupees(ql?.unitPrice ?? l.price)}</b>{(ql ? ql.priorPrice : l.priorPrice) ? <s>{rupees((ql ? ql.priorPrice : l.priorPrice)!)}</s> : null}</span>
                )}
                <div className="ac">
                  <div className="qty" role="group" aria-label={`Quantity of ${l.title}`}>
                    <IconButton icon="minus" size={20} label={`One fewer ${l.title}`} disabled={l.qty <= 1} onClick={() => setQty(l.variantId, l.qty - 1, caps)} />
                    <span aria-live="polite">{l.qty}</span>
                    <IconButton icon="plus" size={20} label={`One more ${l.title}`} disabled={l.qty >= caps.maxQty} onClick={() => setQty(l.variantId, l.qty + 1, caps)} />
                  </div>
                </div>
              </div>
            </div>
          )
        })}
        {codes.length ? (
          <>
            <button type="button" className="boff" popoverTarget="bag-offers"><Icon name="tag" size={20} /><span>{codes.length === 1 ? '1 code for your bag' : `${codes.length} codes for your bag`}<small>Type one at checkout</small></span><Icon name="chev-r" /></button>
            <div id="bag-offers" popover="auto" className="sheet bot" role="dialog" aria-labelledby="bag-offers-t">
              <div className="shh rule"><h2 id="bag-offers-t">Offers</h2><IconButton icon="close" label="Close offers" popoverTarget="bag-offers" popoverTargetAction="hide" /></div>
              <div className="shb"><p className="ofn">Type a code at checkout. One code an order.</p>
                {codes.map((o) => <div className="ofr" key={o.code}><b>{o.title}</b><span className="c2">{o.need}</span><div className="cdrow"><span className="code">{o.code}</span><CopyCode code={o.code!} /></div></div>)}
              </div>
            </div>
          </>
        ) : null}
        <div className="tot" aria-live="polite">
          {q ? <div className="sub"><span>Subtotal</span><span>{rupees(q.subtotal)}</span></div> : null}
          {q && q.savings > 0 ? <div className="sav"><span>You saved</span><span>{rupees(q.savings)}</span></div> : null}
          <div>
            <span>{pin ? <>Delivery to {pin} · <button type="button" className="chg" onClick={() => pinStore.set(null)}>Change</button></> : 'Delivery'}</span>
            <span>{q ? (q.delivery === 0 ? 'Free' : rupees(q.delivery)) : words.delivery}</span>
          </div>
          {q?.payOnDelivery ? (
            <>
              <div className="pod"><span>Total with pay on delivery</span><span>{rupees(q.payOnDelivery.total)}</span></div>
              {q.payOnDelivery.charge > 0 ? <p className="c2">Includes the {rupees(q.payOnDelivery.charge)} pay-on-delivery charge</p> : null}
            </>
          ) : !q && words.cod ? <div><span>Pay on delivery</span><span>{words.cod}</span></div> : null}
        </div>
      </div>
      <div className="bfoot">
        <Button block onClick={checkout}>Check out</Button>
        <p className="sec2"><Icon name="lock" size={16} />{words.secure}</p>
        <div className="row">{keep('lk', 'Continue shopping')}<a className="lk n" href="/contact"><Icon name="help" size={20} />Need help?</a></div>
      </div>
    </>
  )
}

export default BagView
