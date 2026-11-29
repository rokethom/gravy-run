// combo.js — the streak behind the score. Every cleaver that goes by, every oven cleared and every
// bale the farmer loses the bird behind adds to a chain; the chain pays a multiplier and the moment
// it breaks is the loudest thing on screen. One hit and it is gone, which is what makes a clean run
// worth chasing again.

export const COMBO = {
  windowSeconds: 3.4, // how long the chain forgives a quiet stretch before it fades
  graceSeconds: 1.1, // the chain is still alive, dimmed, for this long after the window
  step: 3, // dodges per multiplier step
  maxMultiplier: 8,
  milestoneEvery: 6, // a callout every this many dodges
};

export function createCombo() {
  return {
    streak: 0,
    best: 0,
    mult: 1,
    timer: 0,
    flash: 0, // 1 on a dodge, gone in a fifth of a second: the bar pulses
    loseFlash: 0, // 1 when the chain breaks, fades slower and red
    lostStreak: 0,
  };
}

export function comboMultiplier(streak) {
  return Math.max(1, Math.min(COMBO.maxMultiplier, 1 + Math.floor(streak / COMBO.step)));
}

/** The chain is alive: a clean dodge. Returns what the HUD and the score want to know. */
export function noteDodge(combo) {
  combo.streak += 1;
  combo.best = Math.max(combo.best, combo.streak);
  combo.timer = COMBO.windowSeconds;
  combo.mult = comboMultiplier(combo.streak);
  combo.flash = 1;
  const milestone = combo.streak > 0 && combo.streak % COMBO.milestoneEvery === 0;
  return { streak: combo.streak, mult: combo.mult, milestone };
}

/** A hit ends the chain outright: the multiplier is what a player loses, not just feathers. */
export function noteHit(combo) {
  const lost = combo.streak;
  combo.streak = 0;
  combo.mult = 1;
  combo.timer = 0;
  combo.flash = 0;
  combo.lostStreak = lost;
  combo.loseFlash = lost > 0 ? 1 : 0;
  return { lost };
}

/** Age the timers. `expired` is true on the one step the chain fades away untouched. */
export function updateCombo(combo, dt) {
  let expired = false;
  combo.flash = Math.max(0, combo.flash - dt * 5);
  combo.loseFlash = Math.max(0, combo.loseFlash - dt * 1.6);
  if (combo.streak > 0) {
    combo.timer -= dt;
    if (combo.timer <= -COMBO.graceSeconds) {
      combo.streak = 0;
      combo.mult = 1;
      combo.timer = 0;
      expired = true;
    }
  }
  return { expired };
}

/** 0 when the chain is fresh, 1 when its window has run out: the HUD drains the bar with it. */
export function comboPressure(combo) {
  if (combo.streak <= 0) return 0;
  if (combo.timer >= 0) return 1 - combo.timer / COMBO.windowSeconds;
  return 1;
}

export function multLabel(mult) {
  return `×${mult}`;
}

/** The word that flies up when a milestone lands: it reads as encouragement, never as a demand. */
export function milestoneWord(streak) {
  if (streak >= 30) return 'UNTOUCHABLE';
  if (streak >= 24) return 'BUTCHER-PROOF';
  if (streak >= 18) return 'GRAVY LEGEND';
  if (streak >= 12) return 'CLEAN AS A WHISTLE';
  return 'ON A ROLL';
}

/** The score a dodge is worth at the chain's current multiplier. */
export function dodgeValue(base, mult) {
  return Math.round(base * mult);
}

/** End-of-run summary lines for the ending screens. */
export function comboSummary(combo) {
  if (combo.best < 3) return null;
  return `best chain ${combo.best} · ${multLabel(comboMultiplier(combo.best))}`;
}
