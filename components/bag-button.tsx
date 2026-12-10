'use client'

import { bag, useBag } from '@/lib/bag'
import type { ReactNode } from 'react'
import { useLanding } from './landing'
import { useNavKeys } from './nav-keys'

/** The header's bag: opens the drawer, and is a plain link to /bag with no script. The count (18 px, a white ring) is the
 *  lines in this browser's bag; it bumps when it changes (app/motion.css: a new element each count). The icon comes drawn
 *  from the layout (a server component), so <Icon> is not in every page's script. */
export function BagButton({ icon }: { icon: ReactNode }) {
  useLanding()
  useNavKeys()
  const n = useBag().length
  return (
    <a href="/bag" className="ib" aria-label={n ? `Bag, ${n} ${n === 1 ? 'item' : 'items'}` : 'Bag'} onClick={(e) => { e.preventDefault(); bag.open() }}>
      {icon}{n ? <span key={n} className="cnt pop">{n}</span> : null}
    </a>
  )
}
