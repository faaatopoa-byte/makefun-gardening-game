// The interface around the beds: season calendar on top, seed shop and harvest basket on
// the right, tools and the End Day button below, plus the night, season and year cards.
// Hit rectangles are exported so input.js clicks exactly what is drawn.

import { CROPS, DAYS_PER_SEASON, LAYOUT, PALETTE, PLOT_W, SEASONS, TOOLS, WEATHERS, YEAR_GOAL, seasonBonus, seedPrice } from './config.js';
import { roundRect, shade, star } from './render.js';

const FONT = 'Arial, Helvetica, sans-serif';

export function seedRowRect(i) {
  return { x: LAYOUT.panel.x + 14, y: LAYOUT.panel.y + 92 + i * 45, w: LAYOUT.panel.w - 28, h: 41 };
}
export function buyRect(i) {
  const r = seedRowRect(i);
  return { x: r.x + r.w - 76, y: r.y + 7, w: 66, h: 27 };
}
export function toolRect(i) {
  return { x: LAYOUT.toolBar.x + 16 + i * 158, y: LAYOUT.toolBar.y + 44, w: 146, h: 62 };
}
export const END_DAY_RECT = { x: LAYOUT.toolBar.x + 16 + 5 * 158 + 6, y: LAYOUT.toolBar.y + 44, w: 356, h: 62 };
export const MODAL_BUTTON = { x: 490, y: 520, w: 300, h: 54 };
export const START_BUTTON = { x: 465, y: 512, w: 350, h: 60 };

export function drawHud(ctx, state) {
  drawTopBar(ctx, state);
  drawPanel(ctx, state);
  drawToolBar(ctx, state);
  drawPopups(ctx, state);
  if (state.screen === 'title') drawTitle(ctx, state);
  if (state.screen === 'night') drawNightCard(ctx, state);
  if (state.screen === 'season') drawSeasonCard(ctx, state);
  if (state.screen === 'year') drawYearCard(ctx, state);
}

