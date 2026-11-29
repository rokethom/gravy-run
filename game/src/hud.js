// hud.js — what the player needs at a glance and nothing else: score and the chain that feeds it,
// the metres left to the gate, the feathers in hand, the dash meter, and the stage the run is in.
// Each corner holds one idea, so the eye never has to hunt for a number mid-jump.

import { VIEW, ESCAPE_METRES, CHASE, STAGES } from './config.js';
import { metresOf } from './world.js';
import { drawFeather } from './art-turkey.js';
import { COMBO, comboPressure, multLabel } from './combo.js';

function panel(g, x, y, w, h, alpha = 0.55) {
  g.fillStyle = `rgba(28, 18, 10, ${alpha})`;
  g.beginPath();
  g.roundRect(x, y, w, h, 14);
  g.fill();
  g.strokeStyle = 'rgba(255, 226, 176, 0.35)';
  g.lineWidth = 2;
  g.stroke();
}

function meter(g, x, y, w, h, fraction, colour, radius = 4) {
  g.fillStyle = 'rgba(255, 255, 255, 0.16)';
  g.beginPath();
  g.roundRect(x, y, w, h, radius);
  g.fill();
  if (fraction <= 0) return;
  g.fillStyle = colour;
  g.beginPath();
  g.roundRect(x, y, Math.max(radius * 2, w * Math.min(1, fraction)), h, radius);
  g.fill();
}

function scoreBlock(g, state) {
  const { bird, score, combo } = state;
  panel(g, 24, 22, 268, 78);

  g.textAlign = 'left';
  g.fillStyle = '#ffe6b8';
  g.font = 'bold 14px Georgia, serif';
  g.fillText('SCORE', 44, 46);
  g.fillStyle = '#fff8e6';
  g.font = 'bold 34px Georgia, serif';
  g.fillText(String(Math.floor(score)).padStart(5, '0'), 44, 80);

  // The chain: its multiplier, the count behind it, and the bar that says how long it forgives a
  // quiet stretch. It drains from full to empty, so the player watches the window close.
  const mult = combo ? combo.mult : 1;
  const pressure = combo ? comboPressure(combo) : 0;
  const hot = Boolean(combo && combo.streak > 0);
  g.textAlign = 'right';
  g.fillStyle = hot ? '#ffd15c' : 'rgba(255, 230, 184, 0.45)';
  g.font = 'bold 26px Georgia, serif';
  g.fillText(multLabel(mult), 272, 58);
  g.fillStyle = 'rgba(255, 230, 184, 0.55)';
  g.font = 'bold 11px Georgia, serif';
  g.fillText(hot ? `${combo.streak} IN A ROW` : 'NO CHAIN', 272, 74);

  const chainColour = pressure > 0.92 ? '#ff8a5c' : pressure > 0.7 ? '#ffd15c' : '#b7e07a';
  meter(g, 214, 84, 58, 7, hot ? 1 - pressure : 0, chainColour, 3);

  // Feathers left, across the bottom of the panel.
  for (let i = 0; i < 3; i += 1) drawFeather(g, 44 + i * 26, 118, i < bird.lives);
}

function freedomBlock(g, state) {
  const { bird, farmer } = state;
  const metres = Math.min(ESCAPE_METRES, metresOf(bird));
  const left = Math.max(0, ESCAPE_METRES - metres);

  panel(g, VIEW.w - 404, 22, 380, 78);
  g.textAlign = 'right';
  g.fillStyle = '#ffe6b8';
  g.font = 'bold 14px Georgia, serif';
  g.fillText('TO FREEDOM', VIEW.w - 44, 46);
  g.fillStyle = '#fff8e6';
  g.font = 'bold 32px Georgia, serif';
  g.fillText(`${Math.ceil(left)} m`, VIEW.w - 44, 80);

  const barX = VIEW.w - 384;
  const barW = 340;
  const progress = metres / ESCAPE_METRES;
  const grad = g.createLinearGradient(barX, 0, barX + barW, 0);
  grad.addColorStop(0, '#ffd15c');
  grad.addColorStop(1, '#ff8a3d');
  g.fillStyle = 'rgba(255, 255, 255, 0.18)';
  g.beginPath();
  g.roundRect(barX, 56, barW, 8, 4);
  g.fill();
  g.fillStyle = grad;
  g.beginPath();
  g.roundRect(barX, 56, Math.max(6, barW * progress), 8, 4);
  g.fill();

  // Where the stages fall on that road: two notches the turkey has to pass.
  for (const stage of STAGES.slice(1)) {
    const at = barX + barW * (stage.from / ESCAPE_METRES);
    g.fillStyle = metres >= stage.from ? 'rgba(255, 248, 230, 0.9)' : 'rgba(28, 18, 10, 0.7)';
    g.fillRect(at - 1.5, 53, 3, 14);
  }

  // The farmer's gap: a red line that grows as he closes, and the words that go with it.
  const chase = Math.min(1, farmer.gap / CHASE.gapCap);
  meter(g, barX, 70, barW, 5, chase, chase < 0.24 ? '#ff5c3c' : 'rgba(200, 53, 42, 0.85)', 2);

  if (farmer.gap < 210) {
    const pulse = 0.55 + Math.sin(Date.now() / 120) * 0.35;
    g.fillStyle = `rgba(200, 40, 30, ${pulse})`;
    g.font = 'bold 26px Georgia, serif';
    g.textAlign = 'center';
    g.fillText('THE FARMER IS RIGHT BEHIND YOU — DASH!', VIEW.w / 2, 140);
  }
}

