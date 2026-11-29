// screens.js — the title card and the two endings. The title sells the idea in one glance: a turkey
// running from a farmer with a pitchfork, past an open oven and a falling cleaver. The endings say
// what the run was worth, in numbers a player can chase next time.

import { VIEW, ESCAPE_METRES } from './config.js';
import { drawTurkey } from './art-turkey.js';
import { drawFarmer } from './art-farmer.js';
import { drawKnife, drawOven } from './art-props.js';
import { chainWords } from './hud.js';
import { feedbackSummary, chaseWords } from './feedback.js';

function vignette(g, colour) {
  const grad = g.createRadialGradient(VIEW.w / 2, VIEW.h / 2, 200, VIEW.w / 2, VIEW.h / 2, 780);
  grad.addColorStop(0, colour[0]);
  grad.addColorStop(1, colour[1]);
  g.fillStyle = grad;
  g.fillRect(0, 0, VIEW.w, VIEW.h);
}

function centredPanel(g, w, h, y = VIEW.h / 2 - h / 2, alpha = 0.82) {
  const x = VIEW.w / 2 - w / 2;
  g.fillStyle = `rgba(26, 16, 8, ${alpha})`;
  g.beginPath();
  g.roundRect(x, y, w, h, 24);
  g.fill();
  g.strokeStyle = 'rgba(255, 209, 92, 0.55)';
  g.lineWidth = 3;
  g.stroke();
  return y;
}

function rule(g, x, y, w) {
  g.strokeStyle = 'rgba(255, 209, 92, 0.28)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x + w, y);
  g.stroke();
}

/** A labelled number in a column: the ending screens are read at a glance, not studied. */
function statRow(g, x, y, label, value, width) {
  g.textAlign = 'left';
  g.fillStyle = '#c8ae86';
  g.font = 'bold 15px Georgia, serif';
  g.fillText(label, x, y);
  g.textAlign = 'right';
  g.fillStyle = '#fff6e2';
  g.font = 'bold 26px Georgia, serif';
  g.fillText(value, x + width, y);
}

function restartPrompt(g, clock, y) {
  g.globalAlpha = 0.7 + Math.sin(clock * 4) * 0.3;
  g.font = 'bold 26px Georgia, serif';
  g.fillStyle = '#fff6e2';
  g.textAlign = 'center';
  g.fillText('PRESS R  ·  OR CLICK  ·  TO RUN AGAIN', VIEW.w / 2, y);
  g.globalAlpha = 1;
}

export function drawTitle(g, state) {
  vignette(g, ['rgba(60, 32, 12, 0.15)', 'rgba(30, 16, 6, 0.72)']);

  // The chase, staged right on the title card.
  drawOven(g, 1050, VIEW.ground + 4, { heat: 0.9, scale: 1.15 });
  drawKnife(g, 880, 292, { spin: -0.6, scale: 1.1, kind: 'cleaver' });
  drawKnife(g, 742, 470, { spin: 0.9, scale: 0.8, kind: 'chef' });
  drawFarmer(g, 268, VIEW.ground + 6, { runPhase: state.clock * 6, lunging: true, reaching: true, angry: 1 });
  drawTurkey(g, 540, VIEW.ground + 6, {
    runPhase: state.clock * 10,
    airborne: false,
    dashing: true,
    fan: 1,
    alert: true,
  });

  // The name, big enough to read from across the room.
  g.save();
  g.fillStyle = 'rgba(20, 12, 6, 0.58)';
  g.beginPath();
  g.roundRect(VIEW.w / 2 - 470, 40, 940, 156, 20);
  g.fill();
  g.strokeStyle = 'rgba(255, 209, 92, 0.6)';
  g.lineWidth = 4;
  g.stroke();
  g.textAlign = 'center';
  g.fillStyle = '#ffd15c';
  g.font = 'bold 88px Georgia, serif';
  g.fillText('GRAVY RUN', VIEW.w / 2, 138);
  g.fillStyle = '#f6e3bd';
  g.font = 'italic 26px Georgia, serif';
  g.fillText('The great turkey escape  ·  farmyard to kitchen, 1,200 metres to freedom', VIEW.w / 2, 178);
  g.restore();

  // How the escape works, three lines, so the first run is never a guess.
  const panelY = centredPanel(g, 820, 214, 212);
  g.textAlign = 'center';
  g.fillStyle = '#fff6e2';
  g.font = 'bold 30px Georgia, serif';
  g.globalAlpha = 0.7 + Math.sin(state.clock * 4) * 0.3;
  g.fillText('PRESS SPACE  ·  OR CLICK  ·  TO RUN', VIEW.w / 2, panelY + 52);
  g.globalAlpha = 1;

  rule(g, VIEW.w / 2 - 360, panelY + 74, 720);

  g.textAlign = 'left';
  const lines = [
    ['SPACE / CLICK', 'jump — tap again mid-air for a shorter hop'],
    ['S', 'duck under high cleavers, hold it by a hay bale to hide'],
    ['SHIFT', 'dash: it burns the meter and buys the gap'],
  ];
  lines.forEach(([key, what], i) => {
    const y = panelY + 104 + i * 30;
    g.fillStyle = '#ffd15c';
    g.font = 'bold 18px Georgia, serif';
    g.fillText(key, VIEW.w / 2 - 340, y);
    g.fillStyle = '#f0d8ac';
    g.font = '18px Georgia, serif';
    g.fillText(what, VIEW.w / 2 - 170, y);
  });

  g.textAlign = 'center';
  g.fillStyle = 'rgba(255, 209, 92, 0.85)';
  g.font = 'bold 18px Georgia, serif';
  g.fillText('chain clean dodges for a multiplier  ·  one hit breaks the chain', VIEW.w / 2, panelY + 196);

  g.fillStyle = '#ffd15c';
  g.font = 'bold 22px Georgia, serif';
  g.fillText(`BEST: ${state.best}`, VIEW.w / 2, VIEW.h - 26);
}

