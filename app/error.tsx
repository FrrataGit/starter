'use client'
import { ButtonLink } from '@/components/ui/button'

/** A page that did not load (mockup § Error). The layout, and so the legal line and Contact & grievance, stays. "Try
 *  again" asks the server for the page again (a link to the same address): no handler. The two icons are the sprite's
 *  own symbols through <use>, not <Icon>: this page's script is in every page's first load, and <Icon> would bring a
 *  chunk of its own with it (the 106 kB budget; kit CLAUDE.md rule 8 names this one exception). */
export default function PageError() {
  return (
    <div className="state" role="alert">
      <svg className="i s40" width={40} height={40} aria-hidden="true" focusable="false"><use href="#i-alert" /></svg>
      <h1>Something went wrong</h1>
      <p>Your bag is safe. Try again in a moment.</p>
      <div className="acts"><ButtonLink href=""><svg className="i s20" width={20} height={20} aria-hidden="true" focusable="false"><use href="#i-refresh" /></svg>Try again</ButtonLink></div>
    </div>
  )
}
