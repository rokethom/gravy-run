// turkey.js — the bird the player is: its speed, its jump arc, its duck, its dash stamina and the
// feathers it has left. The turkey runs forward on its own; the player's job is to keep it free.

import { PHYSICS, VIEW, CHASE } from './config.js';

export function createTurkey() {
  return {
    x: 420,
    y: VIEW.ground,
    vy: 0,
    onGround: true,
    ducking: false,
    dashing: false,
    stamina: PHYSICS.staminaMax,
    lives: 3,
    invulnerable: 0,
    hitFlash: 0,
    runPhase: 0,
    score: 0,
    hiding: 0,
    speed: 0,
  };
}

/**
 * Advance the turkey by dt seconds. `intent` is { jump, jumpHeld, duck, dash } read from input.js.
 * Returns what happened this step, so game.js can play the matching sound and score.
 */
export function updateTurkey(bird, dt, intent, stage) {
  const events = [];
  const wantJump = intent.jump;
  const wantDuck = intent.duck && bird.onGround;
  bird.ducking = wantDuck;
  bird.dashing = intent.dash && bird.stamina > 1 && !wantDuck;

  if (bird.dashing) {
    bird.stamina = Math.max(0, bird.stamina - PHYSICS.staminaDrain * dt);
  } else {
    bird.stamina = Math.min(PHYSICS.staminaMax, bird.stamina + PHYSICS.staminaRegen * dt);
  }

  if (wantJump && bird.onGround) {
    bird.vy = PHYSICS.jumpVelocity;
    bird.onGround = false;
    events.push('jump');
  }
  if (!intent.jumpHeld && bird.vy < 0) {
    bird.vy *= 0.9; // a short hop when the key is let go early, a long one when it is held
  }

  bird.vy += PHYSICS.gravity * dt;
  bird.y += bird.vy * dt;
  if (bird.y >= VIEW.ground) {
    if (!bird.onGround) events.push('land');
    bird.y = VIEW.ground;
    bird.vy = 0;
    bird.onGround = true;
  }

  let speed = stage.speed;
  if (bird.dashing) speed = PHYSICS.dashSpeed;
  if (bird.ducking) speed *= PHYSICS.duckSpeedFactor;
  bird.speed = speed;
  bird.x += speed * dt;

  bird.runPhase += dt * (speed / 42);
  bird.hitFlash = Math.max(0, bird.hitFlash - dt * 2.4);
  bird.invulnerable = Math.max(0, bird.invulnerable - dt);

  return events;
}

// The box the hazards test against: shorter when the turkey ducks or hides.
export function turkeyBox(bird) {
  const height = bird.ducking ? 52 : 92;
  return { left: bird.x - 30, right: bird.x + 34, top: bird.y - height, bottom: bird.y };
}

export function hurtTurkey(bird) {
  bird.lives -= 1;
  bird.invulnerable = 1.25;
  bird.hitFlash = 1;
}

export function gapAfterHit(kind) {
  return kind === 'knife' ? CHASE.gapFromKnife : CHASE.gapFromOven;
}
