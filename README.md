# ARUS KARTU — Duel of the Lighthouse Keepers

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![make.fun rank](https://make.fun/badge/best-card-game-20261218-0000/Kabantuhi/best-card-game-03/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![make.fun reward](https://make.fun/badge/best-card-game-20261218-0000/Kabantuhi/best-card-game-03/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A complete card duel in the browser: keep the red light burning against six
lighthouse keepers who read your hand and counter your suits.

**60 illustrated cards · 5 tide suits · 24 combos · 6 campaign keepers ·
18 relics · 6 weathers · 4 modes**

## The game

- **60 cards, 5 suits** — Suar Flare, Ombak Wave, Karang Coral, Bintang Star,
  Kabut Fog — each with cost, power, guard and a real ability (Pierce, Ward,
  Surge, Mend, Draw, Echo, Anchor, Spark, Tide, Mirror, Haste, Legacy).
- **Counter wheel**: every suit beats the next (Suar > Kabut > Bintang >
  Karang > Ombak > Suar); counter hits deal +3.
- **3 lanes**: play cards for energy, unopposed cards strike the keeper,
  opposed lanes clash. Weather favours one suit and turns every 3 turns.
- **24 combos**: Twin Tide, Triple Current, Rainbow Reef, Five Suits and more,
  chained by the suits you play in sequence.
- **A rival that reads you**: the keeper AI scores its hand against the suits
  you are holding and the lane where you look strongest.
- **Hint search**: every legal play is scored (power, counter, lethal, combo)
  and the best is shown live.
- **Campaign**: 6 keepers with rising life and skill, drafting 1 of 3 relics
  from an 18-relic pool between duels. Plus Quick Duel, Daily Tide (shared
  daily seed) and a Collection of all 60 cards.
- Win and loss screens with full match statistics. WebAudio synth sound,
  mouse + keyboard (1–7 select, Q/W/E lane, Space end turn, M mute), no network.

## Play

Static files, no build step. Serve `game/` with any static server:

```
node serve.ts        # then open http://localhost:8080
```

## Layout

- `game/index.html` + `game/src/` — data (60-card catalogue), engine (duel,
  AI, combos, weather, draft), art (canvas scenes), render (all screens), main
  (input, sound, deterministic `?shot=&seed=` staging).
- `screenshots/` — 4 real renders: title, duel table, campaign/draft, endings.
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the output
  and writes `dossier.json` via `vendor/makefun-game.ts`.

## License

MIT — see `LICENSE`.
