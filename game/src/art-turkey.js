// art-turkey.js — the turkey, drawn from shapes: a feathered body, a fan tail that spreads with
// speed, a bobbing head with a red wattle, and legs that run. One function, many moods.

import { COLORS } from './config.js';

function tailFeather(g, angle, length, width, colour) {
  g.save();
  g.rotate(angle);
  g.fillStyle = colour;
  g.beginPath();
  g.ellipse(-length / 2, 0, length / 2, width, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

function leg(g, hipX, hipY, phase, colour) {
  const swing = Math.sin(phase) * 16;
  const lift = Math.max(0, Math.cos(phase)) * 8;
  g.strokeStyle = colour;
  g.lineWidth = 6;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(hipX, hipY);
  g.lineTo(hipX + swing * 0.5, hipY + 16 - lift);
  g.lineTo(hipX + swing, hipY + 30 - lift);
  g.stroke();
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(hipX + swing, hipY + 30 - lift);
  g.lineTo(hipX + swing + 9, hipY + 32 - lift);
  g.moveTo(hipX + swing, hipY + 30 - lift);
  g.lineTo(hipX + swing - 7, hipY + 33 - lift);
  g.stroke();
}

/**
 * Draw the turkey with its feet at (x, y).
 * state: { runPhase, airborne, ducking, dashing, hitFlash, hurtBlink, featherCount, facing, fan }
 */
export function drawTurkey(g, x, y, state) {
  const { runPhase = 0, airborne = false, ducking = false, dashing = false, hitFlash = 0, hurtBlink = false } = state;
  const scale = ducking ? 0.88 : 1;
  const squash = ducking ? 0.62 : 1;

  g.save();
  g.translate(x, y);
  if (state.facing === -1) g.scale(-1, 1);
  g.scale(scale, 1);

  // A soft shadow keeps the bird on the ground.
  g.fillStyle = 'rgba(30, 18, 8, 0.28)';
  g.beginPath();
  g.ellipse(6, 2, 54, 10, 0, 0, Math.PI * 2);
  g.fill();

  if (hurtBlink) g.globalAlpha = 0.55;

  const bodyY = -56 * squash;
  const bodyH = 40 * squash;
  const lean = dashing ? 0.16 : 0;
  g.rotate(lean);

  // Tail fan: five feathers, spread wider the faster the bird runs.
  const fan = state.fan ?? (dashing ? 1 : 0.6);
  const feathers = COLORS.turkeyTail;
  for (let i = 0; i < 5; i += 1) {
    const spread = (i - 2) * 0.3 * (0.6 + fan * 0.7);
    tailFeather(g, Math.PI + spread, 62 + fan * 12, 15, feathers[i % feathers.length]);
  }

  // Legs first, behind the body.
  const legColour = '#d98a2b';
  if (airborne) {
    leg(g, -14, bodyH * 0.6, Math.PI * 0.35, legColour);
    leg(g, 12, bodyH * 0.6, Math.PI * 0.7, legColour);
  } else {
    leg(g, -14, -bodyH * 0.95, runPhase, legColour);
    leg(g, 12, -bodyH * 0.95, runPhase + Math.PI, legColour);
  }

  // Body.
  const bodyGrad = g.createLinearGradient(-40, bodyY - 40, 40, bodyY + 30);
  bodyGrad.addColorStop(0, COLORS.turkeyWarm);
  bodyGrad.addColorStop(1, COLORS.turkeyBody);
  g.fillStyle = bodyGrad;
  g.beginPath();
  g.ellipse(0, bodyY, 46, bodyH, 0, 0, Math.PI * 2);
  g.fill();

  // Wing, flapping a little with the run.
  g.fillStyle = '#7d5232';
  g.beginPath();
  const flap = airborne ? -0.5 : Math.sin(runPhase) * 0.12;
  g.ellipse(-4, bodyY + 4, 24, 15 * squash, flap, 0, Math.PI * 2);
  g.fill();

  // Neck and head.
  const bob = airborne ? -6 : Math.sin(runPhase * 2) * 3;
  const headX = 34;
  const headY = bodyY - 34 * squash + bob;
  g.strokeStyle = COLORS.turkeyWarm;
  g.lineWidth = 16;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(18, bodyY - 16);
  g.quadraticCurveTo(headX - 8, bodyY - 26, headX, headY + 6);
  g.stroke();

  g.fillStyle = '#b47e4d';
  g.beginPath();
  g.arc(headX, headY, 15, 0, Math.PI * 2);
  g.fill();

  // Snood and wattle: the red bits that make it a turkey.
  g.fillStyle = COLORS.wattle;
  g.beginPath();
  g.ellipse(headX + 4, headY + 15, 5, 10, 0.2, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.ellipse(headX - 2, headY - 13, 4, 7, -0.2, 0, Math.PI * 2);
  g.fill();

  // Beak.
  g.fillStyle = COLORS.beak;
  g.beginPath();
  g.moveTo(headX + 12, headY - 1);
  g.lineTo(headX + 26, headY + 4);
  g.lineTo(headX + 12, headY + 8);
  g.closePath();
  g.fill();

  // Eye, wide when the farmer is close or a knife is coming.
  g.fillStyle = '#1c1208';
  const eyeSize = state.alert ? 4.4 : 3.4;
  g.beginPath();
  g.arc(headX + 6, headY - 4, eyeSize, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#fff';
  g.beginPath();
  g.arc(headX + 7.4, headY - 5.4, 1.4, 0, Math.PI * 2);
  g.fill();

  if (hitFlash > 0) {
    g.globalAlpha = Math.min(0.7, hitFlash);
    g.fillStyle = '#ff4b3a';
    g.beginPath();
    g.ellipse(0, bodyY - 4, 52, bodyH + 8, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

// The little feather icons the HUD shows for remaining lives.
export function drawFeather(g, x, y, filled) {
  g.save();
  g.translate(x, y);
  g.rotate(-0.5);
  g.fillStyle = filled ? '#e8b775' : 'rgba(255,255,255,0.22)';
  g.beginPath();
  g.ellipse(0, 0, 12, 5, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = filled ? '#8a5c33' : 'rgba(255,255,255,0.3)';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(-13, 0);
  g.lineTo(13, 0);
  g.stroke();
  g.restore();
}
