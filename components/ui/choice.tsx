// A radio, checkbox or switch row (mockup § Primitives): a real input inside its label, 44 px tall, with its count.
// The drawn mark (.rd, .cb, .tg) follows the input's own checked state (globals.css :has()), so a GET form needs no script.
type Row = { name: string; value: string; label: React.ReactNode; checked?: boolean; count?: number; dot?: string | null; form?: string }
export function RadioRow({ name, value, label, checked, count, dot, form }: Row) {
  return (
    <label className="frow"><input type="radio" name={name} value={value} defaultChecked={checked} form={form} /><span className="rd" aria-hidden="true" />
      {dot ? <i className="sq" style={{ background: dot }} aria-hidden="true" /> : null}<span>{label}</span>{count !== undefined ? <span className="n">{count}</span> : null}</label>
  )
}
export function SwitchRow({ name, value, label, checked, count, form }: Row) {
  return (
    <label className="frow"><input type="checkbox" role="switch" name={name} value={value} defaultChecked={checked} form={form} /><span>{label}</span>
      {count !== undefined ? <span className="n">{count}</span> : null}<span className="tg" aria-hidden="true" /></label>
  )
}
