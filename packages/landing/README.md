# @pokers/landing

Static landing page and browser tools for
[pokers](https://github.com/hieudoanm/pokers) — Monte Carlo Texas hold'em
equity simulation in Rust and WebAssembly. Next.js 16 static export +
Tailwind CSS v4 + DaisyUI 5.

Deployed to GitHub Pages at <https://hieudoanm.github.io/pokers/>.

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

`dev` and `build` copy the canonical card PNGs from `packages/data/cards`
into generated `public/cards/`, and build `crates/pokers-wasm/pkg/` when it
is missing.

## Structure

- `src/app/` — routes: `/` marketing, `/app/` tool index, `/app/equity/`
  Monte Carlo simulator, `sitemap.ts`
- `src/app/app/shared.ts` — WASM initialization, result types, JSON parsing
  and formatting helpers
- `src/components/poker-tools/` — poker tool registry, `WasmGate`, and the
  equity calculator UI
- `src/components/molecules/` — shared Navbar/Hero/Features/CTA/Footer
  components used across the sibling repositories
- `scripts/sync-cards.mjs` — generated card-image sync script
- `public/` — static branding/metadata assets plus generated `cards/` output

## Conventions

- Keep `output: "export"` in `next.config.ts`; there are no server features
  or API routes.
- `basePath` and `assetPrefix` are `/pokers` in production only.
- All poker computation goes through `@pokers/wasm`; never reimplement hand
  evaluation or Monte Carlo logic in TypeScript.
- Hero and board cards are selected with rank/suit select pairs. Selected
  cards render the synced PNG faces from `packages/data/cards`.
- Wrap WASM-dependent UI in `WasmGate`; wasm responses are JSON strings parsed
  with `parseWasm`.
- Vitest coverage thresholds are 80% across statements, branches, functions
  and lines.

See `AGENTS.md` for agent-specific structure and validation notes.
