import { cartLink, type CartLine } from './cart-link'

/** A bag's `l` as the bag link writes it (the generated cartLink serialiser), never by hand. */
export const lineParam = (lines: readonly CartLine[]) => new URL(cartLink('https://bag.invalid', lines)).searchParams.get('l') ?? ''
