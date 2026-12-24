# @open-pokers/landing

Static marketing site for
[pokers](https://github.com/hieudoanm/open.pokers) — Monte Carlo Texas hold'em
equity simulation in Rust. Next.js 16 static export + Tailwind CSS v4 +
DaisyUI 5. The equity calculator itself lives in the desktop app
(`packages/apps/desktop/tauri`).

Deployed to GitHub Pages at <https://hieudoanm.github.io/open.pokers/>.

## Commands

```bash
pnpm install
pnpm run dev        # http://localhost:3000 (basePath only in production)
pnpm run build      # static export → out/
pnpm run lint
pnpm run typecheck
pnpm run test
pnpm run test:coverage
```

## Structure

- `src/app/` — routes: `/` marketing page, `sitemap.ts`
- `src/components/molecules/` — shared Navbar/Hero/Features/CTA/Footer
  components used across the sibling repositories
- `public/` — static branding/metadata assets

## Conventions

- Keep `output: "export"` in `next.config.ts`; there are no server features
  or API routes.
- `basePath` and `assetPrefix` are `/open.pokers` in production only.
- No poker computation lives here — the equity simulator is in
  `packages/apps/desktop/tauri` and calls `@open-pokers/wasm` directly.
- Vitest coverage thresholds are 80% across statements, branches, functions
  and lines.

See `AGENTS.md` for agent-specific structure and validation notes.
