// The overnight tick: soil dries or drinks the rain, crops grow or stall, aphids arrive,
// weeds creep into empty beds, and the calendar turns. Returns the night summary the
// player reads before the new morning.

import { CROP_BY_ID, DAYS_PER_SEASON, SEASONS, WEATHERS } from './config.js';
import { rollWeather, stageOf } from './state.js';

export function endDay(state) {
  const season = SEASONS[state.seasonIndex];
  const weather = WEATHERS[state.weather];
  const grew = [];
  const ripened = [];
  const problems = [];
  let aphidHits = 0;
  let weedHits = 0;

  for (let i = 0; i < state.plots.length; i += 1) {
    const plot = state.plots[i];
    const before = stageOf(plot);

    // Soil moisture: rain soaks every bed; sun and thirsty crops pull it back down.
    if (weather.rainGain) plot.moisture += weather.rainGain;
    const drink = plot.crop ? CROP_BY_ID[plot.crop].water : 6;
    plot.moisture -= Math.round((season.evap * weather.evap + drink) * 0.62);
    plot.moisture = Math.max(0, Math.min(100, plot.moisture));

    if (plot.crop) {
      const crop = CROP_BY_ID[plot.crop];
      plot.livedDays += 1;
      const watered = plot.moisture >= 22;
      if (watered) plot.wateredDays += 1;
      plot.wilted = !watered;

      let rate = 0;
      if (watered) {
        rate = plot.fertility >= 30 ? 1 : 0.55; // tired soil grows slowly
        if (plot.aphids) rate *= 0.45; // aphids steal the day
        if (crop.bonus.includes(season.id)) rate *= 1.15; // in-season crops thrive
      }
      plot.growth = Math.min(crop.days, plot.growth + rate);

      // Aphids find lush crops first.
      if (!plot.aphids && plot.growth > 0.8 && state.rng() < 0.07) {
        plot.aphids = true;
        aphidHits += 1;
      }
      const after = stageOf(plot);
      if (after > before && before >= 0) {
        plot.justGrew = 1.2;
        if (after === 4) ripened.push(crop.name);
        else grew.push(crop.name);
      }
      if (plot.wilted) problems.push(`${crop.name} is thirsty`);
      if (plot.aphids) problems.push(`${crop.name} has aphids`);
    } else if (!plot.weed && state.rng() < 0.09) {
      plot.weed = true;
      weedHits += 1;
    }
  }

  // Calendar: tomorrow's forecast becomes today's weather, a fresh forecast is rolled.
  state.weather = state.forecast;
  state.forecast = rollWeather(state);
  state.day += 1;

  let seasonEnded = false;
  let yearEnded = false;
  if (state.day > DAYS_PER_SEASON) {
    seasonEnded = true;
    state.yearStats.seasons.push({ ...state.seasonStats, name: season.name });
    state.seasonIndex += 1;
    state.day = 1;
    if (state.seasonIndex > 3) {
      yearEnded = true;
      state.seasonIndex = 0;
      state.year += 1;
    }
  }

  const summary = {
    grew: countNames(grew),
    ripened: countNames(ripened),
    problems: [...new Set(problems)].slice(0, 3),
    aphidHits,
    weedHits,
    weather: state.weather,
    forecast: state.forecast,
    seasonEnded,
    yearEnded,
    endedSeason: seasonEnded ? season.name : null,
  };
  return summary;
}

function countNames(names) {
  const counts = {};
  for (const n of names) counts[n] = (counts[n] || 0) + 1;
  return Object.entries(counts).map(([name, n]) => (n > 1 ? `${name} x${n}` : name));
}

// Harvest quality, 1 to 3 stars: steady watering and fed soil make the crop worth more.
export function harvestStars(plot) {
  if (!plot.crop || plot.livedDays === 0) return 1;
  const care = plot.wateredDays / Math.max(1, plot.livedDays);
  let score = care;
  if (plot.fertility >= 55) score += 0.18;
  if (plot.aphids) score -= 0.3;
  if (score >= 0.95) return 3;
  if (score >= 0.62) return 2;
  return 1;
}

export const STAR_MULT = { 1: 1, 2: 1.3, 3: 1.7 };
