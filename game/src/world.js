// Starlight Courier rules: one courier ship, star-cargo pods to collect,
// drifting asteroids to dodge, waves that get denser and faster.
// No drawing here — render.js draws whatever this module's state holds.

import { makeRng, range, intIn, pickOne } from './rng.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;

const SHIP_R = 18;
const POD_R = 14;
const MAX_LIVES = 4;

export function createWorld(seed) {
  const rng = makeRng(seed);
  const stars = [];
  for (let i = 0; i < 150; i++) {
    stars.push({
      x: rng() * VIEW_W,
      y: rng() * VIEW_H,
      size: range(rng, 0.6, 2.4),
      twinkle: range(rng, 0, Math.PI * 2),
      speed: range(rng, 4, 18),
    });
  }
  const world = {
    seed,
    rng,
    mode: 'title', // title | playing | paused | over
    time: 0,
    score: 0,
    lives: 3,
    wave: 1,
    combo: 0,
    comboTimer: 0,
    best: 0,
    message: '',
    messageTimer: 0,
    shake: 0,
    stars,
    ship: {
      x: VIEW_W / 2,
      y: VIEW_H / 2 + 90,
      vx: 0,
      vy: 0,
      angle: -Math.PI / 2,
      invuln: 0,
      dashLeft: 0,
      dashCooldown: 0,
      thrust: 0,
    },
    pods: [],
    rocks: [],
    sparks: [],
    podTimer: 0,
    heartTimer: 26,
  };
  // A lively backdrop behind the title screen.
  for (let i = 0; i < 5; i++) spawnPod(world, true);
  for (let i = 0; i < 6; i++) spawnRock(world, true);
  return world;
}

export function startRun(world) {
  world.mode = 'playing';
  world.time = 0;
  world.score = 0;
  world.lives = 3;
  world.wave = 1;
  world.combo = 0;
  world.comboTimer = 0;
  world.message = 'WAVE 1 — COLLECT THE STAR CARGO';
  world.messageTimer = 2.4;
  world.pods = [];
  world.rocks = [];
  world.sparks = [];
  world.ship.x = VIEW_W / 2;
  world.ship.y = VIEW_H / 2 + 90;
  world.ship.vx = 0;
  world.ship.vy = 0;
  world.ship.angle = -Math.PI / 2;
  world.ship.invuln = 1;
  world.ship.dashLeft = 0;
  world.ship.dashCooldown = 0;
  world.podTimer = 0;
  world.heartTimer = 26;
  for (let i = 0; i < 5; i++) spawnPod(world, true);
  for (let i = 0; i < 4; i++) spawnRock(world, true);
}

function spawnPod(world, anywhere) {
  const rng = world.rng;
  const margin = 70;
  const pod = {
    x: anywhere ? range(rng, margin, VIEW_W - margin) : pickOne(rng, [range(rng, margin, VIEW_W - margin), range(rng, 0, 1) < 0.5 ? margin : VIEW_W - margin]),
    y: anywhere ? range(rng, 110, VIEW_H - margin) : range(rng, 110, VIEW_H - margin),
    kind: 'star',
    bob: range(rng, 0, Math.PI * 2),
    spin: range(rng, -1.2, 1.2),
    age: 0,
  };
  // Keep the first pods away from the ship so the run opens fairly.
  if (!anywhere) {
    const dx = pod.x - world.ship.x;
    const dy = pod.y - world.ship.y;
    if (dx * dx + dy * dy < 180 * 180) pod.x = VIEW_W - pod.x;
  }
  world.pods.push(pod);
}

function spawnHeart(world) {
  const rng = world.rng;
  world.pods.push({
    x: range(rng, 80, VIEW_W - 80),
    y: range(rng, 130, VIEW_H - 80),
    kind: 'heart',
    bob: 0,
    spin: 0,
    age: 0,
  });
}

