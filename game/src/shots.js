// Screenshot scenes: ?shot=cover|plant|harvest|season&seed=7 stages the real game state
// the way a good morning of play would leave it, so every screenshot is an honest render
// of the game's own code, frozen at a readable moment.

import { CROP_BY_ID } from './config.js';
import { addPopup } from './state.js';

function setPlot(state, index, cropId, growthRatio, moisture, fertility, extra = {}) {
  const plot = state.plots[index];
  const crop = CROP_BY_ID[cropId];
  plot.crop = cropId;
  plot.cropDays = crop.days;
  plot.growth = crop.days * growthRatio;
  plot.moisture = moisture;
  plot.fertility = fertility;
  plot.livedDays = Math.max(1, Math.round(crop.days * growthRatio));
  plot.wateredDays = plot.livedDays;
  plot.aphids = !!extra.aphids;
  plot.weed = false;
  plot.wilted = moisture < 22;
  return plot;
}

function emptyPlot(state, index, moisture, fertility, weed = false) {
  const plot = state.plots[index];
  plot.crop = null;
  plot.growth = 0;
  plot.moisture = moisture;
  plot.fertility = fertility;
  plot.weed = weed;
  plot.aphids = false;
  plot.wilted = false;
  return plot;
}

export function stageShot(name, state) {
  state.screen = 'play';
  if (name === 'plant') return stagePlant(state);
  if (name === 'harvest') return stageHarvest(state);
  if (name === 'season') return stageSeason(state);
  return stageCover(state);
}

// Cover: a lush Summer garden, every growth stage on show, the gardener mid-watering.
function stageCover(state) {
  state.seasonIndex = 1;
  state.day = 14;
  state.year = 1;
  state.coins = 342;
  state.yearEarned = 268;
  state.totalHarvests = 23;
  state.weather = 'sunny';
  state.forecast = 'rain';
  state.seeds = { carrot: 6, clover: 4, chili: 5, tomato: 7, sunflower: 3, corn: 4, pumpkin: 2 };
  state.basket = { carrot: 9, clover: 3, chili: 4, tomato: 6, sunflower: 2, corn: 1, pumpkin: 0 };
  state.tool = 'water';
  state.selectedSeed = 'tomato';
  state.cursor = 7;
  state.hover = 7;
  state.watering = 0.6;
  state.message = 'Watered. The soil drinks it in.';
  // A full, lived-in garden: nineteen beds planted across every stage
  // (seed, sprout, growing, young fruit, READY), one weedy bed for honesty.
  setPlot(state, 0, 'pumpkin', 0.82, 62, 78);
  setPlot(state, 1, 'sunflower', 1, 70, 82);
  setPlot(state, 2, 'tomato', 0.85, 58, 74);
  setPlot(state, 3, 'corn', 0.65, 66, 80);
  setPlot(state, 4, 'carrot', 1, 72, 76);
  setPlot(state, 5, 'tomato', 0.52, 40, 68);
  setPlot(state, 6, 'chili', 0.95, 64, 84);
  setPlot(state, 7, 'sunflower', 0.55, 88, 86);
  setPlot(state, 8, 'clover', 1, 60, 92);
  setPlot(state, 9, 'corn', 0.48, 52, 64);
  setPlot(state, 10, 'carrot', 0.35, 58, 72);
  setPlot(state, 11, 'chili', 0.62, 34, 58, { aphids: true });
  setPlot(state, 12, 'tomato', 1, 74, 88);
  setPlot(state, 13, 'pumpkin', 0.38, 56, 70);
  setPlot(state, 14, 'clover', 0.78, 62, 90);
  setPlot(state, 15, 'carrot', 0.82, 66, 74);
  emptyPlot(state, 16, 48, 66, true);
  setPlot(state, 17, 'sunflower', 0.82, 60, 80);
  setPlot(state, 18, 'corn', 0.92, 68, 84);
  setPlot(state, 19, 'tomato', 0.06, 54, 62);
  // Droplets in the air under the can's spout, over the bed being watered.
  for (let i = 0; i < 16; i += 1) {
    state.particles.push({
      kind: 'drop',
      x: 396 + (i % 4) * 13,
      y: 282 + Math.floor(i / 4) * 12,
      vx: 0,
      vy: 60,
      life: 0.45,
      max: 0.5,
      size: 4,
    });
  }
  return state;
}

