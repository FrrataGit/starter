'use client'

import { useState, type ReactNode } from 'react'
import { bag, type Caps, type Photo } from '@/lib/bag'
import { add } from '@/lib/bag-ops'
import { Icon } from './icons'
import { Button } from './ui/button'
import { ChipChoice } from './ui/chip'

type Size = { id: string; label: string; price: number; priorPrice: number | null; canBuy: boolean; note: string | null; low: boolean }

/** Sizes as 48 px chips (Indian shoppers pick by tapping), the stock words for the picked size, the model line, then Add
 *  to bag with the trust line, and the phone's bar (mockup § Product). Add with no size picked rings the sizes and says
 *  "Select a size". A sold-out size can't be picked. Client code: this, the bag, the count and Copy code are all the
 *  script a page runs. */
export function AddToBag({ title, handle, colour, image, caps, sizes, guide, model, price, trust }: { title: string; handle: string; colour: string | null; image: Photo | null; caps: Caps; sizes: Size[]; guide: ReactNode; model: string | null; price: ReactNode; trust: ReactNode }) {
  const one = sizes.length === 1 && sizes[0]!.canBuy
  const [pick, setPick] = useState<string | null>(one ? sizes[0]!.id : null)
  const [need, setNeed] = useState(false)
  const [full, setFull] = useState(false)
  const chosen = sizes.find((s) => s.id === pick)
  const soldOut = sizes.every((s) => !s.canBuy)
  const go = () => {
    if (!chosen) { setNeed(true); return }
    const r = add({ variantId: chosen.id, handle, title, size: [sizes.length > 1 ? `Size ${chosen.label}` : null, colour].filter(Boolean).join(' · '), price: chosen.price, priorPrice: chosen.priorPrice, image }, caps)
    setFull(r === 'full')
    if (r === 'ok') bag.open(true)
  }
  const words = soldOut ? 'Sold out' : 'Add to bag'
  return (
    <>
      {sizes.length > 1 ? (
        <div>
          <div className="opt-l"><span id="size-l" style={{ fontWeight: 600, color: 'var(--ink)' }}>Size{chosen ? <span> {chosen.label}</span> : null}</span>{guide}</div>
          <div role="radiogroup" aria-labelledby="size-l" aria-describedby={need && !chosen ? 'size-need' : undefined} className="fopts">
            {sizes.map((s) => (
              <ChipChoice key={s.id} large name="size" value={s.id} label={s.label} checked={pick === s.id} soldOut={!s.canBuy} low={s.low}
                need={need && !pick && s.canBuy} onPick={() => { setPick(s.id); setNeed(false); setFull(false) }} />
            ))}
          </div>
          {chosen?.note ? <p className="low">{chosen.low ? <i aria-hidden="true" /> : null}{chosen.note}</p> : null}
          {need && !chosen ? <p className="needmsg" id="size-need" role="alert"><Icon name="alert" size={20} />Select a size</p> : null}
          {model ? <p className="model">{model}</p> : null}
        </div>
      ) : null}
      <div className="addb">
        <Button block disabled={soldOut} onClick={go}>{words}</Button>
        {full ? <p role="alert" className="needmsg"><Icon name="alert" size={20} />Your bag holds up to {caps.maxLines} products. Remove one to add this.</p> : null}
        {trust}
      </div>
      {/* The phone's second Add, with the price, shown only while the one above is out of view (app/motion.css), so it
          never covers the sizes. A copy for the thumb: hidden from assistive technology and from Tab. */}
      <div className="stick" aria-hidden="true">
        <p className="pr">{price}</p>
        <Button tabIndex={-1} disabled={soldOut} onClick={go}>{words}</Button>
      </div>
    </>
  )
}