function spawnRock(world, anywhere) {
  const rng = world.rng;
  const wave = world.wave;
  const edge = intIn(rng, 0, 3);
  let x, y;
  if (anywhere) {
    x = range(rng, 60, VIEW_W - 60);
    y = range(rng, 100, VIEW_H - 60);
  } else if (edge === 0) { x = range(rng, 0, VIEW_W); y = -50; }
  else if (edge === 1) { x = range(rng, 0, VIEW_W); y = VIEW_H + 50; }
  else if (edge === 2) { x = -50; y = range(rng, 0, VIEW_H); }
  else { x = VIEW_W + 50; y = range(rng, 0, VIEW_H); }
  const speed = range(rng, 42, 95) + wave * 9;
  const heading = Math.atan2(world.ship.y - y, world.ship.x - x) + range(rng, -0.9, 0.9);
  world.rocks.push({
    x,
    y,
    vx: Math.cos(heading) * speed,
    vy: Math.sin(heading) * speed,
    radius: range(rng, 17, 40),
    rot: range(rng, 0, Math.PI * 2),
    spin: range(rng, -1.4, 1.4),
    shade: intIn(rng, 0, 2),
  });
}

function burst(world, x, y, colour, count, speed) {
  for (let i = 0; i < count; i++) {
    const a = world.rng() * Math.PI * 2;
    const v = range(world.rng, speed * 0.3, speed);
    world.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: range(world.rng, 0.35, 0.8), max: 0.8, colour, size: range(world.rng, 2, 5) });
  }
}

function waveTarget(world) {
  return Math.min(5 + world.wave * 2, 26);
}