// Plant: an early Spring morning, the seed shop in focus, fresh sprouts in damp soil.
function stagePlant(state) {
  state.seasonIndex = 0;
  state.day = 3;
  state.year = 1;
  state.coins = 64;
  state.yearEarned = 22;
  state.totalHarvests = 1;
  state.weather = 'cloudy';
  state.forecast = 'sunny';
  state.seeds = { carrot: 5, clover: 4, chili: 2, tomato: 3, sunflower: 1, corn: 1, pumpkin: 0 };
  state.basket = { carrot: 1, clover: 0, chili: 0, tomato: 0, sunflower: 0, corn: 0, pumpkin: 0 };
  state.tool = 'plant';
  state.selectedSeed = 'carrot';
  state.cursor = 6;
  state.hover = 6;
  state.shopFlash = 3;
  state.message = 'Carrot planted. It ripens in 3 days if kept watered.';
  setPlot(state, 0, 'carrot', 0.05, 70, 80);
  setPlot(state, 1, 'carrot', 0.35, 66, 78);
  setPlot(state, 2, 'clover', 0.3, 62, 84);
  emptyPlot(state, 3, 55, 70);
  emptyPlot(state, 4, 48, 64);
  setPlot(state, 5, 'tomato', 0.05, 72, 76);
  setPlot(state, 6, 'carrot', 0.02, 76, 82);
  setPlot(state, 7, 'clover', 0.55, 60, 88);
  emptyPlot(state, 8, 44, 60, true);
  emptyPlot(state, 9, 52, 68);
  setPlot(state, 10, 'carrot', 0.7, 68, 74);
  setPlot(state, 11, 'tomato', 0.2, 60, 72);
  setPlot(state, 12, 'chili', 0.1, 58, 72);
  setPlot(state, 13, 'carrot', 0.45, 62, 70);
  emptyPlot(state, 14, 54, 70);
  setPlot(state, 15, 'clover', 0.2, 58, 78);
  setPlot(state, 16, 'clover', 0.05, 64, 80);
  emptyPlot(state, 17, 42, 60);
  setPlot(state, 18, 'carrot', 0.05, 56, 68);
  emptyPlot(state, 19, 38, 56);
  addPopup(state, 269, 238, 'Carrot planted', '#2f6b2f');
  return state;
}

