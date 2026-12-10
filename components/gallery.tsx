import type { Image } from '@/lib/frrata'
import { Icon } from './icons'
import { Photo } from './photo'
import { IconButton, IconLink } from './ui/icon-button'

/** The product's photos (mockup § Product): a scroll-snap track with "1 / 6" and dots on each photo (a phone swipes);
 *  a desktop adds thumbnails, 44 px arrows and a zoom button that opens the large photo in a popover. Photos only (no
 *  video: R9). No script: each arrow and thumbnail points at a slide's id. One priority image, the first; later ones lazy. The track takes focus: on a phone it holds no other control, and a
 *  keyboard scrolls it (axe: scrollable-region-focusable). */
export function Gallery({ images, vt }: { images: Image[]; vt: string }) {
  if (!images.length) return <div className="gl"><div className="gal"><span className="im g-none"><Icon name="bag" size={40} /></span></div></div>
  const shown = images.slice(0, 12)
  const n = shown.length
  return (
    <div className="gl" style={{ '--vt': vt } as React.CSSProperties}>
      {n > 1 ? (
        <div className="th do">{shown.map((im, i) => <a key={i} href={`#ph${i}`} aria-label={`Photo ${i + 1} of ${n}`}><span className={i === 0 ? 'im on' : 'im'}><Photo image={im} sizes="72px" /></span></a>)}</div>
      ) : null}
      <div className="gal" role="region" aria-roledescription="carousel" aria-label="Photos">
        <ul className="trk" tabIndex={0}>
          {shown.map((im, i) => (
            <li key={i} id={`ph${i}`} aria-label={`Photo ${i + 1} of ${n}`}>
              <span className="im"><Photo image={im} sizes="(max-width: 1023px) 100vw, 55vw" priority={i === 0} /></span>
              {n > 1 ? <span className="ctr" aria-hidden="true">{i + 1} / {n}</span> : null}
              {n > 1 ? <span className="dts po" aria-hidden="true">{shown.map((_, k) => <i key={k} className={k === i ? 'on' : undefined} />)}</span> : null}
              {n > 1 && i > 0 ? <IconLink onPhoto className="ar l do" href={`#ph${i - 1}`} icon="chev-l" label="Previous photo" /> : null}
              {n > 1 && i < n - 1 ? <IconLink onPhoto className="ar r do" href={`#ph${i + 1}`} icon="chev-r" label="Next photo" /> : null}
              <IconButton onPhoto className="zoom" icon="zoom" label="Zoom photo" popoverTarget={`zm${i}`} />
              <div id={`zm${i}`} popover="auto" className="zm" role="dialog" aria-label={`Photo ${i + 1} of ${n}`}>
                <IconButton onPhoto icon="close" label="Close photo" popoverTarget={`zm${i}`} popoverTargetAction="hide" />
                <span className="im"><Photo image={im} sizes="92vw" /></span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
