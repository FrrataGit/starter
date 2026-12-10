import { Icon } from '../icons'

// Chips (mockup § Primitives): 36 px, or 48 for sizes (`large`). A choice is a real radio or checkbox inside its label,
// so a GET form works with no script; the label wears checked, the count, the low-stock dot, sold out (struck, dashed)
// and the needs-a-size ring. A removable chip is a link with a 28 px × and a 44 px tap.
type Choice = { type?: 'radio' | 'checkbox'; name: string; value: string; label: string; checked?: boolean; count?: number; large?: boolean
  low?: boolean; soldOut?: boolean; need?: boolean; form?: string; onPick?: () => void }
/** With `onPick` the choice is held by the page's script (`checked` is then the state); without, a GET form's default. */
export function ChipChoice({ type = 'radio', name, value, label, checked, count, large, low, soldOut, need, form, onPick }: Choice) {
  const cls = ['chip', large ? 'lg' : '', onPick && checked ? 'on' : '', soldOut ? 'dis' : '', need ? 'need' : ''].filter(Boolean).join(' ')
  const state = onPick ? { checked: !!checked, onChange: onPick } : { defaultChecked: checked }
  return (
    <label className={cls}>
      <input type={type} name={name} value={value} {...state} disabled={soldOut} form={form} aria-label={soldOut ? `${label}, sold out` : undefined} />
      {label}{count !== undefined ? <span className="n">{count}</span> : null}{low ? <span className="lo" aria-hidden="true" /> : null}
    </label>
  )
}
/** A chip that goes somewhere: a popular search, a category. */
export function ChipLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href} className="chip">{children}</a>
}
/** An applied filter: the words, then × (the whole chip is the link that removes it). */
export function ChipRemove({ href, label }: { href: string; label: string }) {
  return <a href={href} className="chip rm" aria-label={`Remove ${label}`}>{label}<span className="x"><Icon name="close" size={16} /></span></a>
}
