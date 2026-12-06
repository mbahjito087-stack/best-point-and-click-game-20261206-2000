// The staged scenes behind ?shot=play|start|win|dialogue. Each one sets the real
// world to a fixed, deterministic state — the same state a player reaches by
// playing — and paints it, so a screenshot is a real render of the game's code,
// never a mock-up. ?shot=...&seed=N is accepted for symmetry with the kit's
// starter; the world here is deterministic, so the seed changes nothing.
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';
import { ITEM_KEY, ITEM_OIL, ITEM_TUNE, PIP_HOME } from './config.js';

export function stageShot(name, world) {
  const state = world.state;
  world.reset();
  state.time = 3.2;
  state.blinkAt = 99;

  if (name === 'start') {
    state.screen = SCREEN_TITLE;
    state.time = 1.5;
    world.say('Pip', 'The Grand Clock stops at midnight — and midnight is coming!');
    state.pip.x = PIP_HOME.x;
    return SCREEN_TITLE;
  }

  if (name === 'win') {
    // A finished game: every step solved, the clock wound, time to spare.
    state.screen = SCREEN_PLAY;
    state.hasKey = true;
    state.clockOpen = true;
    state.hasOil = true;
    state.gearsOiled = true;
    state.wound = true;
    state.drawerOpen = true;
    state.inventory = [ITEM_KEY, ITEM_OIL, ITEM_TUNE];
    state.score = 560;
    state.moves = 9;
    state.timeLeft = 143;
    state.pip.x = 1080;
    state.pip.targetX = 1080;
    state.pip.facing = 1;
    state.screen = SCREEN_WIN;
    world.say('Pip', 'Midnight, meet the Grand Clock — it’s alive again!');
    for (let i = 0; i < 26; i += 1) {
      state.sparkles.push({
        x: 1000 + Math.random() * 220,
        y: 120 + Math.random() * 380,
        size: 4 + Math.random() * 6,
        life: 0.9,
      });
    }
    return SCREEN_WIN;
  }

  if (name === 'dialogue') {
    // Mid-game with the cat: two items in the strip and a dialogue line.
    state.screen = SCREEN_PLAY;
    state.hasKey = true;
    state.drawerOpen = true;
    state.inventory = [ITEM_KEY, ITEM_OIL];
    state.hasOil = true;
    state.score = 215;
    state.moves = 4;
    state.timeLeft = 201;
    state.catPats = 1;
    state.pip.x = 640;
    state.pip.targetX = 640;
    state.pip.facing = -1;
    world.say('Momo', 'Mrrp? (Translation: the key is in the drawer. I watched him hide it.)');
    return SCREEN_PLAY;
  }

  // 'play' (and anything else): the richest mid-game frame — clock open, gears
  // oiled, two items in the strip, a dialogue line, three visible hotspots.
  state.screen = SCREEN_PLAY;
  state.hasKey = true;
  state.clockOpen = true;
  state.hasOil = true;
  state.gearsOiled = true;
  state.drawerOpen = true;
  state.inventory = [ITEM_KEY, ITEM_OIL];
  state.selected = ITEM_OIL;
  state.score = 430;
  state.moves = 7;
  state.timeLeft = 178;
  state.hovered = 'gears';
  state.pip.x = 980;
  state.pip.targetX = 980;
  state.pip.facing = 1;
  world.say('Pip', 'A drop here, a drop there… listen! The gears purr back to life!');
  return SCREEN_PLAY;
}
