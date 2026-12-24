# AGENTS.md — packages/landing

Next.js marketing site for `pokers` → GitHub Pages
(`https://hieudoanm.github.io/open.pokers/`). The equity calculator lives in the
desktop app (`packages/apps/desktop/tauri`), not here.

## Commands

```bash
pnpm install
pnpm run dev        # http://localhost:3000 (basePath only in production)
pnpm run build      # static export → out/
pnpm run lint
pnpm run typecheck
pnpm run test       # vitest
```

There is no card-image sync or WASM build step — the landing is pure
marketing copy.

## Structure

- `src/app/` — routes: `/` (marketing), `sitemap.ts`
- `src/components/molecules/` — Hero, Navbar, Features, Terminal, CTA,
  Footer, SectionHead, ThemeToggle
- `src/test-stubs/` — `next/font/google` stub for vitest

## Conventions

- Arrow functions only; `FC` type for components; `@/*` path alias.
- No poker computation or WASM here — that lives in
  `packages/apps/desktop/tauri`. Do not reintroduce tool routes.
- DaisyUI 5 component classes; Tailwind 4 utilities; `react-icons/pi`.
- `output: "export"` must stay; `basePath`/`assetPrefix` are `/open.pokers` in
  production only (`next.config.ts` keys off `NODE_ENV`).
- Vitest coverage thresholds are 80% across the board
  (`vitest.config.ts`) — keep tests alongside new components.

## Validation

`pnpm run lint` + `pnpm run typecheck` + `pnpm run test` +
`pnpm run build` (static export must produce `out/`).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
