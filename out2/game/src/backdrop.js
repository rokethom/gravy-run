// backdrop.js — everything behind the chase: the sky of the stage, rolling hills, barns and silos in
// the farmyard, apple trees on the orchard road, copper pots and tiled walls in the kitchen. Each
// layer scrolls slower than the ground, which is what sells the speed of the run.

import { VIEW, stageAt, STAGES } from './config.js';
import { mixHex } from './rng.js';
import { drawCrate, drawFence, drawSign, drawCleaver } from './art-props.js';

function drawSky(g, stage, metre) {
  const sky = g.createLinearGradient(0, 0, 0, VIEW.ground);
  sky.addColorStop(0, stage.sky[0]);
  sky.addColorStop(1, stage.sky[1]);
  g.fillStyle = sky;
  g.fillRect(0, 0, VIEW.w, VIEW.ground);

  // A low autumn sun, warm and always ahead of the turkey.
  const sunX = 980 - ((metre * 2) % 220);
  g.fillStyle = 'rgba(255, 240, 200, 0.55)';
  g.beginPath();
  g.arc(sunX, 150, 96, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(255, 250, 226, 0.9)';
  g.beginPath();
  g.arc(sunX, 150, 54, 0, Math.PI * 2);
  g.fill();
}

function drawHills(g, stage, metre, colour, factor, height) {
  const offset = (metre * factor) % 640;
  g.fillStyle = colour;
  g.beginPath();
  g.moveTo(-100, VIEW.ground);
  for (let x = -100; x <= VIEW.w + 100; x += 20) {
    const worldX = x + offset;
    const y = VIEW.ground - height - Math.sin(worldX / 220) * height * 0.5 - Math.cos(worldX / 90) * 10;
    g.lineTo(x, y);
  }
  g.lineTo(VIEW.w + 100, VIEW.ground);
  g.closePath();
  g.fill();
}

function drawClouds(g, metre) {
  const drift = (metre * 3) % 1600;
  g.fillStyle = 'rgba(255, 250, 240, 0.72)';
  for (let i = 0; i < 5; i += 1) {
    const x = ((i * 330 - drift) % 1600 + 1600) % 1600 - 200;
    const y = 70 + (i % 3) * 46;
    g.beginPath();
    g.arc(x, y, 34, 0, Math.PI * 2);
    g.arc(x + 34, y + 8, 26, 0, Math.PI * 2);
    g.arc(x - 32, y + 10, 24, 0, Math.PI * 2);
    g.fill();
  }
}

function drawBarn(g, x, y, scale) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  g.fillStyle = '#9b3427';
  g.beginPath();
  g.roundRect(-90, -120, 180, 120, 4);
  g.fill();
  g.fillStyle = '#7a2a20';
  g.beginPath();
  g.moveTo(-104, -116);
  g.lineTo(0, -190);
  g.lineTo(104, -116);
  g.closePath();
  g.fill();
  g.fillStyle = '#f1e2c4';
  g.fillRect(-34, -82, 68, 82);
  g.strokeStyle = '#9b3427';
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(-34, -82);
  g.lineTo(34, 0);
  g.moveTo(34, -82);
  g.lineTo(-34, 0);
  g.stroke();
  g.restore();
}

function drawSilo(g, x, y, scale) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  g.fillStyle = '#b9b0a0';
  g.beginPath();
  g.roundRect(-32, -210, 64, 210, 8);
  g.fill();
  g.fillStyle = '#8d8577';
  g.beginPath();
  g.ellipse(0, -210, 32, 16, 0, Math.PI, 0);
  g.fill();
  g.restore();
}