function staminaBlock(g, state) {
  const bird = state.bird;
  const staminaW = 220;
  panel(g, 24, VIEW.h - 78, 250, 54, 0.5);
  g.textAlign = 'left';
  g.fillStyle = '#ffe6b8';
  g.font = 'bold 13px Georgia, serif';
  g.fillText('DASH', 44, VIEW.h - 52);
  meter(g, 44, VIEW.h - 44, staminaW, 12, bird.stamina / 100, bird.stamina > 25 ? '#7ec8e3' : '#e36a4a', 6);
}

function stageBlock(g, state, metres) {
  const stage = STAGES[state.stageIndex] ?? STAGES[0];
  g.globalAlpha = 0.88;
  g.fillStyle = 'rgba(28, 18, 10, 0.55)';
  g.beginPath();
  g.roundRect(VIEW.w / 2 - 128, VIEW.h - 62, 256, 40, 20);
  g.fill();
  g.fillStyle = '#ffe6b8';
  g.font = 'bold 15px Georgia, serif';
  g.textAlign = 'center';
  g.fillText(`${stage.name}  ·  ${Math.floor(metres)} M`, VIEW.w / 2, VIEW.h - 36);
  g.globalAlpha = 1;
}

function bannerBlock(g, banner) {
  if (!banner || banner.age >= 3.2) return;
  const life = banner.age;
  const alpha = life < 0.35 ? life / 0.35 : life > 2.6 ? Math.max(0, (3.2 - life) / 0.6) : 1;
  g.globalAlpha = alpha;
  g.fillStyle = 'rgba(24, 14, 8, 0.72)';
  g.beginPath();
  g.roundRect(VIEW.w / 2 - 320, 182, 640, 104, 16);
  g.fill();
  g.strokeStyle = 'rgba(255, 209, 92, 0.7)';
  g.lineWidth = 3;
  g.stroke();
  g.fillStyle = '#ffd15c';
  g.font = 'bold 40px Georgia, serif';
  g.textAlign = 'center';
  g.fillText(banner.text, VIEW.w / 2, 230);
  g.fillStyle = '#f4e3c4';
  g.font = 'italic 20px Georgia, serif';
  g.fillText(banner.sub, VIEW.w / 2, 262);
  g.globalAlpha = 1;
}

export function drawHud(g, state) {
  const metres = Math.min(ESCAPE_METRES, metresOf(state.bird));
  scoreBlock(g, state);
  freedomBlock(g, state);
  staminaBlock(g, state);
  stageBlock(g, state, metres);
  bannerBlock(g, state.banner);

  // Controls hint, bottom right, fades out after the first stretch.
  if (metres < 120) {
    g.globalAlpha = Math.min(1, (120 - metres) / 40) * 0.9;
    g.fillStyle = 'rgba(255, 248, 230, 0.85)';
    g.font = '17px Georgia, serif';
    g.textAlign = 'right';
    g.fillText('SPACE / CLICK jump   ·   S duck & hide   ·   SHIFT dash', VIEW.w - 30, VIEW.h - 34);
    g.globalAlpha = 1;
  }

  // The chain breaking is the one loss the player should feel in the corner of their eye.
  if (state.combo && state.combo.loseFlash > 0) {
    g.globalAlpha = state.combo.loseFlash * 0.75;
    g.fillStyle = '#ff5c3c';
    g.font = 'bold 19px Georgia, serif';
    g.textAlign = 'left';
    g.fillText(`CHAIN BROKEN (${state.combo.lostStreak})`, 44, 148);
    g.globalAlpha = 1;
  }

  // A fresh multiplier gets its moment in the middle of the screen, small and gold.
  if (state.combo && state.combo.flash > 0.9 && state.combo.mult > 1) {
    g.globalAlpha = (state.combo.flash - 0.9) * 8;
    g.fillStyle = '#ffd15c';
    g.font = 'bold 22px Georgia, serif';
    g.textAlign = 'center';
    g.fillText(`${multLabel(state.combo.mult)} SCORE`, VIEW.w / 2, 166);
    g.globalAlpha = 1;
  }
}

export function drawScorePop(g, pops) {
  for (const pop of pops) {
    g.globalAlpha = Math.max(0, 1 - pop.age / 1.1);
    g.fillStyle = pop.colour || '#fff3d0';
    g.font = 'bold 24px Georgia, serif';
    g.textAlign = 'left';
    g.fillText(pop.text, pop.x, pop.y - pop.age * 60);
  }
  g.globalAlpha = 1;
}

/** The line the ending screens print beside the score when a chain was worth talking about. */
export function chainWords(combo) {
  if (!combo || combo.best < COMBO.step) return null;
  const mult = Math.min(COMBO.maxMultiplier, 1 + Math.floor(combo.best / COMBO.step));
  return `longest chain ${combo.best} dodges, up to ${multLabel(mult)}`;
}
