import { useEffect } from 'react'
import { PIN, PIN_KEY } from '@/lib/pin-code'

/** Keeps the shopper's own utm_ tags from their first page, so checkout credits where they came from, and the PIN code
 *  checked on a product page (`?pin=`), so the bag's quote answers for it. A hook the header's bag button (a client
 *  component on every page) runs, so it needs no client module of its own. */
export function useLanding() {
  useEffect(() => {
    try { if (!sessionStorage.getItem('landing') && /[?&]utm_/.test(location.search)) sessionStorage.setItem('landing', location.search) } catch { /* private window */ }
    const p = new URLSearchParams(location.search).get('pin')
    // Written straight to storage: the bag view's store (lib/pin.ts) reads it when it first opens.
    if (p && PIN.test(p)) try { localStorage.setItem(PIN_KEY, p) } catch { /* private window */ }
  }, [])
}
