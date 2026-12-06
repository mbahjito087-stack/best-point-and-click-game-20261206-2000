// The world: one workshop, one apprentice, one clock that must be wound before
// midnight. All puzzle state lives here; the renderer only paints what it reads.
import {
  FLAVOR_SCORE,
  HOTSPOT_CAT,
  HOTSPOT_CLOCK,
  HOTSPOT_DRAWER,
  HOTSPOT_GEARS,
  HOTSPOT_PENDULUM,
  HOTSPOT_PORTRAIT,
  HOTSPOT_SHELF,
  HOTSPOT_WINDOW,
  HOTSPOTS,
  ITEM_KEY,
  ITEM_OIL,
  ITEM_TUNE,
  MIDNIGHT_SECONDS,
  PIP_HOME,
  STEP_SCORE,
  TIME_BONUS_SECONDS,
} from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';
export const SCREEN_LOSE = 'lose';
export const SCREEN_PAUSED = 'paused';

// The puzzle, in the order a player solves it. Each step names the hotspot it
// needs, the item it consumes (or null), and the flag it sets.
export const PUZZLE_STEPS = [
  { id: 'key', hotspot: HOTSPOT_DRAWER, item: null, gives: ITEM_KEY, flag: 'hasKey', score: STEP_SCORE },
  { id: 'unlock', hotspot: HOTSPOT_CLOCK, item: ITEM_KEY, flag: 'clockOpen', score: STEP_SCORE },
  { id: 'oil', hotspot: HOTSPOT_SHELF, item: null, gives: ITEM_OIL, flag: 'hasOil', score: STEP_SCORE },
  { id: 'gears', hotspot: HOTSPOT_GEARS, item: ITEM_OIL, flag: 'gearsOiled', score: STEP_SCORE },
  { id: 'wind', hotspot: HOTSPOT_PENDULUM, item: null, flag: 'wound', score: STEP_SCORE },
];

const ITEM_INFO = {
  [ITEM_KEY]: { name: 'Brass Key', blurb: 'Warm, heavy, and shaped like a tiny crescent moon.' },
  [ITEM_OIL]: { name: 'Oil Can', blurb: 'Grandfather’s oil can. It smells of lavender and machine oil.' },
  [ITEM_TUNE]: { name: 'Music Box', blurb: 'A wind-up music box that plays a waltz nobody wrote down.' },
};