// Harvest: late Autumn, pumpkins glowing ripe, the basket full, a bonus payout in the air.
function stageHarvest(state) {
  state.seasonIndex = 2;
  state.day = 20;
  state.year = 1;
  state.coins = 487;
  state.yearEarned = 512;
  state.totalHarvests = 61;
  state.weather = 'sunny';
  state.forecast = 'cloudy';
  state.seeds = { carrot: 3, clover: 6, chili: 2, tomato: 4, sunflower: 1, corn: 5, pumpkin: 3 };
  state.basket = { carrot: 14, clover: 8, chili: 9, tomato: 11, sunflower: 5, corn: 7, pumpkin: 4 };
  state.tool = 'harvest';
  state.selectedSeed = 'pumpkin';
  state.cursor = 12;
  state.hover = 12;
  state.message = 'Pumpkin harvested in season. Bonus paid.';
  setPlot(state, 0, 'pumpkin', 1, 66, 80);
  setPlot(state, 1, 'corn', 1, 70, 82);
  setPlot(state, 2, 'pumpkin', 0.8, 60, 76);
  setPlot(state, 3, 'tomato', 1, 68, 84);
  setPlot(state, 4, 'clover', 1, 62, 94);
  setPlot(state, 5, 'corn', 0.7, 58, 78);
  setPlot(state, 6, 'pumpkin', 1, 72, 86);
  setPlot(state, 7, 'carrot', 1, 64, 72);
  setPlot(state, 8, 'tomato', 0.6, 52, 70);
  setPlot(state, 9, 'sunflower', 0.85, 56, 74);
  setPlot(state, 10, 'chili', 1, 66, 80);
  setPlot(state, 11, 'corn', 0.4, 48, 66);
  emptyPlot(state, 12, 74, 72); // the pumpkin just picked: bare, fed-down soil
  setPlot(state, 13, 'clover', 0.6, 60, 92);
  setPlot(state, 14, 'tomato', 1, 70, 82);
  setPlot(state, 15, 'carrot', 0.5, 54, 68);
  emptyPlot(state, 16, 44, 58);
  setPlot(state, 17, 'pumpkin', 0.45, 58, 72);
  setPlot(state, 18, 'corn', 1, 68, 84);
  setPlot(state, 19, 'clover', 0.25, 56, 86);
  // The payout moment: stars and bonus gold text centred on the harvested
  // bed (plot 12, centre x=435), each popup measured to fit inside the bed.
  addPopup(state, 435, 356, '+184c ★★★', '#b8860b');
  addPopup(state, 435, 382, 'Season bonus x1.5', '#7a4d00');
  state.particles.push({ kind: 'fly', crop: 'pumpkin', x: 435, y: 400, tx: 1090, ty: 470, t: 0, life: 0.55, max: 0.65, size: 22 });
  for (let i = 0; i < 8; i += 1) {
    state.particles.push({
      kind: 'sparkle',
      x: 400 + (i % 4) * 22,
      y: 360 + Math.floor(i / 4) * 20,
      vx: 0,
      vy: -12,
      life: 0.6,
      max: 0.8,
      size: 3,
    });
  }
  return state;
}

// Season: the year-end report card, Master Gardener earned, the whole calendar filled in.
function stageSeason(state) {
  state.seasonIndex = 3;
  state.day = 28;
  state.year = 2;
  state.coins = 712;
  state.yearEarned = 648;
  state.totalHarvests = 96;
  state.bestYear = 648;
  state.weather = 'cloudy';
  state.forecast = 'sunny';
  state.yearStats = {
    harvested: 96,
    earned: 648,
    planted: 104,
    seasons: [
      { name: 'Spring', harvested: 18, earned: 96, planted: 22, bestCrop: 'Carrot', bestPay: 19 },
      { name: 'Summer', harvested: 34, earned: 268, planted: 36, bestCrop: 'Sunflower', bestPay: 87 },
      { name: 'Autumn', harvested: 31, earned: 241, planted: 32, bestCrop: 'Pumpkin', bestPay: 184 },
      { name: 'Winter', harvested: 13, earned: 43, planted: 14, bestCrop: 'Clover', bestPay: 18 },
    ],
  };
  state.seasonStats = { harvested: 13, earned: 43, planted: 14, bestCrop: 'Clover', bestPay: 18 };
  state.basket = { carrot: 22, clover: 15, chili: 13, tomato: 17, sunflower: 8, corn: 11, pumpkin: 10 };
  state.seeds = { carrot: 4, clover: 5, chili: 2, tomato: 3, sunflower: 2, corn: 3, pumpkin: 2 };
  setPlot(state, 0, 'clover', 1, 58, 90);
  setPlot(state, 1, 'carrot', 0.6, 52, 72);
  emptyPlot(state, 2, 46, 64);
  setPlot(state, 3, 'clover', 0.4, 54, 86);
  emptyPlot(state, 4, 44, 60);
  for (let i = 5; i < 20; i += 1) emptyPlot(state, i, 40 + (i % 5) * 4, 58 + (i % 4) * 6, i % 7 === 0);
  state.screen = 'year';
  return state;
}
