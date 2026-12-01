// Drawing the garden itself: sky and grass by season, the twenty beds with their soil,
// crops at five recognisable stages, the gardener holding the active tool, and particles.
// HUD panels live in hud.js; this file keeps the beds as the hero.

import { CROP_BY_ID, LAYOUT, PALETTE, SEASONS, plotRect } from './config.js';
import { stageOf } from './state.js';

export function drawGarden(ctx, state) {
  const season = SEASONS[state.seasonIndex];
  drawBackdrop(ctx, state, season);
  for (let i = 0; i < state.plots.length; i += 1) drawPlot(ctx, state, i);
  drawCursor(ctx, state);
  drawGardener(ctx, state);
  drawParticles(ctx, state);
  if (state.weather === 'rain' && state.screen === 'play') drawRain(ctx, state);
  if (state.dusk > 0) {
    ctx.fillStyle = `rgba(24,20,54,${0.55 * state.dusk})`;
    ctx.fillRect(0, 0, 1280, 720);
  }
}

function drawBackdrop(ctx, state, season) {
  const sky = ctx.createLinearGradient(0, 0, 0, 720);
  sky.addColorStop(0, season.sky);
  sky.addColorStop(0.35, season.grass);
  sky.addColorStop(1, shade(season.grass, -18));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 720);
  // Distant hedge line behind the beds.
  ctx.fillStyle = shade(season.grass, -30);
  ctx.fillRect(0, 66, 1280, 14);
  ctx.fillStyle = shade(season.grass, -12);
  for (let x = 8; x < 1280; x += 46) {
    ctx.beginPath();
    ctx.arc(x, 74, 13, 0, Math.PI * 2);
    ctx.fill();
  }
  // Season accents: blossom in spring, leaves in autumn, snow flecks in winter.
  ctx.fillStyle = season.accent;
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 26; i += 1) {
    const x = ((i * 173 + 41) % 1240) + 20;
    const y = 560 + ((i * 67) % 140);
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Sun or rain cloud, top right of the garden area.
  if (state.weather === 'sunny') {
    ctx.fillStyle = '#ffd93b';
    ctx.beginPath();
    ctx.arc(820, 44, 17, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = state.weather === 'rain' ? '#8fa3b8' : '#ffffff';
    ctx.beginPath();
    ctx.arc(806, 46, 15, 0, Math.PI * 2);
    ctx.arc(826, 40, 19, 0, Math.PI * 2);
    ctx.arc(846, 47, 14, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPlot(ctx, state, index) {
  const plot = state.plots[index];
  const r = plotRect(index);
  // Wooden bed frame.
  ctx.fillStyle = PALETTE.woodDark;
  roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 10);
  ctx.fill();
  // Soil colour tells the moisture story at a glance.
  const soil = plot.moisture >= 55 ? PALETTE.soilWet : plot.moisture >= 28 ? PALETTE.soilMid : PALETTE.soilDry;
  ctx.fillStyle = soil;
  roundRect(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.fill();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.16)';
  ctx.lineWidth = 3;
  for (let f = 1; f <= 3; f += 1) {
    ctx.beginPath();
    ctx.moveTo(r.x + 10, r.y + (r.h / 4) * f);
    ctx.lineTo(r.x + r.w - 10, r.y + (r.h / 4) * f);
    ctx.stroke();
  }
  // Fertility pips along the bottom edge of the bed.
  const pips = Math.round(plot.fertility / 25);
  for (let p = 0; p < 4; p += 1) {
    ctx.fillStyle = p < pips ? '#ffd93b' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(r.x + 14 + p * 13, r.y + r.h - 10, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Moisture bar along the top edge.
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(r.x + 8, r.y + 6, r.w - 16, 5);
  ctx.fillStyle = PALETTE.water;
  ctx.fillRect(r.x + 8, r.y + 6, ((r.w - 16) * plot.moisture) / 100, 5);

  const cx = r.x + r.w / 2;
  const baseY = r.y + r.h - 16;
  if (plot.weed && !plot.crop) drawWeeds(ctx, cx, baseY);
  if (plot.crop) drawCrop(ctx, state, plot, cx, baseY, r);
  if (plot.aphids) drawAphids(ctx, state, cx, baseY - 26);
  if (plot.justGrew > 0) drawSparkleRing(ctx, cx, baseY - 22, state.time);
}

function drawWeeds(ctx, cx, baseY) {
  ctx.strokeStyle = '#5d7a2e';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(cx + i * 13, baseY);
    ctx.quadraticCurveTo(cx + i * 13 - 5, baseY - 16, cx + i * 13 - 9, baseY - 24);
    ctx.moveTo(cx + i * 13, baseY);
    ctx.quadraticCurveTo(cx + i * 13 + 5, baseY - 18, cx + i * 13 + 10, baseY - 26);
    ctx.stroke();
  }
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(cx, baseY - 26, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawAphids(ctx, state, cx, cy) {
  for (let i = 0; i < 7; i += 1) {
    const x = cx + Math.sin(state.time * 3 + i * 1.7) * 20 + (i - 3) * 6;
    const y = cy + Math.cos(state.time * 2.4 + i) * 7;
    ctx.fillStyle = '#263238';
    ctx.beginPath();
    ctx.ellipse(x, y, 4.5, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7cb342';
    ctx.beginPath();
    ctx.arc(x + 1.5, y - 1.5, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Small warning badge so the problem reads even when shrunk.
  ctx.fillStyle = PALETTE.bad;
  ctx.beginPath();
  ctx.arc(cx + 34, cy - 16, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', cx + 34, cy - 12);
}

function drawSparkleRing(ctx, cx, cy, time) {
  ctx.fillStyle = '#fff59d';
  for (let i = 0; i < 6; i += 1) {
    const a = time * 2 + (i * Math.PI) / 3;
    const x = cx + Math.cos(a) * 26;
    const y = cy + Math.sin(a) * 14;
    star(ctx, x, y, 5);
  }
}

export function star(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r : r * 0.4;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

// One crop, five stages. Every crop keeps its own silhouette and colour from sprout to ripe,
// so a bed can be named at a glance in a small screenshot.
function drawCrop(ctx, state, plot, cx, baseY, rect) {
  const crop = CROP_BY_ID[plot.crop];
  const stage = stageOf(plot);
  const sway = Math.sin(state.time * 1.6 + cx * 0.05) * (stage >= 2 ? 2.2 : 0.8);
  const droop = plot.wilted ? 7 : 0;
  const ripe = stage === 4;
  const bob = ripe ? Math.sin(state.time * 3 + cx) * 1.6 : 0;

  if (ripe) {
    ctx.fillStyle = 'rgba(255, 217, 59, 0.28)';
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 24, 46, 34, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(cx + sway, baseY + bob);
  if (stage === 0) {
    // Seed: a clear soil mound with three pale seeds and the first green nub
    // breaking the surface, big enough to read as "just planted" at any size.
    ctx.fillStyle = shade(PALETTE.soilMid, -14);
    ctx.beginPath();
    ctx.ellipse(0, 0, 34, 10, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f5e6c4';
    [-17, 0, 17].forEach((dx) => {
      ctx.beginPath();
      ctx.ellipse(dx, -4, 6, 4.4, 0.4, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.quadraticCurveTo(2, -13, 6, -16);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(9, -17, 6, 3.2, -0.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // A bed grows a small cluster, not one lonely stem: two side shoots flank
    // the main plant so the bed reads full and alive even in a tiny screenshot.
    if (stage >= 2) {
      drawOnePlant(ctx, crop, Math.max(1, stage - 1), droop, -40, 0.68);
      drawOnePlant(ctx, crop, Math.max(1, stage - 1), droop, 40, 0.68);
    } else {
      drawOnePlant(ctx, crop, 1, droop, -32, 0.6);
      drawOnePlant(ctx, crop, 1, droop, 32, 0.6);
    }
    drawOnePlant(ctx, crop, stage, droop, 0, 1);
  }
  ctx.restore();

  // Growth ribbon under the crop: days banked toward ripe.
  const ratio = Math.min(1, plot.growth / crop.days);
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.fillRect(rect.x + 16, rect.y + rect.h - 26, rect.w - 32, 5);
  ctx.fillStyle = ripe ? PALETTE.coin : PALETTE.good;
  ctx.fillRect(rect.x + 16, rect.y + rect.h - 26, (rect.w - 32) * ratio, 5);
  if (ripe) {
    // A dark pill keeps READY readable over soil and glow at any size. It
    // sits in the bed's top-left corner, clear of tall flower heads and
    // fruit in the middle of the bed.
    ctx.fillStyle = '#2e4a26';
    roundRect(ctx, rect.x + 8, rect.y + 14, 64, 19, 9.5);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 13px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('READY', rect.x + 40, rect.y + 28);
  }
}

// One plant of the cluster: stem, leaves and (from stage 3) fruit, scaled so
// side shoots stay smaller than the hero plant in the middle of the bed.
function drawOnePlant(ctx, crop, stage, droop, dx, scale) {
  ctx.save();
  ctx.translate(dx, 0);
  ctx.scale(scale, scale);
  if (stage === 1) {
    drawStem(ctx, crop, 24, droop);
    drawLeaves(ctx, crop, 3, 18, droop);
  } else if (stage === 2) {
    drawStem(ctx, crop, 46, droop);
    drawLeaves(ctx, crop, 5, 27, droop);
  } else {
    drawStem(ctx, crop, crop.id === 'sunflower' || crop.id === 'corn' ? 58 : 56, droop);
    drawLeaves(ctx, crop, 6, 32, droop);
    drawFruit(ctx, crop, stage === 4, droop);
  }
  ctx.restore();
}

function drawStem(ctx, crop, height, droop) {
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(droop, -height / 2, droop * 1.6, -height);
  ctx.stroke();
}

function drawLeaves(ctx, crop, count, size, droop) {
  ctx.fillStyle = crop.leaf;
  for (let i = 0; i < count; i += 1) {
    const side = i % 2 === 0 ? -1 : 1;
    const y = -8 - i * 8;
    ctx.save();
    ctx.translate(side * 3, y);
    ctx.rotate(side * (0.55 + droop * 0.05));
    ctx.beginPath();
    ctx.ellipse(side * size * 0.5, 0, size * 0.55, size * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  if (crop.id === 'clover') {
    ctx.fillStyle = '#43b968';
    [-10, 0, 10].forEach((dx) => {
      ctx.beginPath();
      ctx.arc(dx, -20, 8, 0, Math.PI * 2);
      ctx.fill();
    });
  }
}

function drawFruit(ctx, crop, ripe, droop) {
  const full = ripe ? 1 : 0.55;
  ctx.save();
  ctx.translate(droop * 1.6, 0);
  ctx.scale(1.22, 1.22);
  if (crop.id === 'carrot') {
    ctx.fillStyle = ripe ? crop.color : '#d9a05b';
    ctx.beginPath();
    ctx.moveTo(-11 * full, -14);
    ctx.lineTo(11 * full, -14);
    ctx.lineTo(0, 4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-7, -8);
    ctx.lineTo(7, -8);
    ctx.stroke();
  } else if (crop.id === 'tomato') {
    [[-14, -30], [13, -36], [0, -22]].forEach(([x, y]) => {
      ctx.fillStyle = ripe ? crop.color : '#e8a13c';
      ctx.beginPath();
      ctx.arc(x, y, 10 * full + 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.arc(x - 3, y - 3, 3, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (crop.id === 'chili') {
    [[-15, -34, 0.5], [14, -30, -0.4], [0, -42, 0.1]].forEach(([x, y, rot]) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = ripe ? crop.color : '#7cb342';
      ctx.beginPath();
      ctx.ellipse(0, 6, 5 * full + 1.5, 13 * full + 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  } else if (crop.id === 'sunflower') {
    ctx.fillStyle = ripe ? crop.color : '#d9c05b';
    for (let i = 0; i < 10; i += 1) {
      const a = (i * Math.PI) / 5;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 15, -52 + Math.sin(a) * 15, 8 * full + 2, 4.5, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#7a4a1e';
    ctx.beginPath();
    ctx.arc(0, -52, 10 * full + 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'corn') {
    ctx.fillStyle = ripe ? crop.color : '#cddc39';
    ctx.beginPath();
    ctx.ellipse(10, -34, 8 * full + 2, 17 * full + 4, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(16, -26, 6, 14, 0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(6, -44);
    ctx.lineTo(14, -44);
    ctx.moveTo(5, -36);
    ctx.lineTo(15, -36);
    ctx.stroke();
  } else if (crop.id === 'pumpkin') {
    ctx.fillStyle = ripe ? crop.color : '#a8b545';
    ctx.beginPath();
    ctx.ellipse(0, -12, 24 * full + 5, 17 * full + 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.2)';
    ctx.lineWidth = 2;
    [-12, 0, 12].forEach((dx) => {
      ctx.beginPath();
      ctx.ellipse(dx * full, -12, 7, 15 * full + 3, 0, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.fillStyle = crop.leaf;
    ctx.fillRect(-2.5, -32 * full - 4, 5, 8);
  } else if (crop.id === 'clover') {
    ctx.fillStyle = '#43b968';
    [-14, 0, 14].forEach((dx) => {
      ctx.beginPath();
      ctx.arc(dx, -26, 10 * full + 3, 0, Math.PI * 2);
      ctx.fill();
    });
    if (ripe) {
      ctx.fillStyle = '#ffffff';
      [[0, -40, 6.5], [-13, -33, 4.5], [13, -33, 4.5]].forEach(([x, y, r]) => {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = '#ffd93b';
      ctx.beginPath();
      ctx.arc(0, -40, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// The gardener stands on the selected bed and holds the active tool. The watering can is
// always on her back; with the Water tool (or mid-watering) it is big, tilted, and pouring.
function drawGardener(ctx, state) {
  const r = plotRect(state.cursor);
  const x = r.x + r.w - 34;
  const groundY = r.y + r.h - 8;
  const bob = Math.sin(state.time * 2.2) * 1.2;
  const watering = state.watering > 0 || state.tool === 'water';

  ctx.save();
  ctx.translate(x, groundY + bob);
  // Shadow and boots on the soil line.
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(0, 2 - bob, 17, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d4037';
  ctx.fillRect(-11, -6, 9, 6);
  ctx.fillRect(3, -6, 9, 6);
  // Overalls and shirt.
  ctx.fillStyle = '#3f6fb5';
  ctx.fillRect(-10, -26, 20, 21);
  ctx.fillStyle = '#ffb703';
  ctx.fillRect(-12, -40, 24, 16);
  // Head with a straw hat and a friendly face.
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath();
  ctx.arc(0, -48, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#21301c';
  ctx.beginPath();
  ctx.arc(-3.5, -49, 1.5, 0, Math.PI * 2);
  ctx.arc(3.5, -49, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#21301c';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, -45, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath();
  ctx.ellipse(0, -56, 16, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-8, -63, 16, 8);
  // Arm reaching toward the bed centre.
  ctx.strokeStyle = '#ffb703';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-9, -36);
  ctx.lineTo(-20, -28);
  ctx.stroke();

  drawToolInHand(ctx, state, watering);
  ctx.restore();
}

function drawToolInHand(ctx, state, watering) {
  if (watering) {
    // Big tilted watering can with a spout, pouring toward the soil.
    ctx.save();
    ctx.translate(-30, -30);
    ctx.rotate(-0.5 + Math.sin(state.time * 6) * 0.04);
    ctx.fillStyle = '#2f80ed';
    roundRect(ctx, -13, -11, 26, 22, 5);
    ctx.fill();
    ctx.fillStyle = '#1c5fa8';
    ctx.fillRect(-13, -11, 26, 6);
    ctx.strokeStyle = '#1c5fa8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(2, -14, 9, Math.PI, Math.PI * 2);
    ctx.stroke();
    // Spout and rose head.
    ctx.fillStyle = '#2f80ed';
    ctx.save();
    ctx.translate(-14, 2);
    ctx.rotate(0.7);
    ctx.fillRect(-3, -3, 20, 6);
    ctx.restore();
    ctx.fillStyle = '#1c5fa8';
    ctx.beginPath();
    ctx.ellipse(-27, 11, 6, 4, 0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (state.watering > 0) {
      ctx.fillStyle = 'rgba(61,155,233,0.85)';
      for (let i = 0; i < 7; i += 1) {
        const t = (state.time * 2 + i / 7) % 1;
        ctx.beginPath();
        ctx.arc(-58 - t * 8, -14 + t * 26, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return;
  }
  // The can rides on her back for every other tool, so it is never out of the picture.
  ctx.fillStyle = '#2f80ed';
  roundRect(ctx, 10, -38, 15, 13, 3);
  ctx.fill();
  ctx.fillStyle = '#1c5fa8';
  ctx.fillRect(10, -38, 15, 4);

  if (state.tool === 'plant') {
    // Seed pouch with seeds spilling out.
    ctx.fillStyle = '#a9743f';
    roundRect(ctx, -32, -30, 16, 14, 3);
    ctx.fill();
    ctx.fillStyle = '#f5e6c4';
    [-28, -23, -19].forEach((dx) => {
      ctx.beginPath();
      ctx.arc(dx, -31, 2.4, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (state.tool === 'harvest') {
    // Woven basket.
    ctx.fillStyle = '#c98f4e';
    ctx.beginPath();
    ctx.moveTo(-34, -30);
    ctx.lineTo(-14, -30);
    ctx.lineTo(-17, -16);
    ctx.lineTo(-31, -16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a5a33';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-24, -30, 9, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#e8382f';
    ctx.beginPath();
    ctx.arc(-27, -31, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (state.tool === 'fertilize') {
    ctx.fillStyle = '#7a5a1e';
    roundRect(ctx, -33, -32, 17, 16, 3);
    ctx.fill();
    ctx.fillStyle = '#ffd93b';
    ctx.font = 'bold 10px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('F', -24, -20);
  } else {
    // Clear: a small hand brush.
    ctx.strokeStyle = '#8a5a33';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-18, -28);
    ctx.lineTo(-30, -20);
    ctx.stroke();
    ctx.fillStyle = '#e8c85a';
    ctx.fillRect(-36, -22, 9, 7);
  }
}

function drawCursor(ctx, state) {
  const index = state.hover >= 0 ? state.hover : state.cursor;
  const r = plotRect(index);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  roundRect(ctx, r.x - 5, r.y - 5, r.w + 10, r.h + 10, 12);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.6;
  roundRect(ctx, r.x - 5, r.y - 5, r.w + 10, r.h + 10, 12);
  ctx.stroke();
}

function drawParticles(ctx, state) {
  for (const p of state.particles) {
    const alpha = Math.max(0, p.life / p.max);
    if (p.kind === 'drop') {
      ctx.fillStyle = `rgba(61,155,233,${alpha})`;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, 2.7, 4.6, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'soil') {
      ctx.fillStyle = `rgba(110,71,37,${alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'sparkle') {
      ctx.fillStyle = `rgba(255,217,59,${alpha})`;
      star(ctx, p.x, p.y, p.size + 2);
    } else if (p.kind === 'leaf') {
      ctx.fillStyle = `rgba(67,160,71,${alpha})`;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.size + 2, p.size, p.x * 0.1, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'fly') {
      const t = 1 - p.life / p.max;
      const pos = (tt) => ({
        x: p.x + (p.tx - p.x) * tt,
        y: p.y + (p.ty - p.y) * tt - Math.sin(tt * Math.PI) * 90,
      });
      // Sparkle trail along the arc already flown, so the eye can follow the
      // harvest from the bed to the basket.
      for (let i = 1; i <= 5; i += 1) {
        const tt = t - i * 0.045;
        if (tt < 0) break;
        const tp = pos(tt);
        ctx.fillStyle = `rgba(255,217,59,${0.55 - i * 0.09})`;
        star(ctx, tp.x, tp.y + 6, 6 - i * 0.7);
      }
      const { x, y } = pos(t);
      const crop = CROP_BY_ID[p.crop];
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(t * Math.PI * 2) * 0.18);
      drawFlyCrop(ctx, crop, p.size * (1 - t * 0.25));
      ctx.restore();
    }
  }
}

// The harvested crop in flight, drawn as itself: a ribbed pumpkin with its
// stalk, a tomato with its green calyx, a carrot with leafy top, and so on —
// never a plain coloured ball.
function drawFlyCrop(ctx, crop, s) {
  if (crop.id === 'pumpkin') {
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.ellipse(0, 2, s * 1.05, s * 0.82, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 2;
    [-0.55, 0, 0.55].forEach((k) => {
      ctx.beginPath();
      ctx.ellipse(k * s, 2, s * 0.34, s * 0.76, 0, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(2, -s * 0.85, 3.4, s * 0.3, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.beginPath();
    ctx.ellipse(-s * 0.4, -s * 0.25, s * 0.28, s * 0.16, -0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'tomato') {
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(0, 2, s * 0.82, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.leaf;
    for (let i = 0; i < 5; i += 1) {
      const a = (i * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * s * 0.4, -s * 0.62 + Math.sin(a) * s * 0.16, s * 0.34, s * 0.15, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(-s * 0.3, -s * 0.2, s * 0.22, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'carrot') {
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.moveTo(-s * 0.62, -s * 0.3);
    ctx.lineTo(s * 0.62, -s * 0.3);
    ctx.lineTo(0, s * 1.0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.2)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-s * 0.4, 0);
    ctx.lineTo(s * 0.4, 0);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    [-0.5, 0, 0.5].forEach((k) => {
      ctx.beginPath();
      ctx.ellipse(k * s, -s * 0.62, s * 0.2, s * 0.42, k * 0.8, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (crop.id === 'sunflower') {
    ctx.fillStyle = crop.color;
    for (let i = 0; i < 10; i += 1) {
      const a = (i * Math.PI) / 5;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * s * 0.72, Math.sin(a) * s * 0.72, s * 0.4, s * 0.2, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#7a4a1e';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'corn') {
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.1, s * 0.5, s * 0.95, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 1.8;
    [-0.55, -0.1, 0.35].forEach((k) => {
      ctx.beginPath();
      ctx.moveTo(-s * 0.42, k * s);
      ctx.lineTo(s * 0.42, k * s);
      ctx.stroke();
    });
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(-s * 0.45, s * 0.55, s * 0.22, s * 0.6, 0.5, 0, Math.PI * 2);
    ctx.ellipse(s * 0.45, s * 0.55, s * 0.22, s * 0.6, -0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'chili') {
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.ellipse(0, s * 0.25, s * 0.36, s * 0.85, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(-s * 0.28, -s * 0.55, s * 0.3, s * 0.16, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, -s * 0.6);
    ctx.quadraticCurveTo(-s * 0.45, -s * 0.85, -s * 0.2, -s * 0.95);
    ctx.stroke();
  } else {
    // Clover: three round leaves and its white flower.
    ctx.fillStyle = '#43b968';
    [-0.55, 0, 0.55].forEach((k) => {
      ctx.beginPath();
      ctx.arc(k * s, s * 0.15, s * 0.45, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, -s * 0.45, s * 0.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd93b';
    ctx.beginPath();
    ctx.arc(0, -s * 0.45, s * 0.13, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRain(ctx, state) {
  ctx.strokeStyle = 'rgba(120,180,240,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 70; i += 1) {
    const x = ((i * 97 + state.time * 260) % 1280 + 1280) % 1280;
    const y = ((i * 61 + state.time * 520) % 720 + 720) % 720;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 13);
  }
  ctx.stroke();
}

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.arcTo(x + w, y, x + w, y + rr, rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  ctx.lineTo(x + rr, y + h);
  ctx.arcTo(x, y + h, x, y + h - rr, rr);
  ctx.lineTo(x, y + rr);
  ctx.arcTo(x, y, x + rr, y, rr);
  ctx.closePath();
}

export function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v) => Math.max(0, Math.min(255, v));
  const r = clamp((n >> 16) + amount);
  const g = clamp(((n >> 8) & 0xff) + amount);
  const b = clamp((n & 0xff) + amount);
  return `rgb(${r},${g},${b})`;
}
