// config.js — the whole tuning table of Gravy Run in one place: view size, physics, the three
// stages of the escape and the palettes each one paints the world with.

export const VIEW = { w: 1280, h: 720, ground: 600 };

// Where the escape ends: the far fence of the farm, measured in metres of running.
export const ESCAPE_METRES = 1200;
export const PX_PER_METRE = 26;

export const PHYSICS = {
  gravity: 2650,
  jumpVelocity: -1030,
  jumpCutMultiplier: 0.45, // releasing early shortens the hop, for precision jumps
  baseSpeed: 430,
  dashSpeed: 690,
  duckSpeedFactor: 0.72,
  backPedal: 0.45,
  staminaMax: 100,
  staminaDrain: 42,
  staminaRegen: 26,
  duckHeightFactor: 0.55,
};

export const CHASE = {
  startGap: 520,
  gapCap: 900,
  farmerpace: 402, // the farmer's steady running speed, just under the turkey's
  lungeSpeed: 640,
  lungeEvery: 5.2, // seconds between the farmer's spotting lunges
  lungeDuration: 1.25,
  gapFromKnife: 120,
  gapFromOven: 150,
  gapRecover: 26, // metres a second the turkey wins back on a clean stretch
  hideRecover: 210,
  hideSeconds: 1.6,
};

export const STAGES = [
  {
    id: 'farmyard',
    name: 'THE FARMYARD',
    blurb: 'Past the coop, over the fences, and out from under the farmer’s pitchfork.',
    from: 0,
    to: 400,
    sky: ['#ffd88a', '#f39a4b'],
    ground: '#7a8b3a',
    groundDark: '#5f6f2b',
    hill: ['#b7a24a', '#8f9440'],
    accent: '#c2542c',
    knifeEvery: 2.6,
    ovenEvery: 6.0,
    baleEvery: 9.5,
    speed: 430,
    clouds: true,
  },
  {
    id: 'orchard',
    name: 'THE ORCHARD ROAD',
    blurb: 'Apple crates, cider barrels and a farmer who has called the hounds.',
    from: 400,
    to: 800,
    sky: ['#ffc978', '#c96a3e'],
    ground: '#8a6a30',
    groundDark: '#6d5124',
    hill: ['#a8703a', '#8a5528'],
    accent: '#8f3520',
    knifeEvery: 2.0,
    ovenEvery: 5.0,
    baleEvery: 7.5,
    speed: 460,
    clouds: true,
  },
  {
    id: 'kitchen',
    name: 'THE BUTCHER’S KITCHEN',
    blurb: 'Hot ovens, hanging cleavers, and the oven door already open.',
    from: 800,
    to: ESCAPE_METRES,
    sky: ['#4a2a22', '#22120f'],
    ground: '#5b4038',
    groundDark: '#3d2a24',
    hill: ['#6b463a', '#4a2f27'],
    accent: '#d8542a',
    knifeEvery: 1.5,
    ovenEvery: 3.6,
    baleEvery: 6.0,
    speed: 495,
    clouds: false,
  },
];

export function stageAt(metres) {
  for (let i = STAGES.length - 1; i >= 0; i -= 1) {
    if (metres >= STAGES[i].from) return { stage: STAGES[i], index: i };
  }
  return { stage: STAGES[0], index: 0 };
}

export const SCORE = {
  perMetre: 3,
  knifeCleared: 40,
  ovenCleared: 70,
  hideBonus: 120,
  escapeBonus: 2500,
  featherBonus: 600,
};

export const COLORS = {
  turkeyBody: '#6b4a2f',
  turkeyWarm: '#a9754a',
  turkeyTail: ['#8a5c37', '#c08a55', '#e0b077', '#7a4a2a'],
  wattle: '#c8352a',
  beak: '#e8a33a',
  farmerShirt: '#b8452f',
  farmerOveralls: '#39557a',
  steel: '#cfd6dd',
  steelDark: '#8d979f',
  ember: '#ff8a3d',
};