function drawAppleTree(g, x, y, scale, hue) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  g.fillStyle = '#6d4a2a';
  g.fillRect(-9, -110, 18, 110);
  g.fillStyle = hue;
  g.beginPath();
  g.arc(0, -140, 58, 0, Math.PI * 2);
  g.arc(-44, -118, 40, 0, Math.PI * 2);
  g.arc(44, -118, 40, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#c8352a';
  for (let i = 0; i < 5; i += 1) {
    g.beginPath();
    g.arc(-30 + i * 16, -140 + (i % 2) * 18, 6, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

function drawKitchenWall(g, metre) {
  // Tiled wall, copper pots and a rail of cleavers hanging over the run.
  g.fillStyle = '#7a5348';
  g.fillRect(0, 0, VIEW.w, VIEW.ground);
  g.strokeStyle = 'rgba(255, 255, 255, 0.06)';
  g.lineWidth = 2;
  const shift = (metre * 6) % 96;
  for (let x = -96; x < VIEW.w + 96; x += 96) {
    g.beginPath();
    g.moveTo(x - shift, 0);
    g.lineTo(x - shift, VIEW.ground);
    g.stroke();
  }
  for (let y = 80; y < VIEW.ground; y += 96) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(VIEW.w, y);
    g.stroke();
  }

  const railShift = (metre * 40) % 420;
  g.strokeStyle = '#3b2b26';
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(0, 120);
  g.lineTo(VIEW.w, 120);
  g.stroke();
  for (let i = -1; i < 5; i += 1) {
    const x = i * 420 - railShift;
    drawCleaver(g, x, 168, metre * 0.6 + i);
  }

  // Copper pans on the wall.
  g.fillStyle = '#b4703a';
  for (let i = 0; i < 4; i += 1) {
    const x = ((i * 320 - (metre * 12) % 320) + 320) % 1320 - 60;
    g.beginPath();
    g.ellipse(x, 300, 34, 30, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#8a5028';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(x, 270);
    g.lineTo(x, 240);
    g.stroke();
  }
}

export function drawBackdrop(g, metre) {
  const { stage } = stageAt(metre);
  drawSky(g, stage, metre);
  if (stage.clouds) drawClouds(g, metre);

  drawHills(g, stage, metre, stage.hill[0], 0.35, 150);
  drawHills(g, stage, metre, stage.hill[1], 0.6, 96);

  const layer = (metre * 60) % 900;
  if (stage.id === 'farmyard') {
    for (let i = -1; i < 3; i += 1) {
      const x = i * 900 - layer;
      drawBarn(g, x, VIEW.ground - 40, 0.9);
      drawSilo(g, x + 320, VIEW.ground - 40, 1);
      drawFence(g, x + 520, VIEW.ground - 30, 1.5);
    }
  } else if (stage.id === 'orchard') {
    for (let i = -1; i < 4; i += 1) {
      const x = i * 700 - layer;
      drawAppleTree(g, x, VIEW.ground - 30, 1.1, i % 2 === 0 ? '#8f9440' : '#a8743a');
      drawAppleTree(g, x + 300, VIEW.ground - 30, 0.8, '#7d8a3a');
    }
  } else {
    drawKitchenWall(g, metre);
  }
}

export function drawGround(g, metre) {
  const { stage } = stageAt(metre);
  g.fillStyle = stage.ground;
  g.fillRect(0, VIEW.ground, VIEW.w, VIEW.h - VIEW.ground);
  g.fillStyle = stage.groundDark;
  g.fillRect(0, VIEW.ground, VIEW.w, 10);

  // Ground markings scroll at full speed, so the run reads as fast.
  const px = metre * 0.9 * 26;
  if (stage.id === 'kitchen') {
    g.fillStyle = 'rgba(30, 20, 18, 0.35)';
    for (let i = 0; i < 22; i += 1) {
      const x = ((i * 120 - px) % 2640 + 2640) % 2640 - 200;
      g.fillRect(x, VIEW.ground + 18, 84, 8);
    }
  } else {
    g.strokeStyle = 'rgba(60, 70, 20, 0.35)';
    g.lineWidth = 3;
    for (let i = 0; i < 40; i += 1) {
      const x = ((i * 64 - px) % 2560 + 2560) % 2560 - 160;
      g.beginPath();
      g.moveTo(x, VIEW.ground + 20 + (i % 3) * 14);
      g.lineTo(x + 10, VIEW.ground + 8 + (i % 3) * 14);
      g.stroke();
    }
  }
}

// The far fence that marks freedom, drawn just past the last metre.
export function drawEscapeGate(g, x, y) {
  drawSign(g, x, y - 150, 'FREEDOM');
  drawFence(g, x - 130, y, 2.2);
  drawFence(g, x + 40, y, 2.2);
  drawCrate(g, x - 210, y, 1.2);
}

export function stageTint(g, metre) {
  const { stage } = stageAt(metre);
  const next = STAGES[STAGES.indexOf(stage) + 1];
  if (!next) return stage.sky[1];
  const span = stage.to - stage.from;
  const local = (metre - stage.from) / span;
  if (local < 0.85) return stage.sky[1];
  return mixHex(stage.sky[1], next.sky[1], (local - 0.85) / 0.15);
}
