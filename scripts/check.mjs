// `npm run check`: the guardrails, whoever wrote the code (a person, Claude Code, Studio later). Runs in CI.
//  1. No key in source: nothing like frs_pub_… or frs_test_… in any file (keys come only from the environment).
//  2. India's E-Commerce Rules, from the API at runtime: (a) every page's layout renders the legal name and address and a
//     link to /contact labelled Contact & grievance; (b) app/contact/page.tsx renders the grievance officer, customer care,
//     the legal name and the address; (c) the phone menu and the bag link /contact too.
//  3. No arithmetic on a price: prices, M.R.P. and prior prices are shown as the API gives them (lib/money.ts formats).
//  4. No HTML from the API: nothing is rendered with dangerouslySetInnerHTML.
//  5. The paths stay /products/<handle> and /collections/<handle>; the bag goes to checkout only through cartLink.
//  6. The brand is the store's (Console › Brand), never this site's: no logo, brand or monogram file in the site; the
//     header draws <Logo> (app/layout.tsx, no inline <svg>); every colour and font from <BrandStyle>'s variables (no hex
//     colour, rgb(), hsl() or font family outside components/frrata/).
//  7. Fast by construction: pages link with a plain <a> (Starter 2 B·17: no next/link, whose runtime is 3.4 kB of every
//     page's first load; a page change is a full load the browser cross-fades), nothing calls router.prefetch, and a read
//     of the store is made only in lib/frrata.ts (the one place that caches and keeps the key).
//  8. One icon set: no raw <svg> in the header, a menu or a nav (draw <Icon name="…"/>, components/icons.tsx); icons.tsx holds
//     only the approved symbols and no <text>, <image>, <foreignObject> or <script>.
//  9. Client code only where the shopper acts (owner decision 6): 'use client' only in the bag (bag-*.tsx, lib/bag.ts,
//     lib/quote.ts), Add (add-to-bag.tsx), the count (bag-button.tsx), Copy code (copy-code.tsx) and app/error.tsx (Next
//     requires it; it ships no handler).
// 10. Motion is CSS inside prefers-reduced-motion: no-preference only: a transition, animation, @keyframes, view
//     transition or animation timeline anywhere else fails, and a duration is a var(--d0…d3) token (or a calc of one).
// 11. The key leaves lib/frrata.ts only through browserKey() (a frs_pub_ key or null, for the bag's quote from the
//     shopper's browser), and only app/layout.tsx calls it. lib/quote.ts is the one read outside lib/frrata.ts (rule 7):
//     the browser's quote, with the address the layout gave it.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

// .env*.local holds the developer's own key and git ignores it: never scanned (the check keeps keys out of git).
const SKIP = new Set(['node_modules', '.next', '.git', '.vercel', 'out'])
const walk = (d) => readdirSync(d).flatMap((n) => { if (SKIP.has(n) || /^\.env(\..+)?\.local$/.test(n)) return []; const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p] })
const code = walk('.').filter((f) => /\.(tsx?|jsx?|mjs|json|md|css|env\.example)$/.test(f) || f.endsWith('.env.example'))
const problems = []
const KEY = /frs_(pub|test|build)_[0-9A-Za-z]{6,}/
for (const f of walk('.').filter((x) => !x.endsWith('.png'))) if (KEY.test(readFileSync(f, 'latin1'))) problems.push(`${f}: a Frrata key in source. Put it in .env.local (FRRATA_KEY), never in a file.`)
// Comments don't count: the fields must be rendered (JSX), not mentioned.
const noComments = (s) => s.replace(/\/\*[\s\S]*?\*\/|\{\/\*[\s\S]*?\*\/\}|^\s*\/\/.*$/gm, '')
const layout = noComments(existsSync('app/layout.tsx') ? readFileSync('app/layout.tsx', 'utf8') : '')
const CONTACT = /href="\/contact"[^>]*>\s*Contact &amp; grievance/
for (const part of ['legal.legalName', 'legal.address'])
  if (!layout.includes(part)) problems.push(`app/layout.tsx: every page must show ${part} (India's E-Commerce Rules).`)
