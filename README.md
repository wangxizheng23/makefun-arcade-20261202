# Starlight Courier

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/wangxizheng23/makefun-arcade-20261202/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/wangxizheng23/makefun-arcade-20261202/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

A small original arcade game for the [make.fun best-arcade-game bounty](https://make.fun/bounty/best-arcade-game-20261201-2000).
You fly a courier ship through a starfield, collect glowing star-cargo
pods for points, and dodge drifting asteroids. Each wave adds more and
faster asteroids. You have 3 lives; a hit costs one life and a short
shield. The run ends when your lives run out.

## Controls

- Move: WASD or arrow keys. The ship also drifts toward the mouse
  pointer while the mouse button is held.
- Dash: Space (short burst of speed, 2 second cooldown).
- Start: Enter or click. Restart after game over: R or click.
- Pause: P.

## Screens

The HUD always shows the score at the top centre, lives in the top
left, and the wave number in the top right. The title screen, the
action, and the game-over screen (with the final score) are all part
of the game.

## Play it locally

```sh
node serve.ts
# open http://localhost:8080
```

## Deterministic screenshots

```sh
# ?shot=start|play|end&seed=1 — same seed, same frame
http://localhost:8080/?shot=start&seed=1
http://localhost:8080/?shot=play&seed=1
http://localhost:8080/?shot=end&seed=1
```

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
# writes out/dossier.json; run it twice and the dossier is identical
```

Everything under `game/` is static files with no network requests.
