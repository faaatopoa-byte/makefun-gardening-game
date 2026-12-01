// Boot and the frame loop. The canvas is a fixed 1280x720 logical stage scaled to fit the
// window; each frame advances particles and timers, then draws garden, HUD and popups.

import { VIEW } from './config.js';
import { createState, freshSeasonStats, freshYearStats, saveBest } from './state.js';
import { endDay } from './growth.js';
import { drawGarden } from './render.js';
import { drawHud } from './hud.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 7;
const state = createState(seed);
const shot = params.get('shot');
if (shot) stageShot(shot, state);

function resize() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}
window.addEventListener('resize', resize);
resize();

let duskTimer = 0;
const actions = {
  start() {
    state.screen = 'play';
    sfx.fanfare();
    announce('Spring, day 1. Plant a seed to begin.');
  },
  endDay() {
    if (state.screen !== 'play' || duskTimer > 0) return;
    duskTimer = 0.9; // sunset fade, then the night summary
    sfx.dayEnd();
  },
  confirm() {
    if (state.screen === 'year') {
      state.yearEarned = 0;
      state.yearStats = freshYearStats();
      state.seasonStats = freshSeasonStats();
      state.screen = 'play';
      sfx.fanfare();
      announce(`Year ${state.year} begins.`);
      return;
    }
    state.screen = 'play';
    announce(state.message);
  },
};

function finishDay() {
  const summary = endDay(state);
  state.nightSummary = summary;
  if (summary.yearEnded) {
    if (state.yearEarned > state.bestYear) {
      state.bestYear = state.yearEarned;
      saveBest(state.bestYear);
    }
    state.screen = 'year';
    sfx.fanfare();
  } else if (summary.seasonEnded) {
    state.seasonStats = freshSeasonStats();
    state.screen = 'season';
    sfx.fanfare();
  } else {
    state.screen = 'night';
  }
  state.message = summary.ripened.length
    ? `Ripe today: ${summary.ripened.join(', ')}.`
    : 'A new day in the garden.';
  announce(state.message);
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

attachInput(canvas, state, actions);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;

  if (duskTimer > 0) {
    duskTimer -= dt;
    state.dusk = Math.min(1, state.dusk + dt * 1.8);
    if (duskTimer <= 0) {
      state.dusk = 0;
      finishDay();
    }
  }
  if (state.watering > 0) state.watering = Math.max(0, state.watering - dt);
  if (state.shopFlash > 0) state.shopFlash = Math.max(0, state.shopFlash - dt);
  if (state.messageTime > 0) state.messageTime -= dt;
  for (const plot of state.plots) {
    if (plot.justGrew > 0) plot.justGrew = Math.max(0, plot.justGrew - dt);
  }
  state.particles = state.particles.filter((p) => {
    p.life -= dt;
    if (p.kind !== 'fly') {
      p.x += (p.vx || 0) * dt;
      p.y += (p.vy || 0) * dt;
      if (p.kind === 'soil') p.vy += 260 * dt;
    }
    return p.life > 0;
  });
  state.popups = state.popups.filter((p) => {
    p.life -= dt;
    return p.life > 0;
  });

  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawGarden(ctx, state);
  drawHud(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small handle for local play-testing in the console; the game needs nothing from it.
window.SPROUT = { state, actions };
