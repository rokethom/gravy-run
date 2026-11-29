// world.js — the road itself. It spawns knives, ovens, fences and hay bales a screen or two ahead of
// the turkey, tightens them up as the stages go by, and remembers how far the escape has come.

import { VIEW, STAGES, stageAt, PX_PER_METRE, ESCAPE_METRES, CHASE } from './config.js';
import { createHazard } from './hazards.js';

export function createWorld(rng) {
  return {
    rng,
    hazards: [],
    nextKnifeX: 1500,
    nextOvenX: 2400,
    nextFenceX: 2100,
    nextBaleX: 1800,
    stageIndex: 0,
    banner: { text: STAGES[0].name, sub: STAGES[0].blurb, age: 3.4 },
    hidingBale: null,
    hideTimer: 0,
    hiddenOnce: new Set(),
    clearedCount: 0,
  };
}

export function metresOf(bird) {
  return bird.x / PX_PER_METRE;
}

function tooClose(world, x, min = 540) {
  for (const hazard of world.hazards) {
    if (Math.abs(hazard.x - x) < min) return true;
  }
  return false;
}

function spawnAhead(world, cameraX) {
  const horizon = cameraX + VIEW.w + 900;
  const { index } = stageAt(metresOf({ x: world.nextKnifeX }));

  while (world.nextKnifeX < horizon) {
    const knifeStage = stageAt(world.nextKnifeX / PX_PER_METRE).stage;
    if (!tooClose(world, world.nextKnifeX)) {
      const high = world.rng.chance(0.34);
      world.hazards.push(
        createHazard('knife', world.nextKnifeX, {
          high,
          speed: 600 + index * 55,
          spinSpeed: high ? -8 - index : 9 + index,
        }),
      );
    }
    world.nextKnifeX += knifeStage.knifeEvery * knifeStage.speed * world.rng.range(1.0, 1.4);
  }

  while (world.nextOvenX < horizon) {
    const ovenStage = stageAt(world.nextOvenX / PX_PER_METRE).stage;
    if (!tooClose(world, world.nextOvenX)) world.hazards.push(createHazard('oven', world.nextOvenX));
    world.nextOvenX += ovenStage.ovenEvery * ovenStage.speed * world.rng.range(1.0, 1.4);
  }

  while (world.nextFenceX < horizon) {
    if (!tooClose(world, world.nextFenceX)) world.hazards.push(createHazard('fence', world.nextFenceX));
    world.nextFenceX += 1500 * world.rng.range(1.8, 2.8);
  }

  while (world.nextBaleX < horizon) {
    const baleStage = stageAt(world.nextBaleX / PX_PER_METRE).stage;
    if (!tooClose(world, world.nextBaleX, 260)) world.hazards.push(createHazard('bale', world.nextBaleX));
    world.nextBaleX += baleStage.baleEvery * baleStage.speed * world.rng.range(1.0, 1.5);
  }
}

/**
 * One world step: spawn, retire, note the stage change and run the hide timer.
 * Returns { banner, hidStarted, stageChanged } for the sound and the score.
 */
export function updateWorld(world, dt, bird, cameraX) {
  const events = { stageChanged: false, hidStarted: false };
  spawnAhead(world, cameraX);

  const metres = metresOf(bird);
  const { stage, index } = stageAt(metres);
  if (index !== world.stageIndex) {
    world.stageIndex = index;
    world.banner = { text: stage.name, sub: stage.blurb, age: 0 };
    events.stageChanged = true;
  }
  world.banner.age += dt;

  // Retire what is far behind the turkey.
  world.hazards = world.hazards.filter((hazard) => !hazard.dead && hazard.x > bird.x - 2000);

  if (world.hideTimer > 0) {
    world.hideTimer = Math.max(0, world.hideTimer - dt);
  }
  return events;
}

export function beginHide(world, bale) {
  if (world.hidingBale === bale) return false;
  world.hidingBale = bale;
  world.hideTimer = CHASE.hideSeconds;
  const first = !world.hiddenOnce.has(bale);
  world.hiddenOnce.add(bale);
  return first;
}

export function endHide(world) {
  world.hidingBale = null;
  world.hideTimer = 0;
}

export function escapeReached(bird) {
  return metresOf(bird) >= ESCAPE_METRES;
}

export function escapeGateX() {
  return ESCAPE_METRES * PX_PER_METRE;
}
