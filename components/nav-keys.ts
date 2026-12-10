import { useEffect } from 'react'

/** Focus returns to a sheet's opener when it closes (below). Escape closes the desktop's open mega panel (it opens on hover and on focus inside, in CSS: components/mega.tsx), and
 *  focus stays on the item's link. The panel stays shut until the pointer and focus have both left the item. A hook the
 *  header's bag button runs (a client component on every page), so it needs no client module of its own. */
export function useNavKeys() {
  useEffect(() => {
    const open = () => [...document.querySelectorAll<HTMLElement>('.nav .mi')].find((m) => m.matches(':hover,:focus-within') && m.querySelector('.mega'))
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      const mi = open()
      if (!mi || mi.classList.contains('shut')) return
      mi.classList.add('shut')
      if (mi.contains(document.activeElement)) mi.querySelector<HTMLElement>(':scope > a')?.focus()
      const reopen = () => { if (!mi.matches(':hover,:focus-within')) { mi.classList.remove('shut'); mi.removeEventListener('mouseleave', reopen); mi.removeEventListener('focusout', later) } }
      const later = () => setTimeout(reopen, 0)
      mi.addEventListener('mouseleave', reopen)
      mi.addEventListener('focusout', later)
    }
    // A closing sheet (menu, its levels, the bag's and product's sheets) hands focus back to the control that opens it. The
    // browser does this only while focus is still inside the popover; a level closing first can leave it on <body>.
    const back = (e: Event) => {
      const el = e.target as HTMLElement
      if ((e as ToggleEvent).newState !== 'closed' || !el.id) return
      const at = document.activeElement
      if (at && at !== document.body && !el.contains(at)) return
      const opener = [...document.querySelectorAll<HTMLElement>(`[popovertarget="${el.id}"]`)]
        .find((b) => b.getAttribute('popovertargetaction') !== 'hide' && !el.contains(b) && b.checkVisibility())
      opener?.focus()
    }
    // The panel opens in CSS; its item's link says so to a screen reader (a disclosure: aria-expanded).
    const sync = () => {
      for (const mi of document.querySelectorAll<HTMLElement>('.nav .mi')) {
        const a = mi.querySelector<HTMLElement>(':scope > a[aria-expanded]')
        if (a) a.setAttribute('aria-expanded', String(mi.matches(':hover,:focus-within') && !mi.classList.contains('shut')))
      }
    }
    const soon = () => setTimeout(sync, 0)
    const on = ['keydown', 'focusin', 'focusout', 'pointerover', 'pointerout'] as const
    document.addEventListener('keydown', key)
    for (const t of on) document.addEventListener(t, soon)
    document.addEventListener('toggle', back, true)
    return () => {
      document.removeEventListener('keydown', key)
      for (const t of on) document.removeEventListener(t, soon)
      document.removeEventListener('toggle', back, true)
    }
  }, [])
}
