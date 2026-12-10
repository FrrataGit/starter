# Frrata starter

A brand's own website on its Frrata store, through the Storefront API (versions 2026-12 and 2027-01). Next.js.

1. In the brand's Frrata console, Settings › Website: choose **Your own website**, then **Create key** (Test while
   you build: it reads drafts too; Live once the store opens).
2. `cp .env.example .env.local` and set `FRRATA_KEY`. Never in a file git tracks.
3. `npm install && npm run dev`.
4. `npm run check` before you push (CI blocks on it): no key in source, Contact & grievance and the legal line, no
   arithmetic on a price, no HTML from the API, the paths, the bag link, client code and motion rules. `npm run build`
   runs it too.

Pages: home, `/products`, `/products/<handle>`, `/collections`, `/collections/<handle>`, `/search`, `/pages/<handle>`,
`/faq`, `/contact`, `/bag` (then the store's own checkout through the bag link). Every page's footer shows the legal line
and links Contact & grievance (`/contact`, with the grievance officer), as India's E-Commerce Rules ask.

Docs: https://api.frrata.shop/docs · With Claude Code: `CLAUDE.md` holds the rules, and the partner skill is
`.claude/skills/frrata-site/SKILL.md`.
