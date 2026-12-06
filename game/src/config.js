// Shared constants for "Pip & the Midnight Clock": a point-and-click adventure
// in a clockmaker's workshop. The scene is one fixed 1280x720 stage; the canvas
// scales it to the window while keeping the coordinates the hotspots use.
export const VIEW = { width: 1280, height: 720 };

// How long the player has, in real seconds, before the Grand Clock strikes
// midnight unwound (the lose state). Puzzle steps add a little time back.
export const MIDNIGHT_SECONDS = 240;
export const TIME_BONUS_SECONDS = 25;

export const STEP_SCORE = 100;
export const FLAVOR_SCORE = 15;

// Inventory item ids, in the order they appear in the strip.
export const ITEM_KEY = 'brass-key';
export const ITEM_OIL = 'oil-can';
export const ITEM_TUNE = 'music-box';

// Hotspot ids. Each one is a rectangle on the stage plus a label the player sees.
export const HOTSPOT_DRAWER = 'drawer';
export const HOTSPOT_CLOCK = 'clock';
export const HOTSPOT_GEARS = 'gears';
export const HOTSPOT_SHELF = 'shelf';
export const HOTSPOT_CAT = 'cat';
export const HOTSPOT_PORTRAIT = 'portrait';
export const HOTSPOT_WINDOW = 'window';
export const HOTSPOT_PENDULUM = 'pendulum';

// The stage rectangles, in canvas coordinates. The renderer draws the matching
// furniture inside each one, so what glows on hover is what the player sees.
export const HOTSPOTS = {
  [HOTSPOT_WINDOW]: { x: 90, y: 60, w: 190, h: 190, label: 'Round window' },
  [HOTSPOT_PORTRAIT]: { x: 520, y: 70, w: 150, h: 180, label: "Grandfather's portrait" },
  [HOTSPOT_SHELF]: { x: 730, y: 110, w: 250, h: 120, label: 'Shelf' },
  [HOTSPOT_CLOCK]: { x: 1010, y: 90, w: 190, h: 470, label: 'Grand Clock' },
  [HOTSPOT_GEARS]: { x: 1045, y: 210, w: 120, h: 130, label: 'Clock gears' },
  [HOTSPOT_DRAWER]: { x: 130, y: 430, w: 260, h: 170, label: 'Desk drawer' },
  [HOTSPOT_CAT]: { x: 560, y: 480, w: 220, h: 110, label: 'Momo the cat' },
  [HOTSPOT_PENDULUM]: { x: 1065, y: 380, w: 80, h: 130, label: 'Pendulum' },
};

// Where Pip the apprentice stands, and how far he walks toward a clicked hotspot.
export const PIP_HOME = { x: 440, y: 470 };
export const PIP_SIZE = 92;

// The dialogue box and the inventory strip, the two bars every screenshot shows.
export const DIALOGUE_BOX = { x: 40, y: 596, w: 1200, h: 62 };
export const INVENTORY_BAR = { x: 40, y: 664, w: 1200, h: 48 };
export const INVENTORY_SLOTS = 5;
