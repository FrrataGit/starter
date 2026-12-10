import type { ReactNode } from 'react'

// Tags (mockup § Primitives): on a photo (white), accent, success, warning, panel. `plain` keeps the words' own case.
export function Tag({ tone, plain, className, children }: { tone?: 'acc' | 'ok' | 'warn' | 'pl'; plain?: boolean; className?: string; children: ReactNode }) {
  return <span className={['tag', tone ?? '', plain ? 'case' : '', className ?? ''].filter(Boolean).join(' ')}>{children}</span>
}