if (!CONTACT.test(layout)) problems.push('app/layout.tsx: every page must link Contact & grievance (href="/contact"), where the grievance officer is.')
const contactPage = noComments(existsSync('app/contact/page.tsx') ? readFileSync('app/contact/page.tsx', 'utf8') : '')
if (!contactPage) problems.push('app/contact/page.tsx: keep the Contact & grievance page (India\'s E-Commerce Rules).')
else for (const part of ['legal.grievanceOfficer', 'legal.customerCare', 'legal.legalName', 'legal.address'])
  if (!contactPage.includes(part)) problems.push(`app/contact/page.tsx: the page must show ${part} (India's E-Commerce Rules).`)
for (const f of ['components/menu.tsx', 'components/bag-view.tsx'])
  if (!/href="\/contact"/.test(noComments(existsSync(f) ? readFileSync(f, 'utf8') : ''))) problems.push(`${f}: keep the link to /contact (Contact & grievance) here.`)
const PRICE = /((?<![/@-])\b(price|mrp|priorPrice|unitPrice|subtotal|savings|saving|delivery|freeAbove|charge|amount|prepaidTotal|percentOff)|\.(min|max))\s*[-+*/%]=?\s*[\w(.]|[\w)]\s*[-+*/%]\s*[\w.]*\.(price|mrp|priorPrice|unitPrice|subtotal|savings|saving|delivery|freeAbove|charge|amount|prepaidTotal|percentOff|min|max)\b|Math\.\w+\([^)]*\.(price|mrp|priorPrice|unitPrice|subtotal|savings|saving|delivery|freeAbove|charge|amount|prepaidTotal|percentOff|min|max)\b/
for (const f of code.filter((x) => /\.tsx?$/.test(x) && !x.endsWith('lib/money.ts') && !x.endsWith('lib/cart-link.ts') && !x.endsWith('lib/promises.ts'))) {
  const src = readFileSync(f, 'utf8')
  src.split('\n').forEach((l, i) => { if (!/^\s*(\/\/|import )/.test(l) && PRICE.test(l)) problems.push(`${f}:${i + 1}: arithmetic on a price. Show it as the API gives it (rupees()).`) })
  // The one named exception (G·4, contract review M10): the API's own `jsonLd`, already escaped, as the only content of a
  // <script type="application/ld+json">. Anything else set as HTML fails.
  const LD = /<script type="application\/ld\+json" dangerouslySetInnerHTML=\{\{ __html: [\w.?]+\.jsonLd \}\} \/>/g
  if (/dangerouslySetInnerHTML/.test(src.replace(LD, ''))) problems.push(`${f}: dangerouslySetInnerHTML. API text is text, never HTML (the one exception: an API jsonLd in its own <script type="application/ld+json">).`)
  if (/\/cart\?l=/.test(src)) problems.push(`${f}: a hand-made bag link. Use cartLink() (lib/cart-link.ts).`)
}
// 6. The brand record (one-address P1·7). The two files the kit ships (components/frrata/) set the variables and draw the
// logo; every other file uses them.
// A logo folder, a name with logo, monogram, wordmark or lockup as a word part (house-of-ayuda-wordmark.svg), or an SVG in
// a brand folder (brand/house-stacked.svg). A photo named for the brand's story (brand-story-hero.jpg) is not one.
const BRAND_FILE = /(^|[\\/])(logos?[\\/][^\\/]+|([^\\/]*[^a-z\\/])?(logo|monogram|wordmark|lockup|brand[-_]?(logo|mark))[^\\/]*)\.(svg|png|webp|jpe?g|gif|avif|ico)$|(^|[\\/])brand[\\/][^\\/]+\.svg$/i
for (const f of walk('.')) if (BRAND_FILE.test(f)) problems.push(`${f}: a logo file in the site. The store's logo is in Console › Brand. Draw it with <Logo>.`)
// The layout keeps its own <header>, and it draws <Logo>; a header component is handed <Logo> from inside it. No raw <svg>
// in the header (the nav included): icons are <Icon name="…"/>.
const header = /<header\b[\s\S]*?<\/header>/.exec(layout)?.[0] ?? ''
if (!header) problems.push('app/layout.tsx: keep the <header> here, with the store\'s logo (<Logo>) in it.')
else if (!/<Logo\b/.test(header)) problems.push('app/layout.tsx: the header must draw the store\'s logo with <Logo> (components/frrata/logo.tsx).')
if (/<svg\b/i.test(header)) problems.push('app/layout.tsx: an inline <svg> in the header. The logo comes from the store (<Logo>), icons from <Icon name="…"/> (components/icons.tsx).')
if (!/<BrandStyle\b/.test(layout)) problems.push('app/layout.tsx: render <BrandStyle brand={shop.brand} /> once, so colours and fonts come from the store.')
const KIT_OWN = new Set(['components/frrata/logo.tsx', 'components/frrata/brand-style.tsx'])
const rel = (f) => f.replace(/\\/g, '/').replace(/^\.\//, '')
// Comments are blanked with their line breaks kept, so a problem's line number stays right.
const blank = (m) => m.replace(/[^\n]/g, '')
const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/^\s*\/\/.*$/gm, blank)
const COLOUR_FN = /\b(rgba?|hsla?|oklch|oklab|hwb|lab|lch)\(/
const GENERIC = /^(inherit|initial|unset|revert|serif|sans-serif|monospace|ui-monospace|ui-sans-serif|ui-serif|system-ui|cursive|emoji|math)$/
const fontOk = (v) => /var\(--brand-(headings|body)\)/.test(v) || v.split(',').every((x) => GENERIC.test(x.trim().replace(/['"]/g, '')))
for (const f of code.filter((x) => /\.(css|jsx?|tsx?)$/.test(x) && !KIT_OWN.has(rel(x)) && !x.endsWith('lib/cart-link.ts'))) {
  const src = stripComments(readFileSync(f, 'utf8'))
  src.split('\n').forEach((l, i) => {
    const at = `${f}:${i + 1}`
    if (f.endsWith('.css')) {
      // Values only (after a colon), url(#…) references left out: an id selector or a mask isn't a colour.
      for (const decl of l.matchAll(/([-\w]+)\s*:\s*([^;{}]+)/g)) {
        const [, prop, raw] = decl, v = raw.replace(/url\([^)]*\)/g, '')
        if (/#[0-9a-fA-F]{3,8}\b/.test(v) || COLOUR_FN.test(v)) problems.push(`${at}: a colour set in the site. Use a var(--brand-…) from <BrandStyle>. For a shadow, use color-mix(in srgb, var(--brand-text) 12%, transparent).`)
        if (prop === 'font-family' && !fontOk(v)) problems.push(`${at}: a font of the site's own. Use var(--brand-headings) or var(--brand-body).`)
        if (prop === 'font' && !/^\s*(inherit|initial|unset|revert)\s*$/.test(v) && !/var\(--brand-(headings|body)\)/.test(v)) problems.push(`${at}: a font of the site's own. Use var(--brand-headings) or var(--brand-body).`)
      }
    } else {
      if (/\b(color|colou?r|fill|stroke|background(Color)?|border(Color)?|outlineColor|stopColor)\s*[:=]\s*\{?\s*['"`]\s*(#[0-9a-fA-F]{3,8}|(rgba?|hsla?)\()/.test(l)) problems.push(`${at}: a colour in code. Use the store's: var(--brand-…) from <BrandStyle>.`)
      if (/fontFamily\s*[:=]\s*\{?\s*['"`](?!var\(--brand-)/.test(l)) problems.push(`${at}: a font in code. Use var(--brand-headings) or var(--brand-body).`)
    }
  })
}

// 7 and 8. Read comment-free source; a problem's line number stays right (comments are blanked, line breaks kept).
const SITE_CODE = walk('.').map(rel).filter((f) => /^(app|components|lib)\/.*\.(tsx?|jsx?|mjs)$/.test(f))
// The tag of every <Link …>, read across lines to its closing `>` (braces and quotes inside it are skipped).
function linkTags(src) {
  const out = []
  for (const m of src.matchAll(/<Link(?=[\s/>])/g)) {
    let depth = 0, quote = '', i = m.index + 5
    for (; i < src.length; i++) {
      const ch = src[i]
      if (quote) { if (ch === quote && src[i - 1] !== '\\') quote = ''; continue }
      if (ch === '"' || ch === "'" || ch === '`') quote = ch
      else if (ch === '{') depth++
      else if (ch === '}') depth--
      else if (ch === '>' && depth <= 0 && src[i - 1] !== '=') break
    }
    out.push({ at: m.index, text: src.slice(m.index, i + 1) })
  }
  return out
}
const lineOf = (src, at) => src.slice(0, at).split('\n').length
for (const f of SITE_CODE) {
  const src = stripComments(readFileSync(f, 'utf8'))
  for (const m of src.matchAll(/from\s+['"]next\/link['"]/g)) problems.push(`${f}:${lineOf(src, m.index)}: next/link. Link pages with a plain <a>: its runtime is in every page's first load, and a full load is what cross-fades (app/motion.css).`)
  if (/\.(tsx|jsx)$/.test(f)) for (const t of linkTags(src)) if (!/\bprefetch\s*=\s*\{\s*false\s*\}/.test(t.text)) problems.push(`${f}:${lineOf(src, t.at)}: a <Link> without prefetch={false}. A prefetch reads the store for pages nobody opened.`)
  for (const m of src.matchAll(/\.prefetch\s*\(/g)) problems.push(`${f}:${lineOf(src, m.index)}: router.prefetch. Pages are not prefetched here: it reads the store for pages nobody opened.`)
  if (f !== 'lib/frrata.ts' && f !== 'lib/quote.ts') for (const m of src.matchAll(/\bfetch\s*\(/g)) problems.push(`${f}:${lineOf(src, m.index)}: a fetch outside lib/frrata.ts. Read the store through lib/frrata.ts (api(), shop(), chrome()): it keeps the key on the server and the answers cached.`)
}
// Header and menu files draw icons with <Icon>, never a raw <svg>.
for (const f of SITE_CODE.filter((x) => /^components\/(?!icons\.tsx$)(?!frrata\/).*(header|menu|nav)[^/]*\.tsx$/i.test(x)))
  if (/<svg\b/i.test(stripComments(readFileSync(f, 'utf8')))) problems.push(`${f}: a raw <svg> in a header or menu file. Draw icons with <Icon name="…"/> (components/icons.tsx).`)
// The icon file: the approved symbols and nothing that draws words, pictures or runs anything.
const ICONS = new Set(['menu', 'close', 'search', 'bag', 'chev-l', 'chev-r', 'chev-d', 'plus', 'minus', 'sliders', 'sort', 'ruler', 'truck', 'cash', 'return', 'shield', 'whatsapp', 'insta', 'mail', 'phone', 'pin', 'arrow-r', 'check', 'trash', 'tag', 'alert', 'pause', 'clock', 'building', 'box', 'help', 'lock', 'refresh', 'file', 'home', 'info', 'zoom', 'play', 'pz', 'mute', 'copy', 'gift', 'chat'])
if (existsSync('components/icons.tsx')) {
  const icons = stripComments(readFileSync('components/icons.tsx', 'utf8'))
  for (const m of icons.matchAll(/<symbol\b[^>]*\bid\s*=\s*"([^"]*)"/g)) if (!m[1].startsWith('i-') || !ICONS.has(m[1].slice(2))) problems.push(`components/icons.tsx:${lineOf(icons, m.index)}: the symbol "${m[1]}" is not in the approved icon set. A new icon is a design decision, not a commit.`)
  for (const m of icons.matchAll(/<(text|image|foreignObject|script)\b/gi)) problems.push(`components/icons.tsx:${lineOf(icons, m.index)}: <${m[1]}> in the icon file. Icons are paths only.`)
}
// 9. 'use client' only in the allow-list.
const CLIENT_OK = (f) => /^components\/bag-[\w-]+\.tsx$/.test(f) || ['lib/bag.ts', 'lib/quote.ts', 'components/add-to-bag.tsx', 'components/bag-button.tsx', 'components/copy-code.tsx', 'app/error.tsx'].includes(f)
for (const f of SITE_CODE) if (/^\s*['"]use client['"]/m.test(stripComments(readFileSync(f, 'utf8'))) && !CLIENT_OK(f)) problems.push(`${f}: 'use client' outside the allow-list (the bag, Add, the count, Copy code). Draw it on the server: popover, <details>, a GET form.`)
// 10. Motion only inside prefers-reduced-motion: no-preference, durations only as tokens. Each @media block is read whole.
function motionProblems(f, css) {
  const out = [], src = stripComments(css)
  const ranges = []
  for (const m of src.matchAll(/@media[^{]*prefers-reduced-motion\s*:\s*no-preference[^{]*\{/g)) {
    let depth = 1, i = m.index + m[0].length
    for (; i < src.length && depth; i++) { if (src[i] === '{') depth++; else if (src[i] === '}') depth-- }
    ranges.push([m.index, i])
  }
  const inside = (at) => ranges.some(([a, b]) => at >= a && at < b)
  for (const m of src.matchAll(/(@keyframes\b|@view-transition\b|view-transition-name\s*:|animation-timeline\s*:|(?<![-\w])(transition|animation)(-[a-z-]+)?\s*:)/g))
    if (!inside(m.index) && !/:\s*(none|0s?)\s*[;}]/.test(src.slice(m.index, m.index + 60))) out.push(`${f}:${lineOf(src, m.index)}: motion outside @media (prefers-reduced-motion: no-preference). Put it in app/motion.css.`)
  for (const m of src.matchAll(/\b\d+(\.\d+)?m?s\b/g)) {
    const before = src.slice(Math.max(0, src.lastIndexOf('\n', m.index)), m.index)
    if (/(transition|animation)[-\w]*\s*:[^;]*$/.test(before) && !/^0m?s$/.test(m[0])) out.push(`${f}:${lineOf(src, m.index)}: a duration (${m[0]}) of the site's own. Use var(--d0), var(--d1), var(--d2) or var(--d3).`)
  }
  return out
}
for (const f of code.filter((x) => x.endsWith('.css'))) problems.push(...motionProblems(f, readFileSync(f, 'utf8')))
// 11. The key leaves lib/frrata.ts only through browserKey(), and only the layout calls it.
for (const f of SITE_CODE) {
  const src = stripComments(readFileSync(f, 'utf8'))
  // Any spelling: the name itself, a computed read (process.env[…]) or the whole environment taken apart.
  if (f !== 'lib/frrata.ts' && /FRRATA_KEY|process\.env\s*\[|=\s*process\.env\s*(?![.\w])/.test(src)) problems.push(`${f}: the key read outside lib/frrata.ts. It stays there; the bag's quote gets a live key through browserKey() only.`)
  if (f !== 'lib/frrata.ts' && f !== 'app/layout.tsx' && /\bbrowserKey\s*\(/.test(src)) problems.push(`${f}: browserKey() outside app/layout.tsx. Only the layout hands the live key to the bag.`)
}
for (const dir of ['app/products/[handle]', 'app/collections/[handle]']) if (!existsSync(join(dir, 'page.tsx'))) problems.push(`${dir}/page.tsx: keep this path. The store's own pages send shoppers here by it.`)
if (problems.length) { console.error(problems.join('\n')); console.error(`check: ${problems.length} problem(s)`); process.exit(1) }
console.log('check: clean (no key in source, Contact & grievance and the legal line, no price arithmetic, no HTML, the paths, the bag link, the brand from the store, plain links, no prefetch, reads only in lib/frrata.ts and the quote, the icon set, client code only in the allow-list, motion only for no-preference, the key only through browserKey)')
