# 03 — User stories

## CLI user (analyst / developer)

- "As a poker analyst, I want to run `pokers equity --hero 'As Ah' -o 6 -n

100000 --seed 42 --json` in a script so results are reproducible across
  runs and machines."

- "As a developer, I want `pokers evaluate 'As Ks Qs Js Ts 9c 8d'` to tell me
  the exact hand category so I can sanity-check simulation output."

## Browser user (casual player)

- "As a player, I want to type my hole cards and the board and instantly see
  my equity against N opponents — without installing anything or sending my
  cards anywhere."
- "As a player, I want to reuse a seed so I can reproduce a surprising
  result and check it isn't variance."

## Library consumer (web app author)

- "As a web developer, I want `import { equity } from '@open-pokers/wasm'` to
  return a JSON string I can parse, so I can embed equity estimates in my
  own app with zero backend."

## Maintainer

- "As a maintainer, I want one engine crate so a bug fix in evaluation
  propagates to CLI, WASM, and the site at once."
