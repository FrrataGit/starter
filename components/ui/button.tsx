import type { ButtonHTMLAttributes, ReactNode } from 'react'

// Buttons (mockup § Primitives): primary (the accent), ghost, light (on a photo); small is 44 px, block is full width.
// Hover, pressed (.97) and focus are CSS (globals.css, app/motion.css). Busy shows three dots; disabled is the panel.
export type ButtonKind = 'primary' | 'ghost' | 'light'
export const buttonClass = (kind: ButtonKind = 'primary', small = false, block = false, extra = '') =>
  ['btn', kind === 'ghost' ? 'gh' : kind === 'light' ? 'lt' : '', small ? 'sm' : '', block ? 'bl' : '', extra].filter(Boolean).join(' ')

type Look = { kind?: ButtonKind; small?: boolean; block?: boolean }
export function Button({ kind, small, block, busy, className, children, type = 'button', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & Look & { busy?: boolean }) {
  return (
    <button type={type} className={buttonClass(kind, small, block, className)} aria-busy={busy || undefined} {...rest}>
      {busy ? <span className="dots" aria-hidden="true"><i /><i /><i /></span> : null}{children}
    </button>
  )
}
/** A link that looks like a button: a page change, never an action. */
export function ButtonLink({ href, kind, small, block, className, children }: Look & { href: string; className?: string; children: ReactNode }) {
  return <a href={href} className={buttonClass(kind, small, block, className)}>{children}</a>
}
/** A text link, 44 px tall, underlined (`plain`: no underline). */
export function TextLink({ href, plain, className, children }: { href: string; plain?: boolean; className?: string; children: ReactNode }) {
  return <a href={href} className={['lk', plain ? 'n' : '', className ?? ''].filter(Boolean).join(' ')}>{children}</a>
}
