// screens.js — the title card and the two endings. The title sells the idea in one glance: a turkey
// running from a farmer with a pitchfork, past an oven and a falling knife.

import { VIEW, ESCAPE_METRES } from './config.js';
import { drawTurkey } from './art-turkey.js';
import { drawFarmer } from './art-farmer.js';
import { drawKnife, drawOven } from './art-props.js';

function vignette(g, colour) {
  const grad = g.createRadialGradient(VIEW.w / 2, VIEW.h / 2, 200, VIEW.w / 2, VIEW.h / 2, 780);
  grad.addColorStop(0, colour[0]);
  grad.addColorStop(1, colour[1]);
  g.fillStyle = grad;
  g.fillRect(0, 0, VIEW.w, VIEW.h);
}

function centredPanel(g, w, h, y = VIEW.h / 2 - h / 2, alpha = 0.82) {
  g.fillStyle = `rgba(26, 16, 8, ${alpha})`;
  g.beginPath();
  g.roundRect(VIEW.w / 2 - w / 2, y, w, h, 24);
  g.fill();
  g.strokeStyle = 'rgba(255, 209, 92, 0.55)';
  g.lineWidth = 3;
  g.stroke();
  return y;
}

export function drawTitle(g, state) {
  vignette(g, ['rgba(60, 32, 12, 0.15)', 'rgba(30, 16, 6, 0.72)']);

  // The chase, staged right on the title card.
  drawOven(g, 1030, VIEW.ground + 4, { heat: 0.9, scale: 1.15 });
  drawKnife(g, 860, 300, { spin: -0.6, scale: 1.1, kind: 'cleaver' });
  drawKnife(g, 720, 460, { spin: 0.9, scale: 0.8, kind: 'chef' });
  drawFarmer(g, 300, VIEW.ground + 6, { runPhase: state.clock * 6, lunging: true, reaching: true, angry: 1 });
  drawTurkey(g, 560, VIEW.ground + 6, {
    runPhase: state.clock * 10,
    airborne: false,
    dashing: true,
    fan: 1,
    alert: true,
  });

  g.save();
  g.fillStyle = 'rgba(20, 12, 6, 0.55)';
  g.beginPath();
  g.roundRect(VIEW.w / 2 - 470, 44, 940, 148, 20);
  g.fill();
  g.strokeStyle = 'rgba(255, 209, 92, 0.6)';
  g.lineWidth = 4;
  g.stroke();

  g.textAlign = 'center';
  g.fillStyle = '#ffd15c';
  g.font = 'bold 86px Georgia, serif';
  g.fillText('GRAVY RUN', VIEW.w / 2, 140);
  g.fillStyle = '#f6e3bd';
  g.font = 'italic 26px Georgia, serif';
  g.fillText('The great turkey escape  ·  farmyard to kitchen, 1,200 metres to freedom', VIEW.w / 2, 178);
  g.restore();

  const panelY = centredPanel(g, 780, 200, 196);
  g.textAlign = 'center';
  g.fillStyle = '#fff6e2';
  g.font = 'bold 30px Georgia, serif';
  const pulse = 0.7 + Math.sin(state.clock * 4) * 0.3;
  g.globalAlpha = pulse;
  g.fillText('PRESS SPACE  ·  OR CLICK  ·  TO RUN', VIEW.w / 2, panelY + 54);
  g.globalAlpha = 1;

  g.font = '20px Georgia, serif';
  g.fillStyle = '#f0d8ac';
  g.fillText('SPACE / CLICK  jump      S  duck & hide behind bales      SHIFT  dash', VIEW.w / 2, panelY + 98);
  g.fillText('Dodge the carving knives, leap the ovens, keep ahead of the farmer.', VIEW.w / 2, panelY + 128);
  g.fillStyle = '#ffd15c';
  g.font = 'bold 20px Georgia, serif';
  g.fillText(`BEST: ${state.best}`, VIEW.w / 2, panelY + 172);
}

