// shots.js — the screenshot scenes. With ?shot=title|play|kitchen|caught|escaped in the address, the
// page fast-forwards a real run with an autopilot at the controls, stops on a frame worth keeping and
// holds it still, so the pictures are renders of this game playing itself.

import { VIEW, PX_PER_METRE } from './config.js';
import { createHazard } from './hazards.js';

const STEP = 1 / 120;

// A simple pilot: jump the ovens, fences and low knives, duck the high ones, dash when the farmer
// closes in. It is only used to reach a state worth photographing.
function autopilot(game, hold) {
  const bird = game.bird;
  const intent = { jump: false, jumpHeld: false, duck: false, dash: false };
  let wantJump = false;
  let wantDuck = false;

  for (const hazard of game.world.hazards) {
    const ahead = hazard.x - bird.x;
    if (ahead < -10 || ahead > 340) continue;
    if (hazard.kind === 'oven' || hazard.kind === 'fence') {
      if (ahead < 230) wantJump = true;
    } else if (hazard.kind === 'knife') {
      if (ahead < 200 && ahead > 60) {
        if (hazard.high) wantDuck = true;
        else wantJump = true;
      }
    }
  }

  if (wantJump && bird.onGround) {
    intent.jump = true;
    hold.jumpUntil = 0.16;
  }
  intent.jumpHeld = hold.jumpTimer > 0;
  intent.duck = wantDuck && bird.onGround;
  intent.dash = game.farmer.gap < 240 && bird.stamina > 30;
  return intent;
}

function runScene(game, step, { seconds = 0, untilMetres = 0, pilot = true }) {
  const hold = { jumpTimer: 0, jumpUntil: 0 };
  let elapsed = 0;
  const limit = seconds > 0 ? seconds : 120;
  while (elapsed < limit && game.mode === 'running') {
    const intent = pilot ? autopilot(game, hold) : { jump: false, jumpHeld: false, duck: false, dash: false };
    step(STEP, intent);
    elapsed += STEP;
    if (hold.jumpUntil > 0) {
      hold.jumpUntil -= STEP;
      hold.jumpTimer = hold.jumpUntil;
    } else {
      hold.jumpTimer = 0;
    }
    if (untilMetres > 0 && game.bird.x / PX_PER_METRE >= untilMetres) break;
  }
  return elapsed;
}

export function applyShotMode(game, step, mode, options = {}) {
  const start = () => game.startRun(options.seed ?? 7);
  const freeze = () => {
    game.frozen = true;
  };

  if (mode === 'title') {
    game.mode = 'title';
    game.clock = 1.2;
    freeze();
    return;
  }

  if (mode === 'play') {
    start();
    runScene(game, step, { untilMetres: 260 });
    // Hold a jump in progress so the shot catches the turkey in the air over an oven.
    for (let i = 0; i < 40 && game.mode === 'running'; i += 1) step(STEP, { jump: game.bird.onGround, jumpHeld: true, duck: false, dash: false });
    freeze();
    return;
  }

  if (mode === 'kitchen') {
    start();
    runScene(game, step, { untilMetres: 905 });
    // A few steps more so a knife and the farmer are both on screen.
    for (let i = 0; i < 90 && game.mode === 'running'; i += 1) step(STEP, { jump: false, jumpHeld: false, duck: false, dash: true });
    freeze();
    return;
  }

  if (mode === 'caught') {
    start();
    // No pilot at all: the farmer catches the bird, which is the point of the picture.
    runScene(game, step, { seconds: 40, pilot: false });
    if (game.mode === 'running') game.mode = 'caught';
    game.clock = 2.4;
    freeze();
    return;
  }

  if (mode === 'escaped') {
    start();
    runScene(game, step, { untilMetres: 1195, seconds: 180 });
    if (game.mode === 'running') {
      // The gate is close: one last clear stretch brings the run home.
      for (let i = 0; i < 400 && game.mode === 'running'; i += 1) step(STEP, autopilot(game, { jumpTimer: 0, jumpUntil: 0 }));
    }
    if (game.mode === 'running') {
      game.mode = 'escaped';
      game.score += 2500 + game.bird.lives * 600;
    }
    game.clock = 2.4;
    freeze();
    return;
  }

  game.mode = 'title';
  freeze();
}

// Used by the screenshot pass to drop a knife into a scene for a livelier frame.
export function placeKnife(game, offsetX, high) {
  game.world.hazards.push(
    createHazard('knife', game.bird.x + offsetX, { high, speed: 620, spinSpeed: high ? -9 : 10 }),
  );
}
