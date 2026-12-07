// All tuning numbers, palette colours and the game's data tables in one place.
export const FIELD = { width: 1280, height: 720 };

export const STEP = 1 / 60;

export const PALETTE = {
  backdrop: '#0b0e14',
  skyTop: '#1a2233',
  skyLow: '#2c3a52',
  sea: '#1d2b40',
  seaLight: '#3d5470',
  rock: '#3a3f4d',
  rockDark: '#262a35',
  lighthouse: '#c9ced8',
  stripe: '#c0392b',
  lamp: '#ffd77a',
  door: '#5b4632',
  grass: '#3d5240',
  wood: '#7a5a3a',
  woodDark: '#4d3a26',
  text: '#eef1f5',
  muted: '#9aa3b2',
  panel: '#1c2230',
  panelEdge: '#3a4356',
  highlight: '#ffd77a',
  accent: '#7fd1c0',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

export const WALK_SPEED = 260;      // px per second
export const CLICK_RADIUS = 46;     // hotspot generosity

export const ROOMS = ['jetty', 'village', 'cliff', 'lamp'];

export const INITIAL_INVENTORY = ['Tin of Oil', 'Torn Letter'];
