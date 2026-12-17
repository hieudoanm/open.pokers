# 07 — UI/UX design

## Routes

| Route          | Purpose                                                  |
| -------------- | -------------------------------------------------------- |
| `/`            | Marketing home — hero, features grid, terminal demo, CTA |
| `/app/`        | Tool index — cards for each poker tool (`POKER_TOOLS`)   |
| `/app/equity/` | Equity simulator                                         |

All routes are statically exported; `basePath` is `/pokers` in production.

## Equity tool (`/app/equity/`)

- `WasmGate` wraps the tool: spinner while `ensureWasm()` loads the module,
  error alert on failure.
- Form: two hero card slots plus optional flop/turn/river board slots. Each
  slot is a pair of rank and suit selects; unused board positions stay `None`.
  Selected cards render as PNGs synced from `packages/data/cards`.
- Simulation controls: opponents select (1–9), iterations select
  (1k/10k/50k), seed input (default `7`).
- Results: equity percentage, win/tie/loss meters, per-hand-category
  breakdown, raw JSON and seed echo for reproducibility.
- Runs inside `window.setTimeout(…, 25)` so the pending state can paint before the
  synchronous WASM computation starts.
- All computation is client-side WASM — nothing is uploaded.

## Design system

- DaisyUI 5 + Tailwind 4, `react-icons/pi` (Phosphor), `pokers-light` and `pokers-dark` themes.
- Molecule components (`Hero`, `Features`, `Terminal`, `CTA`, `Footer`,
  `SectionHead`, `Navbar`, `ThemeToggle`) are shared marketing blocks.
