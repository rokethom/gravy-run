// tips.js — the coaching a good arcade game gives without a manual. Each hint is tied to the moment
// it is useful: the first fence explains jumping, the first bale explains hiding, the first lunge
// explains dashing. A hint shows once per run, never twice, and never covers the bird.

import { VIEW, ESCAPE_METRES } from './config.js';

export const TIPS = [
  {
    id: 'jump',
    at: 34,
    until: 150,
    title: 'SPACE / CLICK',
    body: 'jump — tap again in the air for a shorter hop',
    side: 'right',
  },
  {
    id: 'duck',
    at: 150,
    until: 260,
    title: 'S',
    body: 'duck under the high cleavers',
    side: 'right',
  },
  {
    id: 'hide',
    at: 250,
    until: 380,
    title: 'HOLD S BY A HAY BALE',
    body: 'the farmer loses you and falls back',
    side: 'right',
  },
  {
    id: 'dash',
    at: 330,
    until: 470,
    title: 'SHIFT',
    body: 'dash — it burns the meter, it buys the gap',
    side: 'left',
  },
  {
    id: 'kitchen',
    at: 800,
    until: 900,
    title: 'THE KITCHEN',
    body: 'everything comes faster here: chain the dodges, keep the gap',
    side: 'left',
  },
];

export function createTips() {
  return { shown: new Set(), current: null, age: 0, fade: 0 };
}

/**
 * Pick the hint that fits the metre mark, if its moment has come and it has not been shown. Returns
 * the hint that just appeared, so the caller can ring a bell or leave it silent.
 */
export function updateTips(tips, metres) {
  if (tips.current) {
    tips.age += 1;
    if (metres > tips.current.until) {
      tips.current = null;
      tips.age = 0;
    }
    return null;
  }
  for (const tip of TIPS) {
    if (tips.shown.has(tip.id)) continue;
    if (metres < tip.at) continue;
    tips.shown.add(tip.id);
    tips.current = tip;
    tips.age = 0;
    return tip;
  }
  return null;
}

function chip(g, x, y, tip) {
  const padding = 16;
  g.font = 'bold 17px Georgia, serif';
  const titleW = g.measureText(tip.title).width;
  g.font = '17px Georgia, serif';
  const bodyW = g.measureText(tip.body).width;
  const width = Math.min(430, Math.max(titleW, bodyW) + padding * 2);
  const height = 74;

  g.fillStyle = 'rgba(22, 13, 7, 0.8)';
  g.beginPath();
  g.roundRect(x, y, width, height, 14);
  g.fill();
  g.strokeStyle = 'rgba(255, 209, 92, 0.55)';
  g.lineWidth = 2;
  g.stroke();

  g.textAlign = 'left';
  g.fillStyle = '#ffd15c';
  g.font = 'bold 17px Georgia, serif';
  g.fillText(tip.title, x + padding, y + 28);
  g.fillStyle = '#f4e3c4';
  g.font = '17px Georgia, serif';
  g.fillText(tip.body, x + padding, y + 54);
  return { width, height };
}

/** Draw the live hint under the HUD, sliding in from the side it belongs to. */
export function drawTips(g, tips, metres, cameraX, birdScreenX) {
  const tip = tips.current;
  if (!tip) return;
  const appear = Math.min(1, tips.age / 14);
  const y = VIEW.h - 150;
  if (tip.side === 'right') {
    const size = { width: 400, height: 74 };
    const x = VIEW.w - 30 - size.width - (1 - appear) * 60;
    g.globalAlpha = appear;
    chip(g, x, y, tip);
  } else {
    const x = birdScreenX + 90 + (1 - appear) * 40;
    g.globalAlpha = appear;
    chip(g, Math.min(x, VIEW.w - 440), y, tip);
  }
  g.globalAlpha = 1;
}

/** The final straight counts down so the end of the run never surprises anyone. */
export function finalStraightWords(metres) {
  const left = ESCAPE_METRES - metres;
  if (left > 300) return null;
  if (left > 180) return 'the far fence is in sight';
  if (left > 90) return '300 metres of farm left behind — keep going';
  if (left > 40) return 'the gate is right there';
  return 'GO! GO! GO!';
}
