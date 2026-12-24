# 07 — UI/UX design

## Landing routes

| Route | Purpose                                                  |
| ----- | -------------------------------------------------------- |
| `/`   | Marketing home — hero, features grid, terminal demo, CTA |

The landing is statically exported; `basePath` is `/open.pokers` in production.
The desktop app is also a static export and contains `/` (equity), `/evaluate`
and `/playground`.

## Equity tool (desktop app, `packages/apps/desktop/tauri`)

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
- All computation is client-side WASM inside the Tauri webview — nothing
  is uploaded.

## Playground (desktop app, `/playground`)

- Users choose 1–9 computer players; the badge always shows total seats as
  `N/10 players`.
- The table shows community cards, pot, current bet, dealer button, acting
  player, stacks, street bets and each player's hole cards. Computer cards
  remain face-down until a showdown completes.
- The human can fold, check/call, or bet/raise depending on the legal action
  envelope returned by `pokers-core`; invalid actions are disabled rather than
  validated in TypeScript.
- Computer turns are stepped with a short UI delay so users can follow the
  hand log. Completed hands expose winners and a "Deal next hand" action.
- All game rules come from the `playground_*` WASM exports. React owns only
  rendering and timing.

## Design system

- DaisyUI 5 + Tailwind 4, `react-icons/pi` (Phosphor), `pokers-light` and `pokers-dark` themes.
- Molecule components (`Hero`, `Features`, `Terminal`, `CTA`, `Footer`,
  `SectionHead`, `Navbar`, `ThemeToggle`) are shared marketing blocks.
