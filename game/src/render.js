// Everything the player sees: starfield, ship, rocks, pods, particles,
// the HUD (score top centre, lives top left, wave top right) and the
// title / pause / game-over screens. No rules here — world.js owns those.

import { VIEW_W, VIEW_H } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawStar(ctx, x, y, radius, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = colour;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4 - Math.PI / 2;
    const r = i % 2 === 0 ? radius : radius * 0.38;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHeart(ctx, x, y, size, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.6);
  ctx.bezierCurveTo(-size, -size * 0.2, -size * 0.45, -size, 0, -size * 0.35);
  ctx.bezierCurveTo(size * 0.45, -size, size, -size * 0.2, 0, size * 0.6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawRock(ctx, rock) {
  ctx.save();
  ctx.translate(rock.x, rock.y);
  ctx.rotate(rock.rot);
  const shades = ['#8a8f9e', '#6f7482', '#a8adb9'];
  ctx.fillStyle = shades[rock.shade];
  ctx.strokeStyle = '#3a3f4d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  const points = 9;
  for (let i = 0; i < points; i++) {
    const angle = (i / points) * Math.PI * 2;
    const wobble = 1 + 0.16 * Math.sin(angle * 3 + rock.radius);
    const r = rock.radius * wobble;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Craters.
  ctx.fillStyle = 'rgba(40,44,58,0.55)';
  ctx.beginPath();
  ctx.arc(-rock.radius * 0.3, -rock.radius * 0.15, rock.radius * 0.22, 0, Math.PI * 2);
  ctx.arc(rock.radius * 0.35, rock.radius * 0.3, rock.radius * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawShip(ctx, ship, time) {
  ctx.save();
  ctx.translate(ship.x, ship.y);
  const blink = ship.invuln > 0 && Math.floor(time * 10) % 2 === 0;
  ctx.globalAlpha = blink ? 0.35 : 1;
  ctx.rotate(ship.angle + Math.PI / 2);
  // Engine flame.
  if (ship.thrust > 0) {
    const flame = 16 + Math.sin(time * 34) * 6;
    ctx.fillStyle = '#ff9d2e';
    ctx.beginPath();
    ctx.moveTo(-8, 14);
    ctx.lineTo(0, 14 + flame);
    ctx.lineTo(8, 14);
    ctx.closePath();
    ctx.fill();
  }
  // Hull: a swept courier dart.
  ctx.fillStyle = '#22e6ff';
  ctx.strokeStyle = '#eafcff';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.lineTo(15, 14);
  ctx.lineTo(5, 8);
  ctx.lineTo(0, 12);
  ctx.lineTo(-5, 8);
  ctx.lineTo(-15, 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#0b2a33';
  ctx.beginPath();
  ctx.arc(0, -6, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Shield ring while invulnerable.
  if (ship.invuln > 0) {
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = '#7df9ff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ship.x, ship.y, 32 + Math.sin(time * 6) * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawHud(ctx, world) {
  // Top bar.
  ctx.fillStyle = 'rgba(5,8,22,0.62)';
  ctx.fillRect(0, 0, VIEW_W, 76);
  ctx.strokeStyle = 'rgba(125,249,255,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 76);
  ctx.lineTo(VIEW_W, 76);
  ctx.stroke();

  // Lives, top left: big hearts plus a label.
  ctx.fillStyle = '#ff8fb5';
  ctx.font = 'bold 20px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('LIVES', 28, 26);
  for (let i = 0; i < 4; i++) {
    const x = 42 + i * 42;
    if (i < world.lives) drawHeart(ctx, x, 54, 13, '#ff5d8f');
    else drawHeart(ctx, x, 54, 13, 'rgba(255,93,143,0.18)');
  }

  // Score, top centre: the biggest text on the screen.
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 22px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SCORE', VIEW_W / 2, 24);
  ctx.font = 'bold 46px Arial, sans-serif';
  ctx.fillText(String(world.score), VIEW_W / 2, 56);
  if (world.combo > 1) {
    ctx.fillStyle = '#7df9ff';
    ctx.font = 'bold 20px Arial, sans-serif';
    ctx.fillText(`COMBO x${world.combo}`, VIEW_W / 2, 92);
  }

  // Wave, top right.
  ctx.fillStyle = '#b79cff';
  ctx.font = 'bold 22px Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('WAVE', VIEW_W - 28, 24);
  ctx.font = 'bold 46px Arial, sans-serif';
  ctx.fillText(String(world.wave), VIEW_W - 28, 56);

  // Dash cooldown, bottom left.
  const ready = world.ship.dashCooldown <= 0;
  ctx.textAlign = 'left';
  ctx.fillStyle = ready ? '#7df9ff' : '#5a6b85';
  ctx.font = 'bold 18px Arial, sans-serif';
  ctx.fillText(ready ? 'DASH READY  [SPACE]' : 'DASH CHARGING…', 28, VIEW_H - 24);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  roundRect(ctx, 28, VIEW_H - 46, 150, 10, 5);
  ctx.fill();
  const frac = ready ? 1 : 1 - world.ship.dashCooldown / 2;
  ctx.fillStyle = ready ? '#7df9ff' : '#3f7d8c';
  roundRect(ctx, 28, VIEW_H - 46, 150 * Math.max(0, frac), 10, 5);
  ctx.fill();

  // Wave / hit message under the top bar.
  if (world.messageTimer > 0 && world.message) {
    ctx.globalAlpha = Math.min(1, world.messageTimer);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.message, VIEW_W / 2, 128);
    ctx.globalAlpha = 1;
  }
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(4,6,18,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7df9ff';
  ctx.font = 'bold 84px Arial, sans-serif';
  ctx.fillText('STARLIGHT', VIEW_W / 2, 240);
  ctx.fillStyle = '#ffd94a';
  ctx.fillText('COURIER', VIEW_W / 2, 330);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px Arial, sans-serif';
  ctx.fillText('Collect the star cargo. Dodge the rocks. Survive the waves.', VIEW_W / 2, 392);
  ctx.font = '22px Arial, sans-serif';
  ctx.fillStyle = '#c9d6ff';
  ctx.fillText('Move: WASD / arrows or hold the mouse  •  Dash: Space  •  Pause: P', VIEW_W / 2, 448);
  const pulse = 0.85 + 0.15 * Math.sin(world.time * 4);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 32px Arial, sans-serif';
  ctx.fillText('PRESS ENTER OR CLICK TO LAUNCH', VIEW_W / 2, 530);
  ctx.globalAlpha = 1;
  if (world.best > 0) {
    ctx.fillStyle = '#7df9ff';
    ctx.font = 'bold 22px Arial, sans-serif';
    ctx.fillText(`BEST SCORE: ${world.best}`, VIEW_W / 2, 580);
  }
  ctx.fillStyle = '#8b98b8';
  ctx.font = '18px Arial, sans-serif';
  ctx.fillText('An original arcade game — no network, no copies.', VIEW_W / 2, 668);
}

function drawGameOver(ctx, world) {
  ctx.fillStyle = 'rgba(10,4,10,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff6b6b';
  ctx.font = 'bold 78px Arial, sans-serif';
  ctx.fillText('MISSION OVER', VIEW_W / 2, 250);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px Arial, sans-serif';
  ctx.fillText('FINAL SCORE', VIEW_W / 2, 330);
  ctx.fillStyle = '#ffd94a';
  ctx.font = 'bold 92px Arial, sans-serif';
  ctx.fillText(String(world.score), VIEW_W / 2, 420);
  ctx.fillStyle = '#b79cff';
  ctx.font = 'bold 28px Arial, sans-serif';
  ctx.fillText(`You reached WAVE ${world.wave}`, VIEW_W / 2, 486);
  const pulse = 0.85 + 0.15 * Math.sin(world.time * 4);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#7df9ff';
  ctx.font = 'bold 32px Arial, sans-serif';
  ctx.fillText('PRESS R OR CLICK TO FLY AGAIN', VIEW_W / 2, 556);
  ctx.globalAlpha = 1;
}

export function drawWorld(ctx, world) {
  ctx.save();
  if (world.shake > 0) {
    const mag = world.shake;
    ctx.translate(Math.sin(world.time * 47) * mag * 0.5, Math.cos(world.time * 53) * mag * 0.5);
  }

  // Deep-space backdrop.
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, '#0a1030');
  sky.addColorStop(0.55, '#141038');
  sky.addColorStop(1, '#070a18');
  ctx.fillStyle = sky;
  ctx.fillRect(-20, -20, VIEW_W + 40, VIEW_H + 40);

  // Soft nebula glows.
  const nebulae = [
    { x: 220, y: 180, r: 260, c: 'rgba(80,60,180,0.20)' },
    { x: 1060, y: 520, r: 300, c: 'rgba(20,120,150,0.18)' },
    { x: 700, y: 90, r: 200, c: 'rgba(180,60,120,0.12)' },
  ];
  for (const n of nebulae) {
    const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
    g.addColorStop(0, n.c);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(n.x - n.r, n.y - n.r, n.r * 2, n.r * 2);
  }

  for (const s of world.stars) {
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(s.twinkle));
    ctx.globalAlpha = tw;
    ctx.fillStyle = '#dfe9ff';
    ctx.fillRect(s.x, s.y, s.size, s.size);
  }
  ctx.globalAlpha = 1;

  // Pods.
  for (const p of world.pods) {
    const bobY = p.y + Math.sin(p.bob) * 5;
    if (p.kind === 'heart') {
      ctx.save();
      ctx.shadowColor = '#ff5d8f';
      ctx.shadowBlur = 18;
      drawHeart(ctx, p.x, bobY, 15, '#ff5d8f');
      ctx.restore();
    } else {
      ctx.save();
      ctx.shadowColor = '#ffd94a';
      ctx.shadowBlur = 20;
      ctx.translate(p.x, bobY);
      ctx.rotate(Math.sin(p.bob * 0.7) * 0.3);
      drawStar(ctx, 0, 0, 17, '#ffd94a');
      ctx.restore();
      ctx.fillStyle = '#fff3c4';
      drawStar(ctx, p.x, bobY, 7, '#fff3c4');
    }
  }

  for (const r of world.rocks) drawRock(ctx, r);

  for (const s of world.sparks) {
    ctx.globalAlpha = Math.max(0, s.life / s.max);
    ctx.fillStyle = s.colour;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  if (world.mode !== 'over') drawShip(ctx, world.ship, world.time);

  ctx.restore();

  drawHud(ctx, world);

  if (world.mode === 'title') drawTitle(ctx, world);
  if (world.mode === 'over') drawGameOver(ctx, world);
  if (world.mode === 'paused') {
    ctx.fillStyle = 'rgba(4,6,18,0.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 64px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', VIEW_W / 2, VIEW_H / 2);
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.fillText('Press P to keep flying', VIEW_W / 2, VIEW_H / 2 + 56);
  }
}