export function stepWorld(world, input, dt) {
  const ship = world.ship;
  // The starfield always drifts, even on the title screen.
  for (const s of world.stars) {
    s.y += s.speed * dt;
    s.twinkle += dt * 2;
    if (s.y > VIEW_H + 4) { s.y = -4; s.x = world.rng() * VIEW_W; }
  }
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt * 30);
  if (world.messageTimer > 0) world.messageTimer -= dt;

  if (world.mode === 'title') {
    for (const p of world.pods) { p.bob += dt; p.age += dt; }
    for (const r of world.rocks) {
      r.x += r.vx * dt * 0.4;
      r.y += r.vy * dt * 0.4;
      r.rot += r.spin * dt * 0.4;
      if (r.x < -70) r.x = VIEW_W + 60;
      if (r.x > VIEW_W + 70) r.x = -60;
      if (r.y < -70) r.y = VIEW_H + 60;
      if (r.y > VIEW_H + 70) r.y = -60;
    }
    ship.y = VIEW_H / 2 + 90 + Math.sin(world.time * 1.4) * 8;
    world.time += dt;
    return;
  }
  if (world.mode !== 'playing') {
    for (const s of world.sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; }
    world.sparks = world.sparks.filter((s) => s.life > 0);
    return;
  }

  world.time += dt;
  if (world.comboTimer > 0) {
    world.comboTimer -= dt;
    if (world.comboTimer <= 0) world.combo = 0;
  }

  // Waves: every 18 seconds the run gets harder and pays a bonus.
  const waveNow = 1 + Math.floor(world.time / 18);
  if (waveNow !== world.wave) {
    world.wave = waveNow;
    world.score += 50;
    world.message = `WAVE ${world.wave} — FASTER ROCKS!  +50`;
    world.messageTimer = 2.2;
    burst(world, ship.x, ship.y, '#7df9ff', 26, 260);
  }

  // Steering: keys push, held mouse pulls the ship toward the pointer.
  let ax = 0;
  let ay = 0;
  if (input.held('ArrowLeft') || input.held('a')) ax -= 1;
  if (input.held('ArrowRight') || input.held('d')) ax += 1;
  if (input.held('ArrowUp') || input.held('w')) ay -= 1;
  if (input.held('ArrowDown') || input.held('s')) ay += 1;
  if (input.mouseDown) {
    const dx = input.mouseX - ship.x;
    const dy = input.mouseY - ship.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 12) { ax += (dx / dist) * 1.4; ay += (dy / dist) * 1.4; }
  }
  const len = Math.hypot(ax, ay);
  if (len > 0.01) {
    ax /= len;
    ay /= len;
    ship.angle = Math.atan2(ay, ax);
    ship.thrust = 1;
  } else {
    ship.thrust = 0;
  }

  // Dash: a short burst on Space, then a cooldown.
  if (ship.dashCooldown > 0) ship.dashCooldown -= dt;
  if (input.wasPressed('Space') && ship.dashCooldown <= 0 && ship.dashLeft <= 0) {
    ship.dashLeft = 0.18;
    ship.dashCooldown = 2;
    burst(world, ship.x, ship.y, '#7df9ff', 12, 180);
  }
  const accel = ship.dashLeft > 0 ? 3400 : 1500;
  if (ship.dashLeft > 0) ship.dashLeft -= dt;
  ship.vx += ax * accel * dt;
  ship.vy += ay * accel * dt;
  const drag = ship.dashLeft > 0 ? 0.4 : 2.4;
  ship.vx -= ship.vx * drag * dt;
  ship.vy -= ship.vy * drag * dt;
  const topSpeed = ship.dashLeft > 0 ? 880 : 430;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > topSpeed) {
    ship.vx = (ship.vx / speed) * topSpeed;
    ship.vy = (ship.vy / speed) * topSpeed;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  if (ship.x < SHIP_R) { ship.x = SHIP_R; ship.vx = Math.abs(ship.vx) * 0.4; }
  if (ship.x > VIEW_W - SHIP_R) { ship.x = VIEW_W - SHIP_R; ship.vx = -Math.abs(ship.vx) * 0.4; }
  if (ship.y < 84) { ship.y = 84; ship.vy = Math.abs(ship.vy) * 0.4; }
  if (ship.y > VIEW_H - SHIP_R) { ship.y = VIEW_H - SHIP_R; ship.vy = -Math.abs(ship.vy) * 0.4; }
  if (ship.invuln > 0) ship.invuln -= dt;

  // Keep the field stocked.
  world.podTimer -= dt;
  if (world.pods.filter((p) => p.kind === 'star').length < 6 && world.podTimer <= 0) {
    spawnPod(world, false);
    world.podTimer = 0.6;
  }
  world.heartTimer -= dt;
  if (world.heartTimer <= 0) {
    spawnHeart(world);
    world.heartTimer = 26;
  }
  if (world.rocks.length < waveTarget(world)) spawnRock(world, false);

  for (const p of world.pods) { p.bob += dt * 2; p.age += dt; }
  for (const r of world.rocks) {
    r.x += r.vx * dt;
    r.y += r.vy * dt;
    r.rot += r.spin * dt;
    if (r.x < -70 || r.x > VIEW_W + 70 || r.y < -70 || r.y > VIEW_H + 70) {
      // A rock that left the field comes back from the far side, fresh.
      const fresh = world.rocks.indexOf(r);
      world.rocks.splice(fresh, 1);
      spawnRock(world, false);
    }
  }

  // Collecting a pod: points grow with the combo, hearts heal.
  for (let i = world.pods.length - 1; i >= 0; i--) {
    const p = world.pods[i];
    const dx = p.x - ship.x;
    const dy = p.y - ship.y;
    const reach = SHIP_R + POD_R + 8;
    if (dx * dx + dy * dy < reach * reach) {
      world.pods.splice(i, 1);
      if (p.kind === 'heart') {
        world.lives = Math.min(MAX_LIVES, world.lives + 1);
        world.message = '+1 LIFE';
        world.messageTimer = 1.6;
        burst(world, p.x, p.y, '#ff7fb0', 20, 220);
      } else {
        world.combo = Math.min(5, world.combo + 1);
        world.comboTimer = 3;
        const gained = 10 * world.combo;
        world.score += gained;
        burst(world, p.x, p.y, '#ffd94a', 16, 240);
      }
    }
  }

  // Hitting a rock: lose a life, brief shield, screen shake.
  if (ship.invuln <= 0) {
    for (let i = 0; i < world.rocks.length; i++) {
      const r = world.rocks[i];
      const dx = r.x - ship.x;
      const dy = r.y - ship.y;
      const reach = SHIP_R + r.radius - 6;
      if (dx * dx + dy * dy < reach * reach) {
        world.lives -= 1;
        world.combo = 0;
        ship.invuln = 2;
        world.shake = 14;
        burst(world, ship.x, ship.y, '#ff5d5d', 30, 320);
        world.rocks.splice(i, 1);
        if (world.lives <= 0) {
          world.lives = 0;
          world.mode = 'over';
          world.best = Math.max(world.best, world.score);
          burst(world, ship.x, ship.y, '#7df9ff', 60, 420);
          burst(world, ship.x, ship.y, '#ffd94a', 40, 300);
        } else {
          world.message = `HIT!  ${world.lives} ${world.lives === 1 ? 'LIFE' : 'LIVES'} LEFT`;
          world.messageTimer = 1.8;
        }
        break;
      }
    }
  }

  for (const s of world.sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; }
  world.sparks = world.sparks.filter((s) => s.life > 0);
}
