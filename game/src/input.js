// Mouse and keyboard: click a bed to use the tool, click the shop to select or buy seeds,
// arrows walk the gardener between beds, Space ends the day. Everything funnels into the
// same applyTool / buySeed calls, so keyboard and mouse can never disagree.

import { CROPS, GRID, TOOLS, VIEW, plotRect } from './config.js';
import { END_DAY_RECT, MODAL_BUTTON, START_BUTTON, buyRect, seedRowRect, toolRect } from './hud.js';
import { applyTool, buySeed, selectSeed } from './tools.js';
import { sfx, setMuted } from './audio.js';

export function attachInput(canvas, state, actions) {
  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
      y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
    };
  }
  const inside = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(event);
    state.hover = plotAt(p);
  });
  canvas.addEventListener('pointerleave', () => {
    state.hover = -1;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(event);
    if (state.screen === 'title') {
      if (inside(p, START_BUTTON)) actions.start();
      return;
    }
    if (state.screen === 'night' || state.screen === 'season' || state.screen === 'year') {
      if (inside(p, MODAL_BUTTON)) actions.confirm();
      return;
    }
    if (inside(p, END_DAY_RECT)) {
      actions.endDay();
      return;
    }
    for (let i = 0; i < TOOLS.length; i += 1) {
      if (inside(p, toolRect(i))) {
        state.tool = TOOLS[i].id;
        sfx.buy();
        return;
      }
    }
    for (let i = 0; i < CROPS.length; i += 1) {
      if (inside(p, buyRect(i))) {
        buySeed(state, CROPS[i].id);
        return;
      }
      if (inside(p, seedRowRect(i))) {
        selectSeed(state, CROPS[i].id);
        return;
      }
    }
    const plot = plotAt(p);
    if (plot >= 0) applyTool(state, plot);
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (state.screen === 'title') {
      if (key === 'enter' || key === ' ') actions.start();
      return;
    }
    if (state.screen !== 'play') {
      if (key === 'enter' || key === ' ') actions.confirm();
      return;
    }
    if (key >= '1' && key <= '5') {
      state.tool = TOOLS[Number(key) - 1].id;
      return;
    }
    if (key === ' ' || key === 'enter') {
      event.preventDefault();
      if (key === 'enter') applyTool(state, state.cursor);
      else actions.endDay();
      return;
    }
    if (key === 'm') {
      state.muted = !state.muted;
      setMuted(state.muted);
      return;
    }
    if (key === 'q' || key === 'e') {
      const ids = CROPS.map((c) => c.id);
      const at = ids.indexOf(state.selectedSeed);
      const next = ids[(at + (key === 'e' ? 1 : ids.length - 1)) % ids.length];
      selectSeed(state, next);
      return;
    }
    if (key === 'b') {
      buySeed(state, state.selectedSeed);
      return;
    }
    const moves = {
      arrowleft: -1, a: -1, arrowright: 1, d: 1,
      arrowup: -GRID.cols, w: -GRID.cols, arrowdown: GRID.cols, s: GRID.cols,
    };
    if (key in moves) {
      event.preventDefault();
      const col = state.cursor % GRID.cols;
      const row = Math.floor(state.cursor / GRID.cols);
      let next = state.cursor + moves[key];
      if (moves[key] === -1 && col === 0) next = state.cursor;
      if (moves[key] === 1 && col === GRID.cols - 1) next = state.cursor;
      if (moves[key] === -GRID.cols && row === 0) next = state.cursor;
      if (moves[key] === GRID.cols && row === GRID.rows - 1) next = state.cursor;
      state.cursor = Math.max(0, Math.min(state.plots.length - 1, next));
      state.hover = state.cursor;
    }
  });
}

function plotAt(p) {
  for (let i = 0; i < GRID.cols * GRID.rows; i += 1) {
    const r = plotRect(i);
    if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) return i;
  }
  return -1;
}
