import { chrome } from '@/lib/frrata'

export const metadata = { title: 'Your bag', robots: { index: false, follow: true } }

/** The bag, as a page (the header's bag opens the same view as a drawer). The bag lives in this browser, so the server
 *  draws only the place for it: the layout's bag code (components/bag-drawer-loader.tsx) fills `#bagp`. Checkout is the
 *  store's own, on Frrata. */
export default async function BagPage() {
  const { shop: s } = await chrome()
  return (
    <div className="bagp" id="bagp">
      <h1 className="sr-only">Your bag</h1>
      {s ? <p className="c2 wait" role="status">Loading your bag…</p> : null}
      <noscript><p className="c2">Turn on JavaScript to see your bag. Or message us to order.</p></noscript>
    </div>
  )
}
