'use client'

import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useDrawer } from '@/lib/bag'
import type { BagWords } from './bag-view'

const Drawer = lazy(() => import('./bag-drawer'))
const View = lazy(() => import('./bag-view'))

/** In the layout: costs nothing until the bag is first opened (nothing renders, so the server sends nothing), then the
 *  drawer's code loads once. React.lazy rather than next/dynamic: it adds no runtime to every page. `quoteBase` is the
 *  API's quote address with the live key, read from the root's `data-quote` (absent under a test or build key: the bag asks
 *  /bag/quote); never a prop, so the key stands once in the page (the site gate allows it there only). On /bag it also
 *  draws the same view into the page's `#bagp`, so that page has no client code of its own (its first load stays in
 *  budget). The bag is reached by a full page load (the header's bag is a plain link), so the slot is read once. */
export function BagDrawerLoader({ words }: { words: BagWords }) {
  const seen = useRef(false)
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  const [quoteBase, setQuoteBase] = useState<string | null>(null)
  useEffect(() => {
    setSlot(document.getElementById('bagp'))
    setQuoteBase(document.getElementById('bag')?.dataset.quote ?? null)
  }, [])
  if (useDrawer()) seen.current = true
  return (
    <>
      {seen.current ? <Suspense fallback={null}><Drawer words={words} quoteBase={quoteBase} /></Suspense> : null}
      {slot ? createPortal(<Suspense fallback={null}><View words={words} quoteBase={quoteBase} /></Suspense>, slot) : null}
    </>
  )
}
