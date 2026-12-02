// SPROUT VALE — config: every tuning number lives here, one place.
// Canvas is 960x640. The garden grid is 6 x 4 plots; the HUD frames it.

export const VIEW = { w: 960, h: 640 };

export const GRID = {
  cols: 6,
  rows: 4,
  x0: 90, // left edge of the beds
  y0: 110, // top edge of the beds
  cell: 110, // plot size (px)
  gap: 14,
};

export const CROPS = {
  sunflower: { name: 'Sunflower', key: '1', days: 1, cost: 3, sell: 7, season: 'summer', color: '#ffd23d', stem: '#3f9e4d' },
  carrot: { name: 'Carrot', key: '2', days: 2, cost: 5, sell: 12, season: 'spring', color: '#ff8c42', stem: '#3f9e4d' },
  tomato: { name: 'Tomato', key: '3', days: 3, cost: 10, sell: 25, season: 'summer', color: '#ff4d6d', stem: '#3f9e4d' },
  pumpkin: { name: 'Pumpkin', key: '4', days: 4, cost: 15, sell: 40, season: 'autumn', color: '#ff9d2e', stem: '#3f9e4d' },
};
export const CROP_ORDER = ['sunflower', 'carrot', 'tomato', 'pumpkin'];

export const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
export const SEASON_NAMES = { spring: 'SPRING', summer: 'SUMMER', autumn: 'AUTUMN', winter: 'WINTER' };
export const SEASON_COLORS = { spring: '#7ddc8a', summer: '#ffd23d', autumn: '#ff9d2e', winter: '#9ecfff' };
export const DAYS_PER_SEASON = 3;
export const TOTAL_DAYS = 12;
export const DAY_LENGTH = 50; // seconds per day
export const SEASON_BONUS = 1.5; // +50% coins when harvested in its season

export const SOIL = {
  dryPerDay: 30, // moisture lost each day end
  watered: 100, // moisture after watering
  growthNeeds: 1, // moisture > 0 to grow
};

export const WEED_CHANCE = 0.08; // per empty plot, per day end

export const GARDENER = {
  radius: 16,
  speed: 300, // px/s
  startCoins: 20,
};

export const COLORS = {
  bg: '#1a2b1a',
  bgDeep: '#12200f',
  soil: '#5b3a24',
  soilDry: '#6b4a30',
  soilWet: '#3d2716',
  soilEdge: '#8a6a44',
  grass: '#2e5d2a',
  path: '#c9b18a',
  hud: '#f2f7e9',
  hudDim: '#a8bf9a',
  gold: '#ffd23d',
  water: '#4dc3ff',
  leaf: '#3f9e4d',
  danger: '#ff4d6d',
  panel: 'rgba(10, 20, 8, 0.72)',
  panelEdge: '#4a6b3a',
};

export const SCORE = {
  weedClear: 1,
};