export function drawCaught(g, state) {
  vignette(g, ['rgba(80, 20, 12, 0.3)', 'rgba(24, 8, 6, 0.92)']);

  // The farmer, triumphant, and a turkey that has run out of road.
  drawFarmer(g, 330, VIEW.ground + 6, { runPhase: state.clock * 3, lunging: false, reaching: true, angry: 1 });
  drawTurkey(g, 520, VIEW.ground + 6, { runPhase: 0, airborne: false, hurtBlink: true, fan: 0.2, alert: false });
  drawKnife(g, 648, 250, { spin: 2.2, scale: 1 });
  drawOven(g, 1020, VIEW.ground + 4, { heat: 1, scale: 1.2 });

  const panelY = centredPanel(g, 780, 322, 104, 0.86);
  g.textAlign = 'center';
  g.fillStyle = '#ff8a5c';
  g.font = 'bold 74px Georgia, serif';
  g.fillText('CAUGHT!', VIEW.w / 2, panelY + 86);
  g.fillStyle = '#f6e0c0';
  g.font = 'italic 24px Georgia, serif';
  g.fillText('The farmer has you. Dinner is served, and it is you.', VIEW.w / 2, panelY + 126);

  rule(g, VIEW.w / 2 - 320, panelY + 148, 640);
  statRow(g, VIEW.w / 2 - 300, panelY + 186, 'SCORE', String(Math.floor(state.score)), 300);
  statRow(g, VIEW.w / 2 + 20, panelY + 186, 'RUN', `${Math.floor(state.metres)} / ${ESCAPE_METRES} m`, 280);

  const chain = chainWords(state.combo);
  const whiskers = state.feedback ? feedbackSummary(state.feedback) : null;
  const note = chain ?? whiskers;
  g.textAlign = 'center';
  if (note) {
    g.fillStyle = '#ffd15c';
    g.font = 'italic 19px Georgia, serif';
    g.fillText(note, VIEW.w / 2, panelY + 222);
  }
  g.fillStyle = '#c8ae86';
  g.font = '17px Georgia, serif';
  g.fillText(`${chaseWords({ gap: 0 })}  ·  best ${state.best}`, VIEW.w / 2, panelY + 250);

  restartPrompt(g, state.clock, panelY + 296);
}

export function drawEscaped(g, state) {
  vignette(g, ['rgba(255, 220, 140, 0.18)', 'rgba(40, 60, 20, 0.8)']);

  drawTurkey(g, 640, VIEW.ground + 6, { runPhase: state.clock * 9, airborne: true, fan: 1, alert: false });
  drawFarmer(g, 200, VIEW.ground + 6, { runPhase: 0.5, lunging: false, reaching: false, angry: 0.2 });

  const panelY = centredPanel(g, 820, 340, 96, 0.82);
  g.textAlign = 'center';
  g.fillStyle = '#b7e07a';
  g.font = 'bold 78px Georgia, serif';
  g.fillText('FREE BIRD!', VIEW.w / 2, panelY + 92);
  g.fillStyle = '#f6e0c0';
  g.font = 'italic 24px Georgia, serif';
  g.fillText('Off the farm, down the road and gone. Somebody else is having tofurkey.', VIEW.w / 2, panelY + 132);

  rule(g, VIEW.w / 2 - 340, panelY + 152, 680);
  statRow(g, VIEW.w / 2 - 320, panelY + 192, 'SCORE', String(Math.floor(state.score)), 300);
  statRow(g, VIEW.w / 2 - 320, panelY + 228, 'TIME', `${state.seconds.toFixed(1)} s`, 300);
  statRow(g, VIEW.w / 2 + 20, panelY + 192, 'FEATHERS', `${state.lives} to spare`, 300);
  statRow(g, VIEW.w / 2 + 20, panelY + 228, 'BEST', String(state.best), 300);

  const note = chainWords(state.combo) ?? (state.feedback ? feedbackSummary(state.feedback) : null);
  g.textAlign = 'center';
  if (note) {
    g.fillStyle = '#ffd15c';
    g.font = 'italic 19px Georgia, serif';
    g.fillText(note, VIEW.w / 2, panelY + 266);
  }

  restartPrompt(g, state.clock, panelY + 310);
}

export function drawPause(g) {
  g.fillStyle = 'rgba(12, 8, 4, 0.6)';
  g.fillRect(0, 0, VIEW.w, VIEW.h);
  g.textAlign = 'center';
  g.fillStyle = '#ffd15c';
  g.font = 'bold 64px Georgia, serif';
  g.fillText('PAUSED', VIEW.w / 2, VIEW.h / 2 - 10);
  g.fillStyle = '#f6e0c0';
  g.font = '24px Georgia, serif';
  g.fillText('Press P to keep running', VIEW.w / 2, VIEW.h / 2 + 40);
}
