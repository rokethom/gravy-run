// feedback.js — everything that tells the player what just happened without a word of tutorial: the
// flash when a cleaver goes by a whisker, the arrow that warns about a knife still off screen, the
// red edge when the farmer is closing, and the wind lines a dash leaves behind.

import { VIEW, CHASE } from './config.js';
import { hazardBox, overlaps } from './hazards.js';
import { turkeyBox } from './turkey.js';

export const FEEDBACK = {
  nearMissGap: 22, // pixels between the bird and a knife that count as a whisker
  nearMissBonus: 25,
  arrowMargin: 46, // how far in from the edge the warning arrows sit
  edgeRedAt: 260, // the farmer's gap under which the screen edge starts to burn
};

export function createFeedback() {
  return {
    nearMisses: 0,
    nearMissFlash: 0,
    nearMissAt: null,
    edgeHeat: 0,
    dashLines: [],
    callouts: [],
    warned: new Set(),
  };
}

/** A line of text that drifts and fades: 'CLOSE!', 'HIDDEN', the stage name. */
export function callout(feedback, text, colour, x = VIEW.w / 2, y = 300) {
  feedback.callouts.push({ text, colour, x, y, age: 0 });
  if (feedback.callouts.length > 6) feedback.callouts.shift();
}

function gapBetween(a, b) {
  const dx = Math.max(b.left - a.right, a.left - b.right, 0);
  const dy = Math.max(b.top - a.bottom, a.top - b.bottom, 0);
  return Math.hypot(dx, dy);
}

/**
 * Watch the knives for whiskers. A knife that comes within FEEDBACK.nearMissGap of the bird and then
 * passes behind it was a near miss: it counts once, and it is worth more than a plain dodge.
 */
export function noteNearMisses(feedback, hazards, bird, cameraX) {
  let found = 0;
  for (const hazard of hazards) {
    if (hazard.kind !== 'knife' || hazard.dead || hazard.nearMissed) continue;
    const screenX = hazard.x - cameraX;
    if (screenX > VIEW.w + 200) continue;
    const gap = gapBetween(hazardBox(hazard), turkeyBox(bird));
    if (gap > FEEDBACK.nearMissGap) continue;
    hazard.nearMissed = true;
    found += 1;
    feedback.nearMisses += 1;
    feedback.nearMissFlash = 1;
    feedback.nearMissAt = { x: screenX, y: hazard.y };
  }
  if (found > 0) callout(feedback, 'WHISKER!', '#ffe07a', VIEW.w / 2, 250);
  return found;
}

/** A dash kicks up wind lines behind the bird, so speed is something the player can see. */
export function noteDash(feedback, screenX, y) {
  for (let i = 0; i < 3; i += 1) {
    feedback.dashLines.push({
      x: screenX - 20 - Math.random() * 40,
      y: y - 60 + Math.random() * 90,
      len: 26 + Math.random() * 54,
      age: 0,
      life: 0.28 + Math.random() * 0.16,
    });
  }
}

export function updateFeedback(feedback, dt, farmer) {
  feedback.nearMissFlash = Math.max(0, feedback.nearMissFlash - dt * 3.4);
  const target = farmer.gap < FEEDBACK.edgeRedAt ? 1 - Math.max(0, farmer.gap) / FEEDBACK.edgeRedAt : 0;
  // The edge eases in rather than snapping, and lingers a moment after the farmer drops back.
  feedback.edgeHeat += (target - feedback.edgeHeat) * Math.min(1, dt * 5);
  for (const line of feedback.dashLines) line.age += dt;
  feedback.dashLines = feedback.dashLines.filter((line) => line.age < line.life);
  for (const item of feedback.callouts) item.age += dt;
  feedback.callouts = feedback.callouts.filter((item) => item.age < 1.5);
  if (feedback.warned.size > 64) feedback.warned.clear();
}

