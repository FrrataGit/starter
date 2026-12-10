'use client'

import { useEffect, useRef } from 'react'
import { bag, useBag, useDrawer } from '@/lib/bag'
import { BagView, type BagWords } from './bag-view'
import { Icon } from './icons'
import { IconButton } from './ui/icon-button'

/** The bag drawer (mockup § Bag): a modal <dialog> from the right (focus held inside, Escape closes it, focus goes back).
 *  Loaded only when the shopper first adds something or taps the bag (components/bag-drawer-loader.tsx). */
export default function BagDrawer({ words, quoteBase }: { words: BagWords; quoteBase: string | null }) {
  const ref = useRef<HTMLDialogElement>(null)
  const ui = useDrawer() // 0 closed, 1 open, 2 open after an add
  const n = useBag().length
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (ui && !d.open) d.showModal()
    if (!ui && d.open) d.close()
  }, [ui])
  return (
    <dialog ref={ref} className="sheet side bagd" aria-labelledby="bag-t" onClose={() => bag.close()} onClick={(e) => { if (e.target === ref.current) bag.close() }}>
      <div className="shh rule">
        <h2 id="bag-t">Your bag{n ? ` (${n})` : ''}</h2>
        <IconButton icon="close" label="Close bag" onClick={() => bag.close()} />
      </div>
      <div role="status">{ui === 2 ? <p className="added"><span><Icon name="check" size={20} />Added to bag</span></p> : null}</div>
      {ui ? <BagView words={words} quoteBase={quoteBase} onContinue={() => bag.close()} /> : null}
    </dialog>
  )
}
