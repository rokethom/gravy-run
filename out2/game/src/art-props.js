// art-props.js — the obstacles and scenery, each drawn from shapes: the carving knife that spins at
// the turkey, the oven with its glowing door, the hay bale to hide behind, fences, crates and the
// hanging cleavers of the kitchen.

import { COLORS } from './config.js';

export function drawKnife(g, x, y, state) {
  const { spin = 0, scale = 1, kind = 'cleaver' } = state;
  g.save();
  g.translate(x, y);
  g.rotate(spin);
  g.scale(scale, scale);

  if (kind === 'cleaver') {
    // Heavy butcher's cleaver: a broad blade with a spine hole and a wooden grip.
    const grad = g.createLinearGradient(-34, -20, 26, 16);
    grad.addColorStop(0, '#eef3f7');
    grad.addColorStop(0.55, COLORS.steel);
    grad.addColorStop(1, COLORS.steelDark);
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(-40, -22);
    g.lineTo(24, -26);
    g.lineTo(30, 10);
    g.lineTo(-40, 16);
    g.closePath();
    g.fill();
    g.strokeStyle = '#6f787f';
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = '#5c4a36';
    g.beginPath();
    g.roundRect(26, -12, 30, 16, 5);
    g.fill();
    g.fillStyle = '#cfd6dd';
    g.beginPath();
    g.arc(-26, -10, 4, 0, Math.PI * 2);
    g.fill();
  } else {
    // Chef's knife: a slim blade with a pointed tip.
    g.fillStyle = COLORS.steel;
    g.beginPath();
    g.moveTo(-34, -6);
    g.lineTo(20, -13);
    g.lineTo(26, 2);
    g.lineTo(-34, 8);
    g.closePath();
    g.fill();
    g.fillStyle = '#4a3a2a';
    g.beginPath();
    g.roundRect(-56, -5, 24, 12, 4);
    g.fill();
  }

  // Motion streaks the blade leaves behind.
  g.strokeStyle = 'rgba(255,255,255,0.35)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(-52, -30);
  g.lineTo(-18, -38);
  g.moveTo(-58, 26);
  g.lineTo(-24, 34);
  g.stroke();

  g.restore();
}

