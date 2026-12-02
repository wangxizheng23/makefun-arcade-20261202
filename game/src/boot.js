// Entry point: canvas setup, the frame loop, and the ?shot= scenes.
// Normal play runs on requestAnimationFrame; a ?shot= URL renders one
// deterministic frame and stops.

import { createWorld, startRun, stepWorld, VIEW_W, VIEW_H } from './world.js';
import { drawWorld } from './render.js';
import { makeInput } from './input.js';
import { buildShotScene } from './shots.js';
import { seedFromText } from './rng.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const seed = seedFromText(params.get('seed'));
const shot = params.get('shot');

function fitCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  ctx.setTransform(canvas.width / VIEW_W, 0, 0, canvas.height / VIEW_H, 0, 0);
}

window.addEventListener('resize', fitCanvas);
fitCanvas();

function announce(world) {
  if (!statusLine) return;
  if (world.mode === 'title') statusLine.textContent = 'Starlight Courier. Press Enter to launch.';
  else if (world.mode === 'playing') statusLine.textContent = `Score ${world.score}. Lives ${world.lives}. Wave ${world.wave}.`;
  else if (world.mode === 'over') statusLine.textContent = `Mission over. Final score ${world.score}. Press R to fly again.`;
  else statusLine.textContent = 'Paused.';
}

if (shot === 'start' || shot === 'play' || shot === 'end') {
  const world = buildShotScene(shot, seed);
  drawWorld(ctx, world);
  announce(world);
} else {
  const world = createWorld(seed);
  const input = makeInput(canvas);
  let last = performance.now();

  function frame(now) {
    const dt = Math.min(0.033, Math.max(0.001, (now - last) / 1000));
    last = now;

    if (world.mode === 'title' && (input.wasPressed('Enter') || input.clicked)) {
      startRun(world);
    } else if (world.mode === 'over' && (input.wasPressed('r') || input.wasPressed('R') || input.clicked)) {
      startRun(world);
    } else if (world.mode === 'playing' && input.wasPressed('p')) {
      world.mode = 'paused';
    } else if (world.mode === 'paused' && input.wasPressed('p')) {
      world.mode = 'playing';
    }

    stepWorld(world, input, dt);
    drawWorld(ctx, world);
    announce(world);
    input.endFrame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