export function drawCaught(g, state) {
  vignette(g, ['rgba(80, 20, 12, 0.3)', 'rgba(24, 8, 6, 0.92)']);

  // The farmer, triumphant, and a turkey that has run out of road.
  drawFarmer(g, 340, VIEW.ground + 6, { runPhase: state.clock * 3, lunging: false, reaching: true, angry: 1 });
  drawTurkey(g, 520, VIEW.ground + 6, { runPhase: 0, airborne: false, hurtBlink: true, fan: 0.2, alert: false });
  drawKnife(g, 640, 250, { spin: 2.2, scale: 1 });
  drawOven(g, 1010, VIEW.ground + 4, { heat: 1, scale: 1.2 });

  const panelY = centredPanel(g, 760, 300, 120, 0.86);
  g.textAlign = 'center';
  g.fillStyle = '#ff8a5c';
  g.font = 'bold 74px Georgia, serif';
  g.fillText('CAUGHT!', VIEW.w / 2, panelY + 92);
  g.fillStyle = '#f6e0c0';
  g.font = 'italic 26px Georgia, serif';
  g.fillText('The farmer has you. Dinner is served, and it is you.', VIEW.w / 2, panelY + 134);

  g.font = 'bold 30px Georgia, serif';
  g.fillStyle = '#ffd15c';
  g.fillText(`SCORE ${Math.floor(state.score)}`, VIEW.w / 2, panelY + 190);
  g.font = '22px Georgia, serif';
  g.fillStyle = '#f0d8ac';
  g.fillText(`${Math.floor(state.metres)} of ${ESCAPE_METRES} metres run  ·  best ${state.best}`, VIEW.w / 2, panelY + 226);

  g.globalAlpha = 0.7 + Math.sin(state.clock * 4) * 0.3;
  g.font = 'bold 26px Georgia, serif';
  g.fillStyle = '#fff6e2';
  g.fillText('PRESS R  ·  OR CLICK  ·  TO RUN AGAIN', VIEW.w / 2, panelY + 274);
  g.globalAlpha = 1;
}

export function drawEscaped(g, state) {
  vignette(g, ['rgba(255, 220, 140, 0.18)', 'rgba(40, 60, 20, 0.8)']);

  drawTurkey(g, 620, VIEW.ground + 6, { runPhase: state.clock * 9, airborne: true, fan: 1, alert: false });
  drawFarmer(g, 210, VIEW.ground + 6, { runPhase: 0.5, lunging: false, reaching: false, angry: 0.2 });

  const panelY = centredPanel(g, 780, 320, 110, 0.82);
  g.textAlign = 'center';
  g.fillStyle = '#b7e07a';
  g.font = 'bold 78px Georgia, serif';
  g.fillText('FREE BIRD!', VIEW.w / 2, panelY + 96);
  g.fillStyle = '#f6e0c0';
  g.font = 'italic 26px Georgia, serif';
  g.fillText('Off the farm, down the road and gone. Somebody else is having tofurkey.', VIEW.w / 2, panelY + 140);

  g.font = 'bold 30px Georgia, serif';
  g.fillStyle = '#ffd15c';
  g.fillText(`SCORE ${Math.floor(state.score)}`, VIEW.w / 2, panelY + 196);
  g.font = '22px Georgia, serif';
  g.fillStyle = '#f0d8ac';
  g.fillText(
    `escaped in ${state.seconds.toFixed(1)} s with ${state.lives} ${state.lives === 1 ? 'feather' : 'feathers'} to spare  ·  best ${state.best}`,
    VIEW.w / 2,
    panelY + 232,
  );

  g.globalAlpha = 0.7 + Math.sin(state.clock * 4) * 0.3;
  g.font = 'bold 26px Georgia, serif';
  g.fillStyle = '#fff6e2';
  g.fillText('PRESS R  ·  OR CLICK  ·  TO RUN AGAIN', VIEW.w / 2, panelY + 286);
  g.globalAlpha = 1;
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
