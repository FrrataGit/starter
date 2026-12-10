import { collections } from '@/lib/frrata'
import { ButtonLink } from '@/components/ui/button'
import { ChipLink } from '@/components/ui/chip'
import { Field } from '@/components/ui/field'

/** An address with nothing at it (mockup § 404): search, Go home and the popular categories. */
export default async function NotFound() {
  const cols = await collections().catch(() => null)
  const popular = (cols?.collections ?? []).slice(0, 6)
  return (
    <div className="state">
      <p className="big" aria-hidden="true">404</p>
      <h1>Page not found</h1>
      <p>The link may be old. Search the store or pick a category.</p>
      <form className="sfm" action="/search" method="get" role="search">
        <Field icon="search" type="search" name="q" placeholder="Search the store" aria-label="Search the store" minLength={2} maxLength={60} required enterKeyHint="search" />
      </form>
      <div className="acts"><ButtonLink href="/">Go home</ButtonLink></div>
      {popular.length ? <><p className="lbl">Popular</p><div className="chs">{popular.map((c) => <ChipLink key={c.handle} href={`/collections/${c.handle}`}>{c.title}</ChipLink>)}</div></> : null}
    </div>
  )
}
