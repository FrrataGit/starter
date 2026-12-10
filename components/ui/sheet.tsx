import type { FormHTMLAttributes, ReactNode } from 'react'
import { Icon } from '../icons'

// The sheet (mockup § Sheets): one native popover with a 56 px head, a 44 px close, a scrolling body and an optional fixed
// foot, placed at the bottom (a phone; a centred panel on a desktop), the side, the left, or as a desktop popover under
// its button (`dpop`). Escape and a tap outside close it, and focus goes back to the button that opened it: no script.
type Place = 'bot' | 'side' | 'left'
type Props = { id: string; title: ReactNode; close: string; place: Place; dpop?: boolean; rule?: boolean; foot?: ReactNode; children: ReactNode; className?: string }
export function Sheet({ id, title, close, place, dpop, rule = true, foot, children, className, form }: Props & { form?: FormHTMLAttributes<HTMLFormElement> }) {
  const cls = ['sheet', place, dpop ? 'dpop' : '', className ?? ''].filter(Boolean).join(' ')
  const inner = (
    <>
      <div className={rule ? 'shh rule' : 'shh'}>
        <h2 id={`${id}-t`}>{title}</h2>
        <button type="button" className="ib" popoverTarget={id} popoverTargetAction="hide" aria-label={close}><Icon name="close" /></button>
      </div>
      <div className="shb">{children}</div>
      {foot ? <div className="shf">{foot}</div> : null}
    </>
  )
  return form
    ? <form id={id} popover="auto" className={cls} aria-labelledby={`${id}-t`} {...form}>{inner}</form>
    : <div id={id} popover="auto" className={cls} role="dialog" aria-labelledby={`${id}-t`}>{inner}</div>
}
