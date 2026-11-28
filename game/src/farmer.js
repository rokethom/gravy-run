// farmer.js — the man behind the turkey. He is not a physics body: he is a gap the turkey has to
// keep open. He paces, he lunges when he spots the bird, and when the gap closes to nothing the run
// is over.

import { CHASE, STAGES } from './config.js';
import { clamp } from './rng.js';

export function createFarmer() {
  return {
    gap: CHASE.startGap,
    lunging: false,
    lungeTimer: CHASE.lungeEvery * 0.7,
    lungeAge: 0,
    shout: 0,
    shoutText: 'GOTCHA!',
    runPhase: 0,
    speed: 0,
  };
}

/**
 * Keep the gap honest for one step. `bird` gives the speed the turkey is managing; `hiding` is how
 * much time the turkey has left behind a hay bale.
 */
export function updateFarmer(farmer, dt, bird, hiding, stageIndex) {
  const events = [];
  const pace = CHASE.farmerpace + stageIndex * 12;

  farmer.lungeTimer -= dt;
  if (farmer.lungeTimer <= 0 && !farmer.lunging) {
    farmer.lunging = true;
    farmer.lungeAge = 0;
    farmer.shout = 1.6;
    farmer.shoutText = ['GOTCHA!', 'COME BACK HERE!', 'TURKEY DINNER!'][Math.floor(Math.random() * 3)];
    farmer.lungeTimer = CHASE.lungeEvery + Math.random() * 1.2;
    events.push('spot');
  }

  let speed = pace;
  if (farmer.lunging) {
    farmer.lungeAge += dt;
    speed = CHASE.lungeSpeed;
    if (farmer.lungeAge >= CHASE.lungeDuration) farmer.lunging = false;
  }

  if (hiding > 0) {
    // Behind a bale he loses the trail entirely: the gap opens fast.
    farmer.gap += CHASE.hideRecover * dt;
    speed = 0;
  } else {
    farmer.gap += (bird.speed - speed) * dt;
  }

  farmer.gap = clamp(farmer.gap, 0, CHASE.gapCap);
  farmer.speed = speed;
  farmer.runPhase += dt * (speed / 44);
  farmer.shout = Math.max(0, farmer.shout - dt);
  return events;
}

export function farmerX(bird, farmer) {
  return bird.x - farmer.gap;
}

export function farmerCaught(farmer) {
  return farmer.gap <= 0;
}

export function farmerStageGlare(farmer) {
  // How angry the drawing of the farmer should look: closer means angrier.
  return clamp(1 - farmer.gap / CHASE.gapCap, 0, 1);
}

export function stageNameForFarmer(index) {
  return STAGES[Math.min(index, STAGES.length - 1)].name;
}
