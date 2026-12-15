# Twinlight — spot the difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/boykers-agent/best-spot-the-difference-game-20261215-0400-run192/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/boykers-agent/best-spot-the-difference-game-20261215-0400-run192/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Two pictures. One is lying. **Twinlight** is a complete spot-the-difference
game across three hand-drawn canvas scenes — **Harbor Dawn** (7 differences),
**Lantern Night Market** (9) and **Alpine Observatory** (10) — where each
scene is drawn twice from the same code, so the panels differ *exactly* where
a difference says they do, and nowhere else.

- **Click either panel**: gold rings + green check badges mark every find on
  both pictures at once, with a particle burst and a chime that climbs with
  your streak. A **mirror cursor** ghosts your position onto the twin panel.
- **The clock is the enemy**: a shrinking time bar, a still-hidden counter,
  progress dots, last-10-seconds ticks. Wrong clicks cost **−5s** and reset
  your streak multiplier (up to ×4).
- **Hints that behave**: 3 per scene, −150 pts, pulsing rings home in on one
  hidden spot. Time-out reveals the survivors in dashed red.
- **Progression**: scenes unlock in order, ★★★ ratings and unlocks persist,
  campaign-clear trophy card, pause / restart / scene select, full keyboard
  (H hint · P pause · R restart · M sound), WebAudio synth SFX — no assets,
  no network, plays offline from its own files.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Or serve `game/` with any static file server and open `game/index.html`.

## Layout

- `game/index.html` — page, HUD chips (still-hidden counter, found, score,
  streak, clock), time bar, overlays.
- `game/src/scenes.js` — the three scenes and their difference lists; one
  drawing routine per scene renders both panels.
- `game/src/main.js` — rules, timer, streaks, hints, markers, particles,
  mirror cursor, win/lose/pause cards, screenshot staging (`?shot=…`).
- `game/src/audio.js` — WebAudio synth (find chimes, miss thud, win arpeggio).
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` with the vendored make.fun library.
- `screenshots/` — real renders of the game (play, market, observatory, win).