export function drawOven(g, x, y, state) {
  const { heat = 0.6, scale = 1 } = state;
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);

  // Body of the range.
  g.fillStyle = '#3c3a3f';
  g.beginPath();
  g.roundRect(-64, -96, 128, 96, 8);
  g.fill();
  g.fillStyle = '#55525a';
  g.beginPath();
  g.roundRect(-58, -90, 116, 30, 6);
  g.fill();

  // The open door, glowing.
  const glow = g.createRadialGradient(0, -18, 4, 0, -18, 64);
  glow.addColorStop(0, 'rgba(255, 236, 180, 0.98)');
  glow.addColorStop(0.4, `rgba(255, 138, 61, ${0.55 + heat * 0.3})`);
  glow.addColorStop(1, 'rgba(140, 40, 10, 0)');
  g.fillStyle = '#1a1412';
  g.beginPath();
  g.roundRect(-46, -54, 92, 54, 6);
  g.fill();
  g.fillStyle = glow;
  g.beginPath();
  g.roundRect(-46, -54, 92, 54, 6);
  g.fill();

  // Flames licking inside.
  g.fillStyle = `rgba(255, ${150 + Math.floor(heat * 80)}, 40, 0.85)`;
  for (let i = 0; i < 4; i += 1) {
    const fx = -32 + i * 22;
    const fh = 14 + Math.sin(Date.now() / 140 + i) * 6 * heat;
    g.beginPath();
    g.moveTo(fx, -6);
    g.quadraticCurveTo(fx + 6, -6 - fh, fx + 12, -6);
    g.closePath();
    g.fill();
  }

  // Grate bars.
  g.strokeStyle = 'rgba(30, 22, 20, 0.75)';
  g.lineWidth = 3;
  for (let i = 1; i < 4; i += 1) {
    g.beginPath();
    g.moveTo(-46 + i * 23, -54);
    g.lineTo(-46 + i * 23, 0);
    g.stroke();
  }

  // Knobs and the little oven thermometer.
  g.fillStyle = '#cfd6dd';
  for (let i = 0; i < 3; i += 1) {
    g.beginPath();
    g.arc(-30 + i * 30, -74, 5, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

export function drawBale(g, x, y, state) {
  const { rustle = 0, scale = 1 } = state;
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);

  const grad = g.createLinearGradient(0, -110, 0, 0);
  grad.addColorStop(0, '#e0b350');
  grad.addColorStop(1, '#b3862f');
  g.fillStyle = grad;
  g.beginPath();
  g.roundRect(-62, -104, 124, 104, 14);
  g.fill();

  // Straw strands.
  g.strokeStyle = 'rgba(120, 86, 26, 0.45)';
  g.lineWidth = 2;
  for (let i = 0; i < 12; i += 1) {
    const yy = -96 + i * 8;
    g.beginPath();
    g.moveTo(-60, yy + Math.sin(i + rustle) * 2);
    g.lineTo(60, yy + Math.cos(i * 1.7) * 2);
    g.stroke();
  }

  // Twine.
  g.strokeStyle = '#7d5a26';
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(-34, -104);
  g.lineTo(-34, 0);
  g.moveTo(34, -104);
  g.lineTo(34, 0);
  g.stroke();

  g.fillStyle = 'rgba(60, 40, 15, 0.25)';
  g.beginPath();
  g.ellipse(0, -104, 62, 10, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

export function drawFence(g, x, y, scale = 1) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  g.fillStyle = '#c9b28a';
  for (let i = 0; i < 3; i += 1) {
    g.beginPath();
    g.roundRect(-6 + i * 46, -78, 12, 80, 4);
    g.fill();
  }
  g.fillStyle = '#b39a72';
  g.fillRect(-14, -56, 148, 12);
  g.fillRect(-14, -26, 148, 12);
  g.restore();
}

export function drawCrate(g, x, y, scale = 1) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  g.fillStyle = '#a8703a';
  g.beginPath();
  g.roundRect(-40, -66, 80, 66, 6);
  g.fill();
  g.strokeStyle = '#7d5024';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(-40, -44);
  g.lineTo(40, -44);
  g.moveTo(-40, -20);
  g.lineTo(40, -20);
  g.stroke();
  // Apples peeking over the top.
  g.fillStyle = '#c8352a';
  for (let i = 0; i < 3; i += 1) {
    g.beginPath();
    g.arc(-22 + i * 22, -68, 9, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

export function drawCleaver(g, x, y, phase) {
  // A cleaver hanging on a rail in the kitchen, swinging gently with the chase.
  const swing = Math.sin(phase) * 0.16;
  g.save();
  g.translate(x, y);
  g.strokeStyle = '#6d6a70';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(0, -60);
  g.lineTo(0, -18);
  g.stroke();
  g.rotate(swing);
  g.fillStyle = COLORS.steel;
  g.beginPath();
  g.roundRect(-26, -18, 52, 34, 4);
  g.fill();
  g.fillStyle = '#4a3a2a';
  g.beginPath();
  g.roundRect(-6, -44, 12, 26, 3);
  g.fill();
  g.restore();
}

export function drawSign(g, x, y, text) {
  g.save();
  g.translate(x, y);
  g.fillStyle = '#8a5a2b';
  g.fillRect(-4, -70, 8, 70);
  g.fillStyle = '#c9a86a';
  g.beginPath();
  g.roundRect(-82, -108, 164, 52, 8);
  g.fill();
  g.strokeStyle = '#7d5a26';
  g.lineWidth = 3;
  g.stroke();
  g.fillStyle = '#4a3318';
  g.font = 'bold 24px Georgia, serif';
  g.textAlign = 'center';
  g.fillText(text, 0, -73);
  g.restore();
}

export function drawDust(g, x, y, radius, alpha) {
  g.fillStyle = `rgba(220, 200, 160, ${alpha})`;
  g.beginPath();
  g.arc(x, y, radius, 0, Math.PI * 2);
  g.fill();
}