function drawTopBar(ctx, state) {
  const season = SEASONS[state.seasonIndex];
  ctx.fillStyle = '#2e4a26';
  ctx.fillRect(0, 0, 1280, 66);
  ctx.fillStyle = '#3c5f31';
  ctx.fillRect(0, 62, 1280, 4);

  // Title block.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = `bold 21px ${FONT}`;
  ctx.fillText('Kebun Tunas', 18, 28);
  ctx.fillStyle = '#cfe8bf';
  ctx.font = `bold 12px ${FONT}`;
  ctx.fillText('SPROUT SEASON', 18, 48);

  // Season calendar: four season pills, then 28 day dots for the current season.
  const pillW = 122;
  SEASONS.forEach((s, i) => {
    const x = 196 + i * (pillW + 8);
    const active = i === state.seasonIndex;
    ctx.fillStyle = active ? s.accent : 'rgba(255,255,255,0.14)';
    roundRect(ctx, x, 7, pillW, 26, 13);
    ctx.fill();
    ctx.fillStyle = active ? '#21301c' : '#d7e8cb';
    ctx.font = `bold 15px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(s.name, x + pillW / 2, 25);
  });
  ctx.textAlign = 'left';
  ctx.fillStyle = '#d7e8cb';
  ctx.font = `bold 12px ${FONT}`;
  ctx.fillText(`Year ${state.year} · Day ${state.day} of ${DAYS_PER_SEASON}`, 196, 52);
  for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
    const x = 356 + d * 12.4;
    ctx.fillStyle = d < state.day - 1 ? season.accent : d === state.day - 1 ? '#ffffff' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(x, 47, d === state.day - 1 ? 5 : 3.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Weather today and tomorrow's forecast.
  drawWeather(ctx, 742, 10, state.weather, 'Today');
  drawWeather(ctx, 852, 10, state.forecast, 'Tomorrow');

  // Coins and the year goal.
  ctx.fillStyle = PALETTE.coin;
  ctx.beginPath();
  ctx.arc(986, 22, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a4d00';
  ctx.font = `bold 13px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('c', 986, 27);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 22px ${FONT}`;
  ctx.fillText(`${state.coins}`, 1004, 30);
  ctx.font = `bold 11px ${FONT}`;
  ctx.fillStyle = '#d7e8cb';
  ctx.fillText(`Year goal ${YEAR_GOAL}c`, 1004, 50);
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fillRect(1100, 40, 162, 10);
  ctx.fillStyle = PALETTE.coin;
  ctx.fillRect(1100, 40, 162 * Math.min(1, state.yearEarned / YEAR_GOAL), 10);
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 12px ${FONT}`;
  ctx.fillText(`${state.yearEarned}c earned`, 1100, 28);
}

function drawWeather(ctx, x, y, weatherId, label) {
  const w = WEATHERS[weatherId];
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  roundRect(ctx, x, y, 100, 46, 9);
  ctx.fill();
  if (weatherId === 'sunny') {
    ctx.fillStyle = '#ffd93b';
    ctx.beginPath();
    ctx.arc(x + 20, y + 22, 10, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = weatherId === 'rain' ? '#9db8d2' : '#ffffff';
    ctx.beginPath();
    ctx.arc(x + 15, y + 24, 8, 0, Math.PI * 2);
    ctx.arc(x + 25, y + 19, 10, 0, Math.PI * 2);
    ctx.fill();
    if (weatherId === 'rain') {
      ctx.strokeStyle = '#7ec3f5';
      ctx.lineWidth = 2;
      ctx.beginPath();
      [14, 22, 30].forEach((dx) => {
        ctx.moveTo(x + dx, y + 32);
        ctx.lineTo(x + dx - 2, y + 40);
      });
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 13px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(w.name, x + 40, y + 21);
  ctx.fillStyle = '#cfe8bf';
  ctx.font = `11px ${FONT}`;
  ctx.fillText(label, x + 40, y + 37);
}

function drawPanel(ctx, state) {
  const p = LAYOUT.panel;
  const season = SEASONS[state.seasonIndex];
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, p.x, p.y, p.w, p.h, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 3;
  roundRect(ctx, p.x, p.y, p.w, p.h, 14);
  ctx.stroke();
  if (state.shopFlash > 0) {
    ctx.strokeStyle = `rgba(245,185,33,${0.4 + 0.4 * Math.sin(state.time * 6)})`;
    ctx.lineWidth = 5;
    roundRect(ctx, p.x - 3, p.y - 3, p.w + 6, p.h + 6, 16);
    ctx.stroke();
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 20px ${FONT}`;
  ctx.fillText('Seed Shop & Inventory', p.x + 16, p.y + 30);
  ctx.font = `13px ${FONT}`;
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText('Click a seed to select it. Buy adds one seed.', p.x + 16, p.y + 50);
  ctx.font = `bold 13px ${FONT}`;
  ctx.fillStyle = '#7a4d00';
  ctx.fillText(`${season.name} bonus crops pay x1.5 and seeds cost less.`, p.x + 16, p.y + 70);

  CROPS.forEach((crop, i) => {
    const r = seedRowRect(i);
    const selected = state.selectedSeed === crop.id;
    const bonus = seasonBonus(crop, season.id) > 1;
    ctx.fillStyle = selected ? '#ffe9a8' : '#ffffff';
    roundRect(ctx, r.x, r.y, r.w, r.h, 9);
    ctx.fill();
    ctx.strokeStyle = selected ? '#d9a41f' : '#e3d3a3';
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, r.x, r.y, r.w, r.h, 9);
    ctx.stroke();

    drawCropIcon(ctx, crop, r.x + 24, r.y + 22, 13);
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 16px ${FONT}`;
    ctx.fillText(crop.name, r.x + 46, r.y + 19);
    ctx.font = `12px ${FONT}`;
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.fillText(`${crop.days} days · sells ${crop.sell}c`, r.x + 46, r.y + 35);
    if (bonus) {
      ctx.fillStyle = '#b8860b';
      ctx.font = `bold 12px ${FONT}`;
      ctx.fillText('x1.5', r.x + 150, r.y + 19);
    }
    // Seed count badge.
    ctx.fillStyle = '#e8f3e2';
    roundRect(ctx, r.x + 196, r.y + 8, 52, 25, 12);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 15px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(`x${state.seeds[crop.id] || 0}`, r.x + 222, r.y + 26);
    // Buy button with the seasonal price.
    const b = buyRect(i);
    const price = seedPrice(crop, season.id);
    const afford = state.coins >= price;
    ctx.fillStyle = afford ? '#3f9e3f' : '#b9bfae';
    roundRect(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold 13px ${FONT}`;
    ctx.fillText(`Buy ${price}c`, b.x + b.w / 2, b.y + 18);
  });

  // Harvest basket: what the season has paid out so far, crop by crop.
  const by = p.y + 412;
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 16px ${FONT}`;
  ctx.fillText('Harvest Basket', p.x + 16, by);
  ctx.font = `12px ${FONT}`;
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText(`${state.totalHarvests} harvests all time`, p.x + 150, by);
  CROPS.forEach((crop, i) => {
    const x = p.x + 20 + i * 52;
    const y = by + 26;
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, x - 20, y - 20, 44, 44, 9);
    ctx.fill();
    ctx.strokeStyle = '#e3d3a3';
    ctx.lineWidth = 1.5;
    roundRect(ctx, x - 20, y - 20, 44, 44, 9);
    ctx.stroke();
    drawCropIcon(ctx, crop, x + 2, y - 2, 11);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 13px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(`${state.basket[crop.id] || 0}`, x + 2, y + 18);
  });
}

// A small recognisable icon per crop, reused in the shop and the basket.
export function drawCropIcon(ctx, crop, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = crop.leaf;
  ctx.beginPath();
  ctx.ellipse(-s * 0.5, -s * 0.55, s * 0.5, s * 0.26, -0.6, 0, Math.PI * 2);
  ctx.ellipse(s * 0.5, -s * 0.55, s * 0.5, s * 0.26, 0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = crop.color;
  if (crop.id === 'carrot') {
    ctx.beginPath();
    ctx.moveTo(-s * 0.7, -s * 0.2);
    ctx.lineTo(s * 0.7, -s * 0.2);
    ctx.lineTo(0, s * 0.95);
    ctx.closePath();
    ctx.fill();
  } else if (crop.id === 'pumpkin') {
    ctx.beginPath();
    ctx.ellipse(0, s * 0.25, s * 0.95, s * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(0, s * 0.25, s * 0.4, s * 0.65, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (crop.id === 'sunflower') {
    for (let i = 0; i < 8; i += 1) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * s * 0.6, s * 0.15 + Math.sin(a) * s * 0.6, s * 0.34, s * 0.18, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#7a4a1e';
    ctx.beginPath();
    ctx.arc(0, s * 0.15, s * 0.42, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'corn') {
    ctx.beginPath();
    ctx.ellipse(0, s * 0.25, s * 0.42, s * 0.8, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'chili') {
    ctx.beginPath();
    ctx.ellipse(0, s * 0.3, s * 0.3, s * 0.75, 0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'clover') {
    ctx.fillStyle = '#43b968';
    [-0.5, 0, 0.5].forEach((dx) => {
      ctx.beginPath();
      ctx.arc(dx * s, s * 0.1, s * 0.42, 0, Math.PI * 2);
      ctx.fill();
    });
  } else {
    ctx.beginPath();
    ctx.arc(0, s * 0.25, s * 0.62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(-s * 0.2, s * 0.05, s * 0.18, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawToolBar(ctx, state) {
  const t = LAYOUT.toolBar;
  ctx.fillStyle = 'rgba(46,74,38,0.92)';
  roundRect(ctx, t.x - 6, t.y - 6, t.w + 12, t.h + 6, 14);
  ctx.fill();

  // Message line: the game talks back after every action.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = `bold 16px ${FONT}`;
  ctx.fillText(state.message, t.x + 16, t.y + 24);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#cfe8bf';
  ctx.font = `12px ${FONT}`;
  ctx.fillText(state.muted ? 'Sound off (M)' : 'Sound on (M)', t.x + t.w - 16, t.y + 24);
  ctx.textAlign = 'left';

  TOOLS.forEach((tool, i) => {
    const r = toolRect(i);
    const active = state.tool === tool.id;
    ctx.fillStyle = active ? '#ffd93b' : '#fdf3d8';
    roundRect(ctx, r.x, r.y, r.w, r.h, 11);
    ctx.fill();
    ctx.strokeStyle = active ? '#b8860b' : '#d9c48a';
    ctx.lineWidth = active ? 3.5 : 2;
    roundRect(ctx, r.x, r.y, r.w, r.h, 11);
    ctx.stroke();
    drawToolIcon(ctx, tool.id, r.x + 26, r.y + 30);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold 16px ${FONT}`;
    ctx.fillText(`${tool.key} ${tool.name}`, r.x + 46, r.y + 27);
    ctx.font = `11px ${FONT}`;
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.fillText(tool.id === 'plant' ? `Seed: ${state.selectedSeed}` : tool.hint, r.x + 46, r.y + 46);
  });

  // End Day: the big friendly button that turns the calendar.
  const e = END_DAY_RECT;
  const grad = ctx.createLinearGradient(e.x, e.y, e.x, e.y + e.h);
  grad.addColorStop(0, '#f5a623');
  grad.addColorStop(1, '#e07b1f');
  ctx.fillStyle = grad;
  roundRect(ctx, e.x, e.y, e.w, e.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#9c5a12';
  ctx.lineWidth = 3;
  roundRect(ctx, e.x, e.y, e.w, e.h, 12);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 24px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('End Day', e.x + e.w / 2, e.y + 30);
  ctx.font = `13px ${FONT}`;
  ctx.fillText(`Tomorrow: ${WEATHERS[state.forecast].name} · Space`, e.x + e.w / 2, e.y + 50);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#cfe8bf';
  ctx.font = `12px ${FONT}`;
  ctx.fillText('Click a bed to use the tool · Arrows/WASD move · Q/E change seed · B buy seed · Space ends the day', t.x + 16, t.y + 122);
}

function drawToolIcon(ctx, id, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'water') {
    ctx.fillStyle = '#2f80ed';
    roundRect(ctx, -11, -9, 22, 18, 4);
    ctx.fill();
    ctx.fillStyle = '#1c5fa8';
    ctx.fillRect(-11, -9, 22, 5);
    ctx.save();
    ctx.translate(-12, 2);
    ctx.rotate(0.7);
    ctx.fillRect(-2, -2.5, 16, 5);
    ctx.restore();
  } else if (id === 'plant') {
    ctx.fillStyle = '#a9743f';
    roundRect(ctx, -10, -6, 20, 15, 3);
    ctx.fill();
    ctx.fillStyle = '#3f9e3f';
    ctx.beginPath();
    ctx.ellipse(-4, -11, 6, 3, -0.6, 0, Math.PI * 2);
    ctx.ellipse(4, -11, 6, 3, 0.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'harvest') {
    ctx.fillStyle = '#c98f4e';
    ctx.beginPath();
    ctx.moveTo(-12, -6);
    ctx.lineTo(12, -6);
    ctx.lineTo(8, 9);
    ctx.lineTo(-8, 9);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a5a33';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -6, 9, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#e8382f';
    ctx.beginPath();
    ctx.arc(-3, -8, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'fertilize') {
    ctx.fillStyle = '#7a5a1e';
    roundRect(ctx, -10, -10, 20, 19, 3);
    ctx.fill();
    ctx.fillStyle = '#ffd93b';
    ctx.font = `bold 12px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('F', 0, 4);
  } else {
    ctx.strokeStyle = '#8a5a33';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(8, -10);
    ctx.lineTo(-4, 2);
    ctx.stroke();
    ctx.fillStyle = '#e8c85a';
    ctx.fillRect(-12, 0, 11, 8);
  }
  ctx.restore();
}

function drawPopups(ctx, state) {
  ctx.textAlign = 'center';
  // A popup belongs to its bed: the text is measured and shrunk until the
  // whole pill (text + padding) fits inside one plot width with margin to
  // spare, so a long payout line can never spill over the neighbouring beds.
  const maxTextW = PLOT_W - 46;
  for (const p of state.popups) {
    const t = 1 - p.life / p.max;
    const y = p.y - t * 34;
    let size = 19;
    ctx.font = `bold ${size}px ${FONT}`;
    while (ctx.measureText(p.text).width > maxTextW && size > 11) {
      size -= 1;
      ctx.font = `bold ${size}px ${FONT}`;
    }
    const tw = ctx.measureText(p.text).width;
    const pillW = tw + 18;
    const pillH = size + 11;
    ctx.fillStyle = 'rgba(255,248,231,0.94)';
    roundRect(ctx, p.x - pillW / 2, y - size - 3, pillW, pillH, pillH / 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(122,77,0,0.35)';
    ctx.lineWidth = 1.5;
    roundRect(ctx, p.x - pillW / 2, y - size - 3, pillW, pillH, pillH / 2);
    ctx.stroke();
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, y);
  }
  ctx.textAlign = 'left';
}

function cardBase(ctx, title, subtitle) {
  ctx.fillStyle = 'rgba(20,28,16,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = PALETTE.paper;
  roundRect(ctx, 330, 120, 620, 470, 20);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 4;
  roundRect(ctx, 330, 120, 620, 470, 20);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 34px ${FONT}`;
  ctx.fillText(title, 640, 182);
  ctx.font = `16px ${FONT}`;
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText(subtitle, 640, 210);
}

function modalButton(ctx, label) {
  const b = MODAL_BUTTON;
  ctx.fillStyle = '#3f9e3f';
  roundRect(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 21px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(label, b.x + b.w / 2, b.y + 35);
}

function drawNightCard(ctx, state) {
  const s = state.nightSummary;
  if (!s) return;
  const season = SEASONS[state.seasonIndex];
  cardBase(ctx, 'Night falls', `${season.name}, day ${state.day} begins at dawn`);
  ctx.textAlign = 'left';
  let y = 252;
  const line = (label, value, color = PALETTE.ink) => {
    ctx.font = `bold 15px ${FONT}`;
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.fillText(label, 400, y);
    ctx.font = `17px ${FONT}`;
    ctx.fillStyle = color;
    ctx.fillText(value, 400, y + 22);
    y += 56;
  };
  line('Grew overnight', s.grew.length ? s.grew.join(', ') : 'Nothing new grew');
  line('Ready to harvest', s.ripened.length ? s.ripened.join(', ') : 'Nothing ripe yet', '#b8860b');
  line('Needs attention', s.problems.length ? s.problems.join(' · ') : 'The garden is content', s.problems.length ? PALETTE.bad : PALETTE.good);
  line('Weather', `Today ${WEATHERS[s.weather].name} · Tomorrow ${WEATHERS[s.forecast].name}`);
  ctx.textAlign = 'center';
  ctx.font = `14px ${FONT}`;
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText(`Coins ${state.coins} · Year earned ${state.yearEarned}c of ${YEAR_GOAL}c`, 640, 498);
  modalButton(ctx, 'Start the day');
}

function drawSeasonCard(ctx, state) {
  const done = state.yearStats.seasons[state.yearStats.seasons.length - 1];
  const season = SEASONS[state.seasonIndex];
  cardBase(ctx, `${done ? done.name : 'Season'} complete`, `${season.name} begins · Year ${state.year}`);
  if (done) {
    ctx.textAlign = 'center';
    ctx.font = `20px ${FONT}`;
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText(`Harvested ${done.harvested} crops · Earned ${done.earned}c`, 640, 268);
    ctx.font = `17px ${FONT}`;
    ctx.fillStyle = PALETTE.inkSoft;
    ctx.fillText(`Planted ${done.planted} seeds${done.bestCrop ? ` · Best sale: ${done.bestCrop} ${done.bestPay}c` : ''}`, 640, 300);
  }
  drawYearStrip(ctx, state, 640, 356);
  ctx.textAlign = 'center';
  ctx.font = `16px ${FONT}`;
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(`Year progress: ${state.yearEarned}c of ${YEAR_GOAL}c`, 640, 468);
  modalButton(ctx, `Begin ${season.name}`);
}

// The full-year calendar strip: four seasons, 28 days each, days gone filled in.
function drawYearStrip(ctx, state, cx, cy) {
  const cell = 4.6; // 112 days across 515px: fits inside the 620px summary card
  const totalW = DAYS_PER_SEASON * 4 * cell;
  const startX = cx - totalW / 2;
  SEASONS.forEach((s, si) => {
    ctx.fillStyle = s.accent;
    ctx.font = `bold 13px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(s.name, startX + si * DAYS_PER_SEASON * cell + (DAYS_PER_SEASON * cell) / 2, cy - 12);
    for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
      const passed = si < state.seasonIndex || (si === state.seasonIndex && d < state.day - 1);
      const today = si === state.seasonIndex && d === state.day - 1;
      ctx.fillStyle = today ? '#ffffff' : passed ? s.accent : 'rgba(33,48,28,0.14)';
      ctx.strokeStyle = 'rgba(33,48,28,0.25)';
      ctx.lineWidth = 1;
      const x = startX + (si * DAYS_PER_SEASON + d) * cell;
      ctx.fillRect(x + 0.5, cy, cell - 1.5, 16);
      ctx.strokeRect(x + 0.5, cy, cell - 1.5, 16);
    }
  });
}

function drawYearCard(ctx, state) {
  const master = state.yearEarned >= YEAR_GOAL;
  cardBase(ctx, master ? 'Master Gardener' : 'Year complete', `Year ${state.year - 1} harvest report`);
  ctx.fillStyle = PALETTE.coin;
  star(ctx, 640, 268, 34);
  ctx.fillStyle = '#b8860b';
  star(ctx, 640, 268, 20);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 24px ${FONT}`;
  ctx.fillText(`${state.yearEarned}c earned · ${state.yearStats.harvested} harvests`, 640, 336);
  ctx.font = `16px ${FONT}`;
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText(master ? 'The garden fed the whole village. The title is yours.' : `The ${YEAR_GOAL}c goal slipped away this year. The soil remembers your lessons.`, 640, 366);
  drawYearStrip(ctx, { ...state, seasonIndex: 3, day: DAYS_PER_SEASON }, 640, 402);
  ctx.font = `14px ${FONT}`;
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.fillText(`Best year so far: ${Math.max(state.bestYear, state.yearEarned)}c`, 640, 468);
  modalButton(ctx, 'Start a new year');
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(20,28,16,0.45)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = PALETTE.paper;
  roundRect(ctx, 290, 92, 700, 540, 22);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 4;
  roundRect(ctx, 290, 92, 700, 540, 22);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2e6b2e';
  ctx.font = `bold 46px ${FONT}`;
  ctx.fillText('Kebun Tunas', 640, 168);
  ctx.fillStyle = '#b8860b';
  ctx.font = `bold 20px ${FONT}`;
  ctx.fillText('S P R O U T   S E A S O N', 640, 200);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `17px ${FONT}`;
  const lines = [
    'Tend twenty beds through four seasons.',
    'Plant seeds, water them, feed tired soil, and pick each crop',
    'when it ripens. Steady watering earns up to three stars,',
    'and crops sold in their favourite season pay half again.',
    '',
    `Earn ${YEAR_GOAL} coins in one year to become Master Gardener.`,
    'Watch the forecast: rain waters every bed for free.',
    'Aphids and weeds slow growth until you clear them.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 640, 244 + i * 27));
  // A row of the seven crops as the title's promise.
  CROPS.forEach((crop, i) => drawCropIcon(ctx, crop, 430 + i * 70, 482, 17));
  const b = START_BUTTON;
  ctx.fillStyle = '#3f9e3f';
  roundRect(ctx, b.x, b.y, b.w, b.h, 13);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 24px ${FONT}`;
  ctx.fillText('Start gardening', b.x + b.w / 2, b.y + 39);
  ctx.fillStyle = PALETTE.inkSoft;
  ctx.font = `13px ${FONT}`;
  ctx.fillText('Mouse or keyboard · Sound on, M to mute', 640, 606);
  if (state.bestYear > 0) ctx.fillText(`Best year: ${state.bestYear}c`, 640, 626);
}
