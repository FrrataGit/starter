import { Icon } from './icons'
import { Button } from './ui/button'
import { ChipLink } from './ui/chip'
import { Field } from './ui/field'

/** The search bar (mockup § Search): a GET form to /search that works with no script, a clear × once there are words, and
 *  the visible Search button. */
export function SearchBar({ q }: { q: string }) {
  return (
    <form className="sbar" action="/search" method="get" role="search">
      <Field icon="search" type="search" name="q" defaultValue={q} placeholder="Search the store" aria-label="Search the store" minLength={2} maxLength={60} required autoComplete="off" enterKeyHint="search"
        after={q ? <a href="/search" className="x" aria-label="Clear search"><Icon name="close" size={20} /></a> : null} />
      <Button small type="submit">Search</Button>
    </form>
  )
}

/** "Popular": the store's collection titles as chips that search for them. */
export function Popular({ titles, label = 'Popular' }: { titles: string[]; label?: string | null }) {
  if (!titles.length) return null
  return (
    <div className="sgrp">
      {label ? <h3>{label}</h3> : null}
      <div className="chs">{titles.map((t) => <ChipLink key={t} href={`/search?${new URLSearchParams({ q: t.toLowerCase() })}`}>{t}</ChipLink>)}</div>
    </div>
  )
}
