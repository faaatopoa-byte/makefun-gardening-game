// Sprout Season — static game data: canvas size, layout, crops, seasons, tools, palette.
// Everything the simulation and the drawing code need to agree on lives here, so a balance
// change is a one-file edit.

export const VIEW = { width: 1280, height: 720 };

// Layout rectangles in logical pixels. The beds are the hero: they get the big middle area,
// the season calendar rides on top, the seed and harvest inventory sits right, tools below.
export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 66 },
  beds: { x: 26, y: 86, w: 818, h: 470 },
  panel: { x: 866, y: 86, w: 388, h: 470 },
  toolBar: { x: 26, y: 572, w: 1228, h: 128 },
};
export const GRID = { cols: 5, rows: 4, gap: 12 };
export const PLOT_W = (LAYOUT.beds.w - GRID.gap * (GRID.cols - 1)) / GRID.cols;
export const PLOT_H = (LAYOUT.beds.h - GRID.gap * (GRID.rows - 1)) / GRID.rows;

export function plotRect(index) {
  const col = index % GRID.cols;
  const row = Math.floor(index / GRID.cols);
  return {
    x: LAYOUT.beds.x + col * (PLOT_W + GRID.gap),
    y: LAYOUT.beds.y + row * (PLOT_H + GRID.gap),
    w: PLOT_W,
    h: PLOT_H,
    col,
    row,
  };
}

// Season order and the colour each one paints the sky, the grass and the calendar with.
export const SEASONS = [
  { id: 'spring', name: 'Spring', sky: '#bfe8ff', grass: '#7ec850', accent: '#ff9ecb', evap: 12 },
  { id: 'summer', name: 'Summer', sky: '#8fd8ff', grass: '#5fbf3f', accent: '#ffd93b', evap: 20 },
  { id: 'autumn', name: 'Autumn', sky: '#ffd9a0', grass: '#a8a04a', accent: '#f07f2e', evap: 13 },
  { id: 'winter', name: 'Winter', sky: '#dbe9f5', grass: '#b9cdb4', accent: '#7fb2d9', evap: 7 },
];
export const DAYS_PER_SEASON = 28;
export const YEAR_GOAL = 600; // coins earned in one year for the Master Gardener title
export const FERTILIZER_COST = 4;

// Seven crops, each on its own clock. `bonus` lists seasons that pay 1.5x at harvest and
// discount the seed; `water` is the moisture the crop drinks per day; clover is the soil
// doctor: cheap, low pay, but it hands fertility back instead of taking it.
export const CROPS = [
  { id: 'carrot', name: 'Carrot', days: 3, seed: 4, sell: 11, water: 14, bonus: ['spring'], color: '#f5821f', leaf: '#3f9e3f' },
  { id: 'clover', name: 'Clover', days: 4, seed: 3, sell: 7, water: 10, bonus: ['spring', 'autumn'], color: '#e8f5e9', leaf: '#2e9e5b', soilGift: 22 },
  { id: 'chili', name: 'Chili', days: 5, seed: 7, sell: 19, water: 16, bonus: ['summer'], color: '#e03131', leaf: '#2f8f3e' },
  { id: 'tomato', name: 'Tomato', days: 6, seed: 8, sell: 24, water: 20, bonus: ['summer'], color: '#e8382f', leaf: '#3a9e4d' },
  { id: 'sunflower', name: 'Sunflower', days: 7, seed: 10, sell: 34, water: 18, bonus: ['summer'], color: '#ffc81f', leaf: '#4da34d' },
  { id: 'corn', name: 'Corn', days: 8, seed: 11, sell: 38, water: 22, bonus: ['summer', 'autumn'], color: '#ffd23e', leaf: '#57a83e' },
  { id: 'pumpkin', name: 'Pumpkin', days: 12, seed: 16, sell: 72, water: 24, bonus: ['autumn'], color: '#f07f1a', leaf: '#3f9142' },
];
export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

export function seedPrice(crop, seasonId) {
  return crop.bonus.includes(seasonId) ? Math.max(2, Math.round(crop.seed * 0.8)) : crop.seed;
}
export function seasonBonus(crop, seasonId) {
  return crop.bonus.includes(seasonId) ? 1.5 : 1;
}

// The five tools. Keys 1-5 select them; the gardener visibly holds the active one.
export const TOOLS = [
  { id: 'plant', name: 'Plant', key: '1', hint: 'Plant the selected seed' },
  { id: 'water', name: 'Water', key: '2', hint: 'Water the bed' },
  { id: 'harvest', name: 'Harvest', key: '3', hint: 'Pick a ripe crop' },
  { id: 'fertilize', name: 'Fertilize', key: '4', hint: 'Feed the soil (4c)' },
  { id: 'clear', name: 'Clear', key: '5', hint: 'Clear pests, weeds' },
];

export const WEATHERS = {
  sunny: { id: 'sunny', name: 'Sunny', evap: 1.25 },
  cloudy: { id: 'cloudy', name: 'Cloudy', evap: 0.8 },
  rain: { id: 'rain', name: 'Rain', evap: 0.25, rainGain: 42 },
};

export const PALETTE = {
  ink: '#21301c',
  inkSoft: '#46543e',
  paper: '#fff8e7',
  panel: '#fdf3d8',
  panelEdge: '#d9c48a',
  soilDry: '#b98a5a',
  soilMid: '#96683d',
  soilWet: '#6e4725',
  wood: '#8a5a33',
  woodDark: '#6b4223',
  coin: '#f5b921',
  good: '#3f9e3f',
  bad: '#d64545',
  water: '#3d9be9',
};
