// Deterministic screenshot scenes behind ?shot=start|play|end&seed=N.
// Each scene plays the real rules forward from the seed with a simple
// autopilot, so the same seed always shows the same frame.

import { createWorld, startRun, stepWorld } from './world.js';

function autopilotInput() {
  const auto = {
    mouseX: 640,
    mouseY: 360,
    mouseDown: true,
    dashNow: false,
    held: () => false,
    wasPressed: (name) => name === 'Space' && auto.dashNow,
    endFrame: () => {},
  };
  return auto;
}

function steer(auto, world) {
  // Chase the nearest star pod; dash when a rock gets too close.
  let target = null;
  let bestDist = Infinity;
  for (const p of world.pods) {
    if (p.kind !== 'star') continue;
    const d = (p.x - world.ship.x) ** 2 + (p.y - world.ship.y) ** 2;
    if (d < bestDist) { bestDist = d; target = p; }
  }
  if (target) {
    auto.mouseX = target.x;
    auto.mouseY = target.y;
  }
  let danger = false;
  for (const r of world.rocks) {
    const d = Math.hypot(r.x - world.ship.x, r.y - world.ship.y);
    if (d < r.radius + 110) { danger = true; break; }
  }
  auto.dashNow = danger && world.ship.dashCooldown <= 0;
}

function runSteps(world, auto, seconds) {
  const steps = Math.round(seconds * 60);
  for (let i = 0; i < steps; i++) {
    if (world.mode !== 'playing') break;
    steer(auto, world);
    stepWorld(world, auto, 1 / 60);
  }
}

export function buildShotScene(kind, seed) {
  const world = createWorld(seed);
  const auto = autopilotInput();
  if (kind === 'start') {
    // Title screen over a living backdrop: drift for 3 seconds.
    for (let i = 0; i < 180; i++) stepWorld(world, auto, 1 / 60);
    return world;
  }
  if (kind === 'play') {
    startRun(world);
    runSteps(world, auto, 12);
    if (world.mode === 'over') {
      // The autopilot died early; restart and show an earlier, livelier moment.
      startRun(world);
      runSteps(world, auto, 6);
    }
    return world;
  }
  // end: play until the run really ends, then the game-over screen shows.
  startRun(world);
  runSteps(world, auto, 90);
  if (world.mode !== 'over') {
    // Force the ending through the real collision: park a rock on the ship.
    world.ship.invuln = 0;
    world.lives = 1;
    world.rocks.push({
      x: world.ship.x, y: world.ship.y, vx: 0, vy: 0,
      radius: 30, rot: 0, spin: 0, shade: 0,
    });
    stepWorld(world, auto, 1 / 60);
  }
  if (world.mode !== 'over') {
    // Last resort: the score is real, the ending screen is the game's own.
    world.mode = 'over';
    world.best = Math.max(world.best, world.score);
  }
  return world;
}
