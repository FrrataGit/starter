import { Button, ButtonLink, TextLink } from '@/components/ui/button'
import { ChipChoice, ChipLink, ChipRemove } from '@/components/ui/chip'
import { RadioRow, SwitchRow } from '@/components/ui/choice'
import { Field } from '@/components/ui/field'
import { IconButton } from '@/components/ui/icon-button'
import { Sheet } from '@/components/ui/sheet'
import { Tag } from '@/components/ui/tag'

// The primitives and their states, for the flow's axe pass and screenshots (Starter 2 B·4). Never indexed.
export const metadata = { title: 'Primitives', robots: { index: false, follow: false } }

export default function Primitives() {
  return (
    <div className="wrap sec" style={{ paddingBottom: 'var(--s7)' }}>
      <h1>Primitives</h1>
      <h2>Buttons</h2>
      <div className="chs" style={{ padding: 0 }}>
        <Button>Add to bag</Button><Button kind="ghost">Clear all</Button><Button small>Search</Button><Button busy aria-label="Adding">Adding</Button><Button disabled>Sold out</Button>
        <ButtonLink href="/">Go home</ButtonLink><TextLink href="/">View all</TextLink>
      </div>
      <div style={{ background: 'var(--ink)', padding: 'var(--s4)' }}><Button kind="light">Shop the edit</Button></div>
      <Button block>Check out</Button>
      <h2>Chips</h2>
      <form className="chs" style={{ padding: 0 }}>
        <ChipChoice name="s" value="s" label="S" large /><ChipChoice name="s" value="m" label="M" large checked low /><ChipChoice name="s" value="l" label="L" large soldOut /><ChipChoice name="s" value="xl" label="XL" large need />
        <ChipChoice type="checkbox" name="c" value="rust" label="Rust" count={24} />
      </form>
      <div className="chs" style={{ padding: 0 }}><ChipRemove href="/frrata-preview/primitives" label="Size M" /><ChipLink href="/">Kurtas</ChipLink></div>
      <h2>Tags</h2>
      <div className="chs" style={{ padding: 0, background: 'var(--panel)' }}><Tag>New</Tag><Tag tone="acc">Sale</Tag><Tag tone="ok" plain>No code needed</Tag><Tag tone="warn">Low stock</Tag><Tag tone="pl">Bestseller</Tag></div>
      <h2>Icon buttons</h2>
      <div className="chs" style={{ padding: 0 }}><IconButton icon="menu" label="Menu" /><IconButton icon="insta" label="Instagram" bordered /><IconButton icon="zoom" label="Zoom photo" onPhoto /><IconButton icon="plus" label="One more" disabled /></div>
      <h2>Fields</h2>
      <form style={{ display: 'grid', gap: 'var(--s3)', maxWidth: 420 }}>
        <Field icon="search" name="q" placeholder="Search the store" aria-label="Search the store" />
        <Field prefix="+91" name="p" placeholder="Phone" aria-label="Phone" />
        <Field name="pin" placeholder="PIN code" aria-label="PIN code" defaultValue="30200" error="Enter a 6-digit PIN code." />
        <RadioRow name="colour" value="rust" label="Rust" count={24} checked /><RadioRow name="colour" value="indigo" label="Indigo" count={18} />
        <SwitchRow name="stock" value="in" label="In stock only" count={112} checked />
      </form>
      <h2>Sheets</h2>
      <div className="chs" style={{ padding: 0 }}>
        <Button kind="ghost" popoverTarget="p-bot">Bottom sheet</Button><Button kind="ghost" popoverTarget="p-side">Side drawer</Button><Button kind="ghost" popoverTarget="p-left">Left menu</Button>
      </div>
      <Sheet id="p-bot" title="Sort" close="Close sort" place="bot" foot={<><Button kind="ghost">Clear all</Button><Button>Show 128 products</Button></>}><p style={{ padding: 'var(--s4)' }}>Featured</p></Sheet>
      <Sheet id="p-side" title="Your bag" close="Close bag" place="side"><p style={{ padding: 'var(--s4)' }}>Your bag is empty</p></Sheet>
      <Sheet id="p-left" title="Menu" close="Close menu" place="left" rule={false}><p style={{ padding: 'var(--s4)' }}>New in</p></Sheet>
    </div>
  )
}
