// Garden state: one plain object the whole game reads and writes. A seeded random generator
// keeps screenshot scenes and weather reproducible; the best year is kept in localStorage.

import { CROPS, GRID } from './config.js';

// Small fast seeded RNG (mulberry32). Same seed, same weather, same aphids.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function emptyPlot() {
  return {
    crop: null, // crop id or null
    growth: 0, // days of growth banked (float)
    moisture: 55, // 0..100, carries between days
    fertility: 70, // 0..100, carries between days
    wateredDays: 0, // days this crop had enough water (drives harvest stars)
    livedDays: 0, // days since planting
    aphids: false,
    weed: false,
    wilted: false,
    justGrew: 0, // seconds left of the stage-up sparkle
  };
}

export function createState(seed = 7) {
  const state = {
    rng: makeRng(seed),
    seed,
    screen: 'title', // title | play | night | season | year
    seasonIndex: 0,
    day: 1, // day inside the season, 1..28
    year: 1,
    coins: 80,
    yearEarned: 0,
    totalHarvests: 0,
    bestYear: loadBest(),
    weather: 'sunny',
    forecast: 'cloudy',
    plots: Array.from({ length: GRID.cols * GRID.rows }, emptyPlot),
    seeds: { carrot: 4, clover: 3, chili: 2, tomato: 2, sunflower: 1, corn: 1, pumpkin: 1 },
    basket: Object.fromEntries(CROPS.map((c) => [c.id, 0])),
    selectedSeed: 'carrot',
    tool: 'plant',
    cursor: 7, // plot index the gardener stands on
    hover: -1,
    message: 'Pick a seed, plant it, keep it watered.',
    messageTime: 0,
    particles: [],
    popups: [],
    watering: 0, // seconds of watering-can animation left
    dusk: 0, // 0..1 sunset fade while the day ends
    nightSummary: null,
    seasonStats: freshSeasonStats(),
    yearStats: freshYearStats(),
    muted: false,
    time: 0,
    shopFlash: 0, // highlight pulse on the seed panel (screenshot scene)
  };
  state.weather = rollWeather(state);
  state.forecast = rollWeather(state);
  return state;
}

export function freshSeasonStats() {
  return { harvested: 0, earned: 0, planted: 0, bestCrop: null, bestPay: 0 };
}
export function freshYearStats() {
  return { harvested: 0, earned: 0, planted: 0, seasons: [] };
}

export function rollWeather(state) {
  const r = state.rng();
  const season = state.seasonIndex;
  // Rain is likelier in spring and autumn, rarer in high summer.
  const rainChance = [0.3, 0.16, 0.28, 0.2][season];
  if (r < rainChance) return 'rain';
  if (r < rainChance + 0.34) return 'cloudy';
  return 'sunny';
}

export function stageOf(plot) {
  if (!plot.crop) return -1;
  const crop = plot.cropDays;
  const ratio = plot.growth / crop;
  if (ratio >= 1) return 4; // ripe
  if (ratio >= 0.72) return 3; // flowering / young fruit
  if (ratio >= 0.42) return 2; // growing
  if (ratio >= 0.14) return 1; // sprout
  return 0; // seed in the soil
}

export function say(state, text) {
  state.message = text;
  state.messageTime = 4;
}

export function addPopup(state, x, y, text, color = '#21301c') {
  state.popups.push({ x, y, text, color, life: 1.4, max: 1.4 });
}

export function burst(state, x, y, kind, n = 10) {
  for (let i = 0; i < n; i += 1) {
    const a = state.rng() * Math.PI * 2;
    const sp = 30 + state.rng() * 90;
    state.particles.push({
      kind,
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 40,
      life: 0.5 + state.rng() * 0.5,
      max: 1,
      size: 2 + state.rng() * 3,
    });
  }
}

function loadBest() {
  try {
    return Number(localStorage.getItem('sprout-season-best')) || 0;
  } catch {
    return 0;
  }
}
export function saveBest(value) {
  try {
    localStorage.setItem('sprout-season-best', String(value));
  } catch {
    // Private mode: the game simply forgets between visits.
  }
}