export function createWorld() {
  const state = freshState();

  function freshState() {
    return {
      screen: SCREEN_TITLE,
      // Puzzle flags, all false until the player earns them.
      hasKey: false,
      clockOpen: false,
      hasOil: false,
      gearsOiled: false,
      wound: false,
      // Flavor flags: the cat, the portrait and the music box are optional.
      catPats: 0,
      portraitTalked: false,
      tunePlayed: false,
      windowPeeked: false,
      drawerOpen: false,
      // Inventory holds item ids; selected is the id the player picked, or null.
      inventory: [],
      selected: null,
      // Dialogue: who speaks and what they say, shown in the dialogue box.
      speaker: 'Pip',
      line: 'The Grand Clock stops at midnight — and midnight is coming!',
      // Pip walks toward whatever the player clicked.
      pip: { x: PIP_HOME.x, y: PIP_HOME.y, targetX: PIP_HOME.x, facing: 1, walking: false },
      // The clock on the wall: seconds left before midnight.
      timeLeft: MIDNIGHT_SECONDS,
      score: 0,
      moves: 0,
      // Animation clocks, in seconds since the game started.
      time: 0,
      blinkAt: 2.4,
      blinking: false,
      shake: 0,
      sparkles: [],
      hovered: null,
      muted: false,
    };
  }

  function reset() {
    const next = freshState();
    for (const key of Object.keys(state)) delete state[key];
    Object.assign(state, next);
  }

  function say(speaker, line) {
    state.speaker = speaker;
    state.line = line;
  }

  function addItem(id) {
    if (!state.inventory.includes(id)) state.inventory.push(id);
  }

  function hasItem(id) {
    return state.inventory.includes(id);
  }

  function addScore(points) {
    state.score += points;
  }

  function addTime(seconds) {
    state.timeLeft = Math.min(MIDNIGHT_SECONDS, state.timeLeft + seconds);
  }

  function startGame() {
    reset();
    state.screen = SCREEN_PLAY;
    say('Pip', 'Right. Key first — Grandfather always kept it in the desk drawer.');
  }

  // The hotspot under a point, or null. The gears only exist once the clock is
  // open; the pendulum only matters once the gears are oiled.
  function hotspotAt(x, y) {
    const order = [HOTSPOT_GEARS, HOTSPOT_PENDULUM, HOTSPOT_CLOCK, HOTSPOT_SHELF, HOTSPOT_CAT, HOTSPOT_DRAWER, HOTSPOT_PORTRAIT, HOTSPOT_WINDOW];
    for (const id of order) {
      if (id === HOTSPOT_GEARS && !state.clockOpen) continue;
      if (id === HOTSPOT_PENDULUM && !state.gearsOiled) continue;
      const r = HOTSPOTS[id];
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return id;
    }
    return null;
  }

  // What happens when the player clicks a hotspot. Returns the sound to play.
  function clickHotspot(id) {
    if (state.screen !== SCREEN_PLAY) return 'none';
    state.moves += 1;
    const r = HOTSPOTS[id];
    state.pip.targetX = Math.max(120, Math.min(1120, r.x + r.w / 2));
    state.pip.facing = state.pip.targetX >= state.pip.x ? 1 : -1;
    state.pip.walking = true;

    switch (id) {
      case HOTSPOT_DRAWER: {
        if (state.hasKey) {
          say('Pip', 'Empty now — just dust and a drawing of a fish. Momo’s, probably.');
          return 'click';
        }
        state.drawerOpen = true;
        state.hasKey = true;
        addItem(ITEM_KEY);
        addScore(STEP_SCORE);
        addTime(TIME_BONUS_SECONDS);
        say('Pip', 'There it is! The brass key — shaped like a tiny crescent moon!');
        return 'pickup';
      }
      case HOTSPOT_CLOCK: {
        if (state.clockOpen) {
          say('Pip', 'The clock face hangs open. The gears inside are waiting for oil.');
          return 'click';
        }
        if (hasItem(ITEM_KEY)) {
          state.clockOpen = true;
          addScore(STEP_SCORE);
          addTime(TIME_BONUS_SECONDS);
          say('Pip', 'Click! The key turns… and the clock face swings open. Oh no — the gears are stuck fast!');
          return 'unlock';
        }
        state.shake = 0.35;
        say('Pip', 'Locked tight. The keyhole glints at me. I need the brass key first.');
        return 'denied';
      }
      case HOTSPOT_SHELF: {
        if (state.hasOil) {
          say('Pip', 'The music box is still here. It plays a waltz nobody wrote down.');
          return 'tune';
        }
        state.hasOil = true;
        addItem(ITEM_OIL);
        addItem(ITEM_TUNE);
        addScore(STEP_SCORE);
        addTime(TIME_BONUS_SECONDS);
        say('Pip', 'The oil can — and the little music box beside it. Both coming with me!');
        return 'pickup';
      }
      case HOTSPOT_GEARS: {
        if (state.gearsOiled) {
          say('Pip', 'The gears gleam now, turning slow and steady. One last thing: wind the pendulum!');
          return 'click';
        }
        if (hasItem(ITEM_OIL)) {
          state.gearsOiled = true;
          addScore(STEP_SCORE);
          addTime(TIME_BONUS_SECONDS);
          say('Pip', 'A drop here, a drop there… listen! The gears purr back to life!');
          return 'oil';
        }
        state.shake = 0.35;
        say('Pip', 'Dust and rust — these gears will never turn dry. I need oil.');
        return 'denied';
      }
      case HOTSPOT_PENDULUM: {
        state.wound = true;
        addScore(STEP_SCORE);
        state.screen = SCREEN_WIN;
        say('Pip', 'Midnight, meet the Grand Clock — it’s alive again!');
        return 'win';
      }
      case HOTSPOT_CAT: {
        state.catPats += 1;
        if (state.catPats === 1) say('Momo', 'Mrrp? (Translation: the key is in the drawer. I watched him hide it.)');
        else if (state.catPats === 2) say('Momo', 'Purrrr… (Translation: oil lives on the shelf. The shiny can. Obviously.)');
        else say('Momo', 'Mrrrow! (Translation: stop poking me and wind the clock already!)');
        addScore(FLAVOR_SCORE);
        return 'meow';
      }
      case HOTSPOT_PORTRAIT: {
        if (!state.portraitTalked) {
          state.portraitTalked = true;
          addScore(FLAVOR_SCORE);
          say('Grandfather', '“A clock is a promise, Pip. Oil it, wind it, keep it.” His eyes twinkle.');
        } else {
          say('Grandfather', '“The shelf, Pip. Your old grandfather kept everything on the shelf.”');
        }
        return 'click';
      }
      case HOTSPOT_WINDOW: {
        if (!state.windowPeeked) {
          state.windowPeeked = true;
          addScore(FLAVOR_SCORE);
          say('Pip', 'The moon is high and round. Somewhere out there, midnight is sharpening its pencil.');
        } else {
          say('Pip', 'Still night. Still moon. Still no time to waste.');
        }
        return 'click';
      }
      default:
        return 'click';
    }
  }

  // One fixed step of the world. Returns 'win' | 'lose' | null for the loop.
  function step(dt) {
    state.time += dt;
    if (state.screen !== SCREEN_PLAY) return null;
    // Pip walks toward his target, a little at a time.
    const pip = state.pip;
    const dx = pip.targetX - pip.x;
    if (Math.abs(dx) > 4) {
      pip.x += Math.sign(dx) * 190 * dt;
      pip.walking = true;
    } else {
      pip.walking = false;
    }
    // Blinking, on a slow timer.
    if (state.time >= state.blinkAt) {
      state.blinking = !state.blinking;
      state.blinkAt = state.time + (state.blinking ? 0.12 : 2.2 + Math.random() * 2.4);
    }
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt);
    // The clock ticks toward midnight; the last minute ticks out loud.
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.screen = SCREEN_LOSE;
      say('Pip', 'Midnight… and the Grand Clock never woke. Grandfather would sigh.');
      return 'lose';
    }
    // Sparkles drift up from the wound clock.
    for (const s of state.sparkles) {
      s.y -= 26 * dt;
      s.life -= dt;
    }
    state.sparkles = state.sparkles.filter((s) => s.life > 0);
    return null;
  }

  function clockText() {
    const left = Math.max(0, Math.ceil(state.timeLeft));
    const mm = String(Math.floor(left / 60)).padStart(2, '0');
    const ss = String(left % 60).padStart(2, '0');
    return `${mm}:${ss} to midnight`;
  }

  function itemInfo(id) {
    return ITEM_INFO[id] || { name: id, blurb: '' };
  }

  function nextHint() {
    if (!state.hasKey) return 'Find the brass key — try the desk drawer.';
    if (!state.clockOpen) return 'Unlock the Grand Clock with the brass key.';
    if (!state.hasOil) return 'The gears are stuck — find oil on the shelf.';
    if (!state.gearsOiled) return 'Oil the gears inside the open clock.';
    return 'Wind the pendulum — wake the Grand Clock!';
  }

  return {
    state,
    reset,
    startGame,
    hotspotAt,
    clickHotspot,
    step,
    clockText,
    itemInfo,
    nextHint,
    say,
  };
}
