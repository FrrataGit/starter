import { Icon, type IconName } from '../icons'

// A 44 px icon button (mockup § Primitives): plain, bordered, or on a photo. Its label is the name a screen reader reads.
type Look = { icon: IconName; label: string; bordered?: boolean; onPhoto?: boolean; className?: string; size?: 16 | 20 | 24 }
const cls = ({ bordered, onPhoto, className }: Look) => ['ib', bordered ? 'bd' : '', onPhoto ? 'ph' : '', className ?? ''].filter(Boolean).join(' ')
export function IconButton(p: Look & { popoverTarget?: string; popoverTargetAction?: 'show' | 'hide' | 'toggle'; disabled?: boolean; onClick?: () => void }) {
  return <button type="button" className={cls(p)} aria-label={p.label} popoverTarget={p.popoverTarget} popoverTargetAction={p.popoverTargetAction} disabled={p.disabled} onClick={p.onClick}><Icon name={p.icon} size={p.size} /></button>
}
/** The same look as a link: to a page on this site (`href` starts with /) or out (WhatsApp, Instagram, mail, phone). */
export function IconLink(p: Look & { href: string }) {
  return <a href={p.href} className={cls(p)} aria-label={p.label}><Icon name={p.icon} size={p.size} /></a>
}
