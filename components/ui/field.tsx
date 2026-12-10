import type { InputHTMLAttributes, ReactNode } from 'react'
import { Icon, type IconName } from '../icons'

// A 48 px field (mockup § Primitives): an icon or a prefix, focus ringed in ink, an error edge with one short line under it,
// tied to the input (aria-describedby) so a screen reader reads it with the field. `after`: a control at the field's end
// (search's clear ×). `as="span"` when the field sits inside a line of text.
export function Field({ icon, prefix, error, after, className, as: Box = 'div', ...input }: InputHTMLAttributes<HTMLInputElement> & {
  icon?: IconName; prefix?: string; error?: string | null; after?: ReactNode; as?: 'div' | 'span'
}) {
  const eid = error ? `${input.id ?? input.name ?? 'field'}-err` : undefined
  return (
    <>
      <Box className={['fld', error ? 'err' : '', className ?? ''].filter(Boolean).join(' ')}>
        {icon ? <Icon name={icon} size={20} /> : null}{prefix ? <span className="pre">{prefix}</span> : null}
        <input aria-invalid={error ? true : undefined} aria-describedby={eid} {...input} />
        {after}
      </Box>
      {error ? <span className="errm" id={eid} role="alert"><Icon name="alert" size={16} />{error}</span> : null}
    </>
  )
}
