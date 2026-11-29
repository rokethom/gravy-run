// game.js — the heart of Gravy Run: one canvas, a fixed-step loop, the score, the camera and the
// hand-off between the title card, the run and the two endings.

import { VIEW, PX_PER_METRE, ESCAPE_METRES, SCORE, CHASE, stageAt } from './config.js';
import { makeRng, clamp } from './rng.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createTurkey, updateTurkey, hurtTurkey, gapAfterHit } from './turkey.js';
import { createFarmer, updateFarmer, farmerX, farmerCaught, farmerStageGlare } from './farmer.js';
import { createWorld, updateWorld, beginHide, endHide, escapeReached, escapeGateX, metresOf } from './world.js';
import { updateHazards, resolveCollisions } from './hazards.js';
import { drawBackdrop, drawGround, drawEscapeGate } from './backdrop.js';
import { drawFarmer, drawShout } from './art-farmer.js';
import { drawTurkey } from './art-turkey.js';
import { drawKnife, drawOven, drawBale, drawFence, drawDust } from './art-props.js';
import { drawHud, drawScorePop } from './hud.js';
import { drawTitle, drawCaught, drawEscaped, drawPause } from './screens.js';
import { applyShotMode } from './shots.js';
import { createCombo, noteDodge, noteHit, updateCombo, dodgeValue, milestoneWord } from './combo.js';
import {
  createFeedback,
  callout as feedbackCallout,
  noteNearMisses,
  noteDash,
  updateFeedback,
  drawEdgeHeat,
  drawIncoming,
  drawDashLines,
  drawNearMiss,
  drawCallouts,
  FEEDBACK,
} from './feedback.js';
import { createTips, updateTips, drawTips, finalStraightWords } from './tips.js';

const CAMERA_OFFSET = 420;
const BEST_KEY = 'gravy-run-best';
const FIXED_STEP = 1 / 120;

function readBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY) ?? 0) || 0;
  } catch {
    return 0;
  }
}

function writeBest(value) {
  try {
    localStorage.setItem(BEST_KEY, String(Math.floor(value)));
  } catch {
    /* a browser with storage turned off: the best score just does not survive the tab */
  }
}

