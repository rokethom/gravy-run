// hazards.js — the carving knives in the air, the ovens on the floor and the hay bales that hide the
// turkey. Everything is a plain object in world space with a box, so collisions stay one function.

import { VIEW } from './config.js';
import { turkeyBox } from './turkey.js';

export function createHazard(kind, x, options = {}) {
  const base = { kind, x, dead: false, scored: false, spin: 0, age: 0 };
  if (kind === 'knife') {
    const high = options.high ?? false;
    return {
      ...base,
      y: high ? VIEW.ground - 168 : VIEW.ground - 34,
      height: high ? 46 : 40,
      width: 74,
      speed: options.speed ?? 640,
      high,
      spinSpeed: options.spinSpeed ?? (high ? -9 : 11),
    };
  }
  if (kind === 'oven') {
    return { ...base, y: VIEW.ground, width: 118, height: 96, heat: 0.7 };
  }
  if (kind === 'fence') {
    return { ...base, y: VIEW.ground, width: 96, height: 78, vaulted: false };
  }
  // hay bale: not a danger, a place to hide
  return { ...base, y: VIEW.ground, width: 124, height: 104 };
}

export function hazardBox(hazard) {
  if (hazard.kind === 'knife') {
    return {
      left: hazard.x - hazard.width / 2,
      right: hazard.x + hazard.width / 2,
      top: hazard.y - hazard.height / 2,
      bottom: hazard.y + hazard.height / 2,
    };
  }
  if (hazard.kind === 'bale') {
    return { left: hazard.x - hazard.width / 2, right: hazard.x + hazard.width / 2, top: hazard.y - hazard.height, bottom: hazard.y };
  }
  return { left: hazard.x - hazard.width / 2, right: hazard.x + hazard.width / 2, top: hazard.y - hazard.height, bottom: hazard.y };
}

export function overlaps(a, b) {
  return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
}

export function updateHazards(hazards, dt, bird) {
  const events = [];
  for (const hazard of hazards) {
    hazard.age += dt;
    if (hazard.kind === 'knife') {
      hazard.x -= (hazard.speed + bird.speed * 0.25) * dt;
      hazard.spin += hazard.spinSpeed * dt;
      if (!hazard.scored && hazard.x < bird.x - 90) {
        hazard.scored = true;
        events.push({ type: 'knife-cleared' });
      }
      if (hazard.x < bird.x - 1500) hazard.dead = true;
    }
  }
  return events;
}

/** Test the turkey against every hazard: returns { hit, hitKey, hidingBale, cleared }. */
export function resolveCollisions(hazards, bird) {
  const box = turkeyBox(bird);
  const result = { hit: null, hidingBale: null, clearedFence: null };
  if (bird.invulnerable > 0) {
    // Still let bales register while blinking, so a hit never costs the hide too.
    for (const hazard of hazards) {
      if (hazard.kind !== 'bale') continue;
      if (bird.ducking && overlaps(box, hazardBox(hazard))) result.hidingBale = hazard;
    }
    return result;
  }
  for (const hazard of hazards) {
    if (hazard.dead) continue;
    const hb = hazardBox(hazard);
    if (hazard.kind === 'bale') {
      if (bird.ducking && overlaps(box, hb)) result.hidingBale = hazard;
      continue;
    }
    if (hazard.kind === 'fence') {
      if (overlaps(box, hb)) result.hit = hazard;
      continue;
    }
    if (overlaps(box, hb)) result.hit = hazard;
  }
  return result;
}

export function clearHazard(hazard) {
  // A knife that passed and a fence that was vaulted both count once; the caller scores them.
  hazard.dead = true;
}
