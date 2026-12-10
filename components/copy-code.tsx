'use client'

import { useEffect, useState } from 'react'
import { Icon } from './icons'
import { Button } from './ui/button'

/** Copy code (owner decision 6): writes the code to the clipboard and says "Copied" for 2 s. Without script the button is
 *  never shown (it renders after the page has loaded) and the code beside it stays selectable text. A site never applies a
 *  code: the shopper types it at checkout. */
export function CopyCode({ code }: { code: string }) {
  const [ready, setReady] = useState(false)
  const [done, setDone] = useState(false)
  useEffect(() => setReady(true), [])
  useEffect(() => { if (!done) return; const t = setTimeout(() => setDone(false), 2000); return () => clearTimeout(t) }, [done])
  if (!ready) return null
  return (
    <>
      <Button kind="ghost" small className={done ? 'done' : undefined} aria-label={done ? `Copied ${code}` : `Copy code ${code}`}
        onClick={() => navigator.clipboard?.writeText(code).then(() => setDone(true), () => {})}>
        <Icon name={done ? 'check' : 'copy'} size={20} />{done ? 'Copied' : 'Copy code'}
      </Button>
      <span role="status" className="sr-only">{done ? `Copied ${code}` : ''}</span>
    </>
  )
}
