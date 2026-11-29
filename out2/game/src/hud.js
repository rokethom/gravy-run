// hud.js — the score, the metres left to freedom, the feather lives and the dash meter, plus the
// shout when the farmer closes in. Everything the player needs, nothing they have to read twice.

import { VIEW, ESCAPE_METRES, CHASE } from './config.js';
import { metresOf } from './world.js';
import { drawFeather } from './art-turkey.js';

function panel(g, x, y, w, h, alpha = 0.55) {
  g.fillStyle = `rgba(28, 18, 10, ${alpha})`;
  g.beginPath();
  g.roundRect(x, y, w, h, 14);
  g.fill();
  g.strokeStyle = 'rgba(255, 226, 176, 0.35)';
  g.lineWidth = 2;
  g.stroke();
}

export function drawHud(g, state) {
  const { bird, farmer, score } = state;
  const metres = Math.min(ESCAPE_METRES, metresOf(bird));
  const left = Math.max(0, ESCAPE_METRES - metres);

  // Score, top left.
  panel(g, 24, 22, 250, 74);
  g.fillStyle = '#ffe6b8';
  g.font = 'bold 15px Georgia, serif';
  g.textAlign = 'left';
  g.fillText('SCORE', 44, 48);
  g.font = 'bold 34px Georgia, serif';
  g.fillStyle = '#fff8e6';
  g.fillText(String(Math.floor(score)).padStart(5, '0'), 44, 82);

  // Feathers left, beside the score.
  for (let i = 0; i < 3; i += 1) drawFeather(g, 214 + i * 24, 40, i < bird.lives);

  // The run to freedom, top right.
  panel(g, VIEW.w - 404, 22, 380, 74);
  g.fillStyle = '#ffe6b8';
  g.font = 'bold 15px Georgia, serif';
  g.textAlign = 'right';
  g.fillText('TO FREEDOM', VIEW.w - 44, 48);
  g.font = 'bold 32px Georgia, serif';
  g.fillStyle = '#fff8e6';
  g.fillText(`${Math.ceil(left)} m`, VIEW.w - 44, 82);

  const barX = VIEW.w - 384;
  const barW = 340;
  g.fillStyle = 'rgba(255, 255, 255, 0.18)';
  g.beginPath();
  g.roundRect(barX, 60, barW, 8, 4);
  g.fill();
  const progress = metres / ESCAPE_METRES;
  const grad = g.createLinearGradient(barX, 0, barX + barW, 0);
  grad.addColorStop(0, '#ffd15c');
  grad.addColorStop(1, '#ff8a3d');
  g.fillStyle = grad;
  g.beginPath();
  g.roundRect(barX, 60, Math.max(4, barW * progress), 8, 4);
  g.fill();

  // The farmer's distance, a thin red line under the bar, and a warning when it runs low.
  const chase = farmer.gap / CHASE.gapCap;
  g.fillStyle = 'rgba(200, 53, 42, 0.85)';
  g.beginPath();
  g.roundRect(barX, 72, Math.max(3, barW * chase), 4, 2);
  g.fill();

  if (farmer.gap < 210) {
    const pulse = 0.55 + Math.sin(Date.now() / 120) * 0.35;
    g.fillStyle = `rgba(200, 40, 30, ${pulse})`;
    g.font = 'bold 26px Georgia, serif';
    g.textAlign = 'center';
    g.fillText('THE FARMER IS RIGHT BEHIND YOU — DASH!', VIEW.w / 2, 138);
  }

  // Dash meter, bottom left.
  const staminaW = 220;
  panel(g, 24, VIEW.h - 78, 250, 54, 0.5);
  g.fillStyle = '#ffe6b8';
  g.font = 'bold 13px Georgia, serif';
  g.textAlign = 'left';
  g.fillText('DASH', 44, VIEW.h - 52);
  g.fillStyle = 'rgba(255,255,255,0.18)';
  g.beginPath();
  g.roundRect(44, VIEW.h - 44, staminaW, 12, 6);
  g.fill();
  g.fillStyle = bird.stamina > 25 ? '#7ec8e3' : '#e36a4a';
  g.beginPath();
  g.roundRect(44, VIEW.h - 44, staminaW * (bird.stamina / 100), 12, 6);
  g.fill();

  // Controls hint, bottom right, fades out after the first stretch.
  if (metres < 120) {
    g.globalAlpha = Math.min(1, (120 - metres) / 40);
    g.fillStyle = 'rgba(255, 248, 230, 0.85)';
    g.font = '17px Georgia, serif';
    g.textAlign = 'right';
    g.fillText('SPACE / CLICK jump   ·   S duck & hide   ·   SHIFT dash', VIEW.w - 30, VIEW.h - 34);
    g.globalAlpha = 1;
  }

  // The stage banner that slides in at each new place.
  const banner = state.banner;
  if (banner.age < 3.2) {
    const life = banner.age;
    const alpha = life < 0.35 ? life / 0.35 : life > 2.6 ? Math.max(0, (3.2 - life) / 0.6) : 1;
    g.globalAlpha = alpha;
    g.fillStyle = 'rgba(24, 14, 8, 0.72)';
    g.beginPath();
    g.roundRect(VIEW.w / 2 - 320, 178, 640, 104, 16);
    g.fill();
    g.strokeStyle = 'rgba(255, 209, 92, 0.7)';
    g.lineWidth = 3;
    g.stroke();
    g.fillStyle = '#ffd15c';
    g.font = 'bold 40px Georgia, serif';
    g.textAlign = 'center';
    g.fillText(banner.text, VIEW.w / 2, 226);
    g.fillStyle = '#f4e3c4';
    g.font = 'italic 20px Georgia, serif';
    g.fillText(banner.sub, VIEW.w / 2, 258);
    g.globalAlpha = 1;
  }
}

export function drawScorePop(g, pops) {
  for (const pop of pops) {
    g.globalAlpha = Math.max(0, 1 - pop.age / 1.1);
    g.fillStyle = '#fff3d0';
    g.font = 'bold 24px Georgia, serif';
    g.textAlign = 'left';
    g.fillText(pop.text, pop.x, pop.y - pop.age * 60);
  }
  g.globalAlpha = 1;
}