export function createGame(canvas, options = {}) {
  const g = canvas.getContext('2d', { alpha: false });
  const input = createInput(canvas);
  const audio = options.mutedAudio ? { unlock() {}, gobble() {}, jump() {}, land() {}, whoosh() {}, clang() {}, hit() {}, spot() {}, hide() {}, escaped() {}, caught() {}, isMuted: () => true } : createAudio();

  const game = {
    mode: 'title',
    clock: 0,
    best: readBest(),
    score: 0,
    seconds: 0,
    pops: [],
    dust: [],
    shake: 0,
    flash: 0,
    banner: { text: 'THE FARMYARD', sub: '', age: 9 },
    bird: null,
    farmer: null,
    world: null,
    rng: makeRng(1),
    combo: createCombo(),
    feedback: createFeedback(),
    tips: createTips(),
    tipWords: null,
    camX: 0,
    frozen: Boolean(options.frozen),
  };

  function reset(seed = Date.now() % 100000) {
    game.rng = makeRng(seed);
    game.bird = createTurkey();
    game.farmer = createFarmer();
    game.world = createWorld(game.rng);
    game.score = 0;
    game.seconds = 0;
    game.pops = [];
    game.dust = [];
    game.shake = 0;
    game.flash = 0;
    game.camX = 0;
    game.combo = createCombo();
    game.feedback = createFeedback();
    game.tips = createTips();
    game.tipWords = null;
    game.banner = game.world.banner;
  }

  function startRun(seed) {
    reset(seed ?? Math.floor(Math.random() * 900000) + 1000);
    game.mode = 'running';
    audio.unlock();
  }

  function pop(text, colour = '#fff3d0') {
    game.pops.push({ text, colour, x: CAMERA_OFFSET + 60, y: 420, age: 0 });
  }

  function endRun(kind) {
    if (game.mode !== 'running') return;
    if (kind === 'escaped') {
      game.score += SCORE.escapeBonus + game.bird.lives * SCORE.featherBonus;
      game.mode = 'escaped';
      audio.escaped();
    } else {
      game.mode = 'caught';
      audio.caught();
    }
    if (game.score > game.best) {
      game.best = Math.floor(game.score);
      writeBest(game.best);
    }
  }

  function applyEvent(events) {
    for (const event of events) {
      if (event === 'jump') audio.jump();
      else if (event === 'land') audio.land();
      else if (event === 'spot') audio.spot();
    }
  }

  function step(dt, overrideIntent) {
    game.clock += dt;
    for (const p of game.pops) p.age += dt;
    game.pops = game.pops.filter((p) => p.age < 1.1);
    for (const d of game.dust) {
      d.age += dt;
      d.x -= d.drift * dt;
      d.y -= 12 * dt;
      d.r += dt * 18;
    }
    game.dust = game.dust.filter((d) => d.age < 0.8);
    game.shake = Math.max(0, game.shake - dt * 2.2);
    game.flash = Math.max(0, game.flash - dt * 2.5);

    if (game.mode === 'title') {
      if (!game.frozen && (input.wasPressed('up') || input.wasPressed('enter'))) startRun();
      input.endFrame();
      return;
    }
    if (game.mode === 'caught' || game.mode === 'escaped') {
      if (!game.frozen && (input.wasPressed('restart') || input.wasPressed('up'))) startRun();
      input.endFrame();
      return;
    }
    if (game.mode === 'paused') {
      if (input.wasPressed('pause')) game.mode = 'running';
      input.endFrame();
      return;
    }
    if (input.wasPressed('pause')) {
      game.mode = 'paused';
      input.endFrame();
      return;
    }

    const intent = overrideIntent ?? {
      jump: input.wasPressed('up') || input.takePointerJump(),
      jumpHeld: input.isDown('up'),
      duck: input.isDown('down'),
      dash: input.isDown('dash'),
    };

    const bird = game.bird;
    const farmer = game.farmer;
    const world = game.world;

    applyEvent(updateTurkey(bird, dt, intent, stageAt(metresOf(bird)).stage));

    game.camX = bird.x - CAMERA_OFFSET;
    const worldEvents = updateWorld(world, dt, bird, game.camX);
    if (worldEvents.stageChanged) {
      game.banner = world.banner;
      pop('NEW GROUND', '#ffd15c');
    }
    game.banner = world.banner;

    applyEvent(updateHazards(world.hazards, dt, bird));

    const collisions = resolveCollisions(world.hazards, bird);
    const hidingNow = Boolean(collisions.hidingBale) && bird.ducking;
    if (hidingNow) {
      const first = beginHide(world, collisions.hidingBale);
      if (first) {
        game.score += SCORE.hideBonus;
        pop('HIDDEN +' + SCORE.hideBonus, '#b7e07a');
        audio.hide();
      }
    } else if (world.hideTimer > 0) {
      endHide(world);
    }

    applyEvent(updateFarmer(farmer, dt, bird, world.hideTimer, game.world.stageIndex));

    // Knives and fences that went by count as cleared, and each one feeds the chain.
    for (const hazard of world.hazards) {
      const knifeCleared = hazard.kind === 'knife' && hazard.scored && !hazard.credited;
      const fenceCleared = hazard.kind === 'fence' && hazard.x < bird.x - 80 && !hazard.credited;
      if (!knifeCleared && !fenceCleared) continue;
      hazard.credited = true;
      const chain = noteDodge(game.combo);
      const gained = dodgeValue(SCORE.knifeCleared, chain.mult);
      game.score += gained;
      if (chain.milestone) {
        pop(`${milestoneWord(chain.streak)} ×${chain.mult}`, '#ffd15c');
        feedbackCallout(game.feedback, milestoneWord(chain.streak), '#ffd15c', VIEW.w / 2, 214);
      } else if (knifeCleared) {
        pop(`NICE DODGE +${gained}${chain.mult > 1 ? ` (×${chain.mult})` : ''}`);
      }
    }

    // A whisker past a blade is worth something too, and it says so.
    const whiskers = noteNearMisses(game.feedback, world.hazards, bird, game.camX);
    if (whiskers > 0) {
      game.score += FEEDBACK.nearMissBonus * whiskers;
      audio.whoosh();
    }

    if (bird.dashing && Math.random() < dt * 22) noteDash(game.feedback, CAMERA_OFFSET - 40, bird.y);

    if (collisions.hit && bird.invulnerable <= 0) {
      const kind = collisions.hit.kind;
      hurtTurkey(bird);
      const broken = noteHit(game.combo);
      if (broken.lost > 2) feedbackCallout(game.feedback, 'CHAIN BROKEN', '#ff8a5c', VIEW.w / 2, 236);
      farmer.gap = Math.max(0, farmer.gap - gapAfterHit(kind));
      game.shake = 1;
      game.flash = kind === 'oven' ? 0.9 : 0.6;
      pop(kind === 'oven' ? 'SCORCHED!' : 'SLASHED!', '#ff8a5c');
      audio.hit();
      for (let i = 0; i < 8; i += 1) {
        game.dust.push({ x: CAMERA_OFFSET, y: 560, r: 4 + Math.random() * 8, age: 0, drift: 40 + Math.random() * 90 });
      }
      if (bird.lives <= 0) {
        endRun('caught');
        input.endFrame();
        return;
      }
    }

    if (bird.onGround && !bird.ducking && Math.random() < dt * 26) {
      game.dust.push({ x: CAMERA_OFFSET - 30, y: VIEW.ground - 6, r: 3 + Math.random() * 6, age: 0, drift: 30 + Math.random() * 40 });
    }

    const metres = metresOf(bird);
    game.score += (bird.speed * dt) / PX_PER_METRE * SCORE.perMetre;
    game.seconds += dt;
    updateCombo(game.combo, dt);
    updateFeedback(game.feedback, dt, farmer);
    const tip = updateTips(game.tips, metres);
    if (tip) game.tipWords = tip;
    game.tipMetres = metres;

    if (escapeReached(bird)) endRun('escaped');
    else if (farmerCaught(farmer)) endRun('caught');

    input.endFrame();
  }

  function drawWorldEntities() {
    const camX = game.camX;
    const bird = game.bird;
    const hazards = game.world.hazards;

    if (camX + VIEW.w > escapeGateX() - 500) drawEscapeGate(g, escapeGateX() - camX, VIEW.ground);

    for (const hazard of hazards) {
      const sx = hazard.x - camX;
      if (sx < -260 || sx > VIEW.w + 360) continue;
      if (hazard.kind === 'oven') drawOven(g, sx, hazard.y, { heat: 0.65 + Math.min(0.35, game.bird.x / 40000), scale: 1 });
      else if (hazard.kind === 'fence') drawFence(g, sx, hazard.y, 1.2);
      else if (hazard.kind === 'bale') drawBale(g, sx, hazard.y, { rustle: game.clock * 2, scale: 1 });
    }
  }

  function drawCharacters() {
    const camX = game.camX;
    const bird = game.bird;
    const farmer = game.farmer;

    const fx = farmerX(bird, farmer) - camX;
    if (fx > -220) {
      drawFarmer(g, fx, VIEW.ground + 6, {
        runPhase: farmer.runPhase,
        lunging: farmer.lunging,
        reaching: farmer.lunging || farmer.gap < 260,
        angry: farmerStageGlare(farmer),
      });
      if (farmer.shout > 0) drawShout(g, fx + 20, VIEW.ground - 210, farmer.shoutText, 1.6 - farmer.shout);
    }

    drawTurkey(g, bird.x - camX, bird.y + 4, {
      runPhase: bird.runPhase,
      airborne: !bird.onGround,
      ducking: bird.ducking,
      dashing: bird.dashing,
      hitFlash: bird.hitFlash,
      hurtBlink: bird.invulnerable > 0 && Math.floor(game.clock * 18) % 2 === 0,
      fan: clamp(bird.speed / 700, 0.4, 1),
      alert: farmer.gap < 260,
      facing: 1,
    });

    for (const hazard of game.world.hazards) {
      if (hazard.kind !== 'knife') continue;
      const sx = hazard.x - camX;
      if (sx < -120 || sx > VIEW.w + 120) continue;
      drawKnife(g, sx, hazard.y, { spin: hazard.spin, scale: hazard.height > 44 ? 1.05 : 0.9, kind: hazard.high ? 'cleaver' : 'chef' });
    }

    for (const d of game.dust) drawDust(g, d.x - camX + camX * 0, d.y, d.r, Math.max(0, 0.5 - d.age));
  }

  function render() {
    const metres = game.bird ? metresOf(game.bird) : game.clock * 30;
    g.save();
    if (game.shake > 0) {
      const s = game.shake * 10;
      g.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
    }

    drawBackdrop(g, game.mode === 'title' ? game.clock * 30 : metres);
    drawGround(g, game.mode === 'title' ? game.clock * 30 : metres);

    if (game.mode === 'title') {
      drawTitle(g, { clock: game.clock, best: game.best });
    } else {
      drawWorldEntities();
      drawIncoming(g, game.world.hazards, game.camX, game.clock);
      drawDashLines(g, game.feedback);
      drawCharacters();
      drawNearMiss(g, game.feedback);
      drawScorePop(g, game.pops);
      drawCallouts(g, game.feedback);
      drawEdgeHeat(g, game.feedback);
      drawHud(g, {
        bird: game.bird,
        farmer: game.farmer,
        score: game.score,
        banner: game.banner,
        combo: game.combo,
        stageIndex: game.world.stageIndex,
      });
      drawTips(g, game.tips, metres, game.camX, CAMERA_OFFSET);
      const straight = game.mode === 'running' ? finalStraightWords(metres) : null;
      if (straight) {
        g.globalAlpha = 0.85;
        g.fillStyle = '#ffd15c';
        g.font = 'bold 22px Georgia, serif';
        g.textAlign = 'center';
        g.fillText(straight.toUpperCase(), VIEW.w / 2, VIEW.h - 96);
        g.globalAlpha = 1;
      }
      if (game.flash > 0) {
        g.fillStyle = `rgba(255, 80, 40, ${game.flash * 0.35})`;
        g.fillRect(0, 0, VIEW.w, VIEW.h);
      }
      if (game.mode === 'caught') {
        drawCaught(g, {
          clock: game.clock,
          score: game.score,
          metres: metres,
          best: game.best,
          combo: game.combo,
          feedback: game.feedback,
        });
      } else if (game.mode === 'escaped') {
        drawEscaped(g, {
          clock: game.clock,
          score: game.score,
          seconds: game.seconds,
          lives: game.bird.lives,
          best: game.best,
          combo: game.combo,
          feedback: game.feedback,
        });
      } else if (game.mode === 'paused') {
        drawPause(g);
      }
    }
    g.restore();
  }

  reset(options.seed ?? 42);
  game.startRun = startRun;
  game.reset = reset;

  // The screenshot scenes drive step() by hand with their own intents; the live page runs this loop.
  let accumulator = 0;
  let last = performance.now();
  function frame(now) {
    const elapsed = Math.min(0.25, (now - last) / 1000);
    last = now;
    if (!game.frozen) {
      accumulator += elapsed;
      let guard = 0;
      while (accumulator >= FIXED_STEP && guard < 12) {
        step(FIXED_STEP);
        accumulator -= FIXED_STEP;
        guard += 1;
      }
    }
    render();
    requestAnimationFrame(frame);
  }

  const shotMode = new URLSearchParams(window.location.search).get('shot');
  if (shotMode) applyShotMode(game, step, shotMode, options);
  requestAnimationFrame(frame);

  return { game, step, render, startRun, reset };
}

// Boot: the page ships one canvas and one module, so the module starts the game. The game object is
// left on window for the screenshot scenes and for poking at a run in the browser console.
const canvas = document.getElementById('game');
if (canvas instanceof HTMLCanvasElement) {
  const api = createGame(canvas);
  window.__game = api.game;
}