/** The red burn at the screen's edge: the farmer is close and the run is about to end. */
export function drawEdgeHeat(g, feedback) {
  const heat = feedback.edgeHeat;
  if (heat < 0.02) return;
  const grad = g.createRadialGradient(
    VIEW.w / 2,
    VIEW.h / 2,
    Math.min(VIEW.w, VIEW.h) * 0.34,
    VIEW.w / 2,
    VIEW.h / 2,
    Math.max(VIEW.w, VIEW.h) * 0.72,
  );
  grad.addColorStop(0, 'rgba(180, 30, 20, 0)');
  grad.addColorStop(1, `rgba(190, 34, 20, ${0.5 * heat})`);
  g.fillStyle = grad;
  g.fillRect(0, 0, VIEW.w, VIEW.h);
}

/** A chevron at the screen edge for every knife still coming in from the right. */
export function drawIncoming(g, hazards, cameraX, clock) {
  let made = 0;
  for (const hazard of hazards) {
    if (hazard.kind !== 'knife' || hazard.dead) continue;
    const screenX = hazard.x - cameraX;
    if (screenX < VIEW.w + 10) continue;
    if (screenX > VIEW.w + 320) continue;
    const pulse = 0.45 + Math.sin(clock * 14 + hazard.x) * 0.25;
    const x = VIEW.w - FEEDBACK.arrowMargin - made * 34;
    const y = hazard.y;
    g.save();
    g.globalAlpha = pulse;
    g.fillStyle = hazard.high ? '#ffd15c' : '#ff8a5c';
    g.beginPath();
    g.moveTo(x + 14, y);
    g.lineTo(x - 6, y - 13);
    g.lineTo(x - 6, y + 13);
    g.closePath();
    g.fill();
    g.restore();
    made += 1;
    if (made >= 3) break;
  }
}

export function drawDashLines(g, feedback) {
  for (const line of feedback.dashLines) {
    const fade = 1 - line.age / line.life;
    g.globalAlpha = fade * 0.5;
    g.strokeStyle = '#fff1cf';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(line.x, line.y);
    g.lineTo(line.x + line.len, line.y);
    g.stroke();
  }
  g.globalAlpha = 1;
}

/** The whisker flash: a thin bright ring where the cleaver went by. */
export function drawNearMiss(g, feedback) {
  if (feedback.nearMissFlash <= 0 || !feedback.nearMissAt) return;
  const { x, y } = feedback.nearMissAt;
  g.save();
  g.globalAlpha = feedback.nearMissFlash * 0.8;
  g.strokeStyle = '#fff6d8';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(x, y, 26 + (1 - feedback.nearMissFlash) * 80, 0, Math.PI * 2);
  g.stroke();
  g.restore();
}

export function drawCallouts(g, feedback) {
  for (const item of feedback.callouts) {
    const rise = item.age * 46;
    g.globalAlpha = Math.max(0, 1 - item.age / 1.5);
    g.fillStyle = item.colour;
    g.font = 'bold 30px Georgia, serif';
    g.textAlign = 'center';
    g.fillText(item.text, item.x, item.y - rise);
  }
  g.globalAlpha = 1;
}

/** Anything about the run worth noting in words, for the ending screens. */
export function feedbackSummary(feedback) {
  if (feedback.nearMisses < 3) return null;
  return `${feedback.nearMisses} whisker${feedback.nearMisses === 1 ? '' : 's'} from the blade`;
}

export function chaseWords(farmer) {
  const gap = farmer.gap;
  if (gap > CHASE.gapCap * 0.75) return 'the farmer is a dot in the dust';
  if (gap > 420) return 'the farmer is loping behind you';
  if (gap > FEEDBACK.edgeRedAt) return 'the farmer is gaining';
  return 'the farmer is a pitchfork away';
}

/** True where a hazard and the bird share a strip of the screen at all: used for cheap ordering. */
export function sharesBand(bird, hazard) {
  return overlaps(turkeyBox(bird), hazardBox(hazard));
}
