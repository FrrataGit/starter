import { useSyncExternalStore } from 'react'
import { PIN, PIN_KEY } from './pin-code'

// The PIN code the shopper checked on a product page (`?pin=`), kept in this browser for the bag's quote ("Delivery to
// 302001"). components/landing.tsx writes it on the page it lands on; only the bag view (a lazy chunk) reads this
// module, so every page's first load carries none of it.
export { PIN, PIN_KEY }
const listeners = new Set<() => void>()
let snap: string | null | undefined
const read = () => { try { const v = localStorage.getItem(PIN_KEY); return v && PIN.test(v) ? v : null } catch { return null } }
export const pin = {
  get: (): string | null => (snap === undefined ? (snap = read()) : snap),
  set(v: string | null) { snap = v && PIN.test(v) ? v : null; try { if (snap) localStorage.setItem(PIN_KEY, snap); else localStorage.removeItem(PIN_KEY) } catch { /* private window */ } listeners.forEach((l) => l()) },
}
export const usePin = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, pin.get, () => null)
