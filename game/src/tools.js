// The five tools and the seed shop. Every action answers in the same frame: soil bursts,
// droplets fall, ripe crops fly to the basket, coin popups rise. Nothing here draws; it
// changes state and spawns the particles the renderer will show.

import { CROP_BY_ID, FERTILIZER_COST, SEASONS, plotRect, seasonBonus, seedPrice } from './config.js';
import { addPopup, burst, say, stageOf } from './state.js';
import { STAR_MULT, harvestStars } from './growth.js';
import { sfx } from './audio.js';

export function applyTool(state, index) {
  const plot = state.plots[index];
  const rect = plotRect(index);
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  state.cursor = index;

  if (state.tool === 'plant') return plantSeed(state, plot, cx, cy);
  if (state.tool === 'water') return waterPlot(state, plot, cx, cy);
  if (state.tool === 'harvest') return harvestPlot(state, plot, index, cx, cy);
  if (state.tool === 'fertilize') return fertilizePlot(state, plot, cx, cy);
  return clearPlot(state, plot, cx, cy);
}

function plantSeed(state, plot, cx, cy) {
  const crop = CROP_BY_ID[state.selectedSeed];
  if (plot.crop) {
    say(state, 'That bed is already growing something.');
    sfx.denied();
    return false;
  }
  if (plot.weed) {
    say(state, 'Clear the weeds first (tool 5).');
    sfx.denied();
    return false;
  }
  if ((state.seeds[crop.id] || 0) <= 0) {
    say(state, `No ${crop.name} seeds left. Buy more in the seed panel.`);
    sfx.denied();
    return false;
  }
  state.seeds[crop.id] -= 1;
  plot.crop = crop.id;
  plot.cropDays = crop.days;
  plot.growth = 0;
  plot.wateredDays = 0;
  plot.livedDays = 0;
  plot.aphids = false;
  plot.wilted = plot.moisture < 22;
  state.seasonStats.planted += 1;
  state.yearStats.planted += 1;
  burst(state, cx, cy + 14, 'soil', 12);
  addPopup(state, cx, cy - 26, `${crop.name} planted`, '#2f6b2f');
  say(state, `${crop.name} in the ground. It ripens in ${crop.days} days if kept watered.`);
  sfx.plant();
  return true;
}

function waterPlot(state, plot, cx, cy) {
  plot.moisture = Math.min(100, plot.moisture + 48);
  plot.wilted = false;
  state.watering = 0.7;
  for (let i = 0; i < 16; i += 1) {
    state.particles.push({
      kind: 'drop',
      x: cx - 30 + state.rng() * 60,
      y: cy - 44 + state.rng() * 10,
      vx: (state.rng() - 0.5) * 30,
      vy: 90 + state.rng() * 70,
      life: 0.5,
      max: 0.5,
      size: 2.5,
    });
  }
  say(state, plot.crop ? 'Watered. The soil drinks it in.' : 'Watered the empty bed. Ready for a seed.');
  sfx.water();
  return true;
}

function harvestPlot(state, plot, index, cx, cy) {
  if (!plot.crop) {
    say(state, 'Nothing growing here yet.');
    sfx.denied();
    return false;
  }
  const crop = CROP_BY_ID[plot.crop];
  if (stageOf(plot) < 4) {
    say(state, `${crop.name} is not ripe yet. Give it more days.`);
    sfx.denied();
    return false;
  }
  const season = SEASONS[state.seasonIndex];
  const stars = harvestStars(plot);
  const bonus = seasonBonus(crop, season.id);
  const pay = Math.round(crop.sell * STAR_MULT[stars] * bonus);
  state.coins += pay;
  state.yearEarned += pay;
  state.totalHarvests += 1;
  state.basket[crop.id] += 1;
  state.seasonStats.harvested += 1;
  state.seasonStats.earned += pay;
  state.yearStats.harvested += 1;
  state.yearStats.earned += pay;
  if (pay > state.seasonStats.bestPay) {
    state.seasonStats.bestPay = pay;
    state.seasonStats.bestCrop = crop.name;
  }
  // The crop flies to the basket in the side panel.
  state.particles.push({
    kind: 'fly',
    crop: crop.id,
    x: cx,
    y: cy,
    tx: 1090,
    ty: 470,
    t: 0,
    life: 0.65,
    max: 0.65,
    size: 18,
  });
  burst(state, cx, cy, 'sparkle', 10);
  const starText = '★'.repeat(stars);
  addPopup(state, cx, cy - 36, `+${pay}c ${starText}`, bonus > 1 ? '#b8860b' : '#2f6b2f');
  if (bonus > 1) addPopup(state, cx, cy - 10, 'Season bonus x1.5', '#7a4d00');
  // Soil remembers: most crops take fertility out, clover puts it back.
  plot.fertility = Math.max(5, Math.min(100, plot.fertility + (crop.soilGift ? crop.soilGift : -16)));
  plot.crop = null;
  plot.growth = 0;
  plot.aphids = false;
  plot.wilted = false;
  say(state, bonus > 1 ? `${crop.name} harvested in season. Bonus paid.` : `${crop.name} harvested. ${starText} quality.`);
  sfx.harvest();
  setTimeout(() => sfx.coin(), 120);
  return true;
}

function fertilizePlot(state, plot, cx, cy) {
  if (state.coins < FERTILIZER_COST) {
    say(state, 'Not enough coins for fertilizer.');
    sfx.denied();
    return false;
  }
  state.coins -= FERTILIZER_COST;
  plot.fertility = Math.min(100, plot.fertility + 42);
  burst(state, cx, cy + 10, 'sparkle', 8);
  addPopup(state, cx, cy - 24, 'Soil fed', '#7a5a1e');
  say(state, 'Fertilizer worked in. Crops grow at full speed again.');
  sfx.fertilize();
  return true;
}

function clearPlot(state, plot, cx, cy) {
  if (plot.aphids) {
    plot.aphids = false;
    burst(state, cx, cy, 'leaf', 10);
    addPopup(state, cx, cy - 24, 'Aphids cleared', '#2f6b2f');
    say(state, 'Aphids brushed off. The crop can breathe again.');
    sfx.clear();
    return true;
  }
  if (plot.weed) {
    plot.weed = false;
    burst(state, cx, cy + 8, 'leaf', 10);
    addPopup(state, cx, cy - 24, 'Weeds pulled', '#2f6b2f');
    say(state, 'Weeds pulled. The bed is ready to plant.');
    sfx.clear();
    return true;
  }
  say(state, 'Nothing to clear here.');
  sfx.denied();
  return false;
}

export function buySeed(state, cropId) {
  const crop = CROP_BY_ID[cropId];
  const season = SEASONS[state.seasonIndex];
  const price = seedPrice(crop, season.id);
  if (state.coins < price) {
    say(state, `A ${crop.name} seed costs ${price}c. Harvest something first.`);
    sfx.denied();
    return false;
  }
  state.coins -= price;
  state.seeds[cropId] += 1;
  state.selectedSeed = cropId;
  say(state, `Bought a ${crop.name} seed for ${price}c.`);
  sfx.buy();
  return true;
}

export function selectSeed(state, cropId) {
  state.selectedSeed = cropId;
  state.tool = 'plant';
  const crop = CROP_BY_ID[cropId];
  say(state, `${crop.name} selected: ${crop.days} days, sells for ${crop.sell}c.`);
}
