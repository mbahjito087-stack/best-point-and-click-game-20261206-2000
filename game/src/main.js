// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps, and the renderer paints what is there. The game moves between
// five screens: title, play, paused, win and lose.
//
// ?shot=start|play|dialogue|win (with &seed=N) stages that scene instead of
// running the loop, paints it twice and sets window.__shotReady for a screenshot.
// ?autostart=1 skips the title screen, for playtesting the full puzzle.
import { HOTSPOTS, VIEW } from './config.js';
import { createAudio } from './audio.js';
import { createWorld, SCREEN_LOSE, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';
import { createRenderer } from './render.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_PAUSE, createInput, inventorySlotAt } from './input.js';
import { stageShot } from './shots.js';

const STEP = 1 / 60;
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const autostart = params.get('autostart') === '1';
// Debug only, for playtesting the lose path quickly: ?timeleft=3 starts the
// clock at 3 seconds. Normal play never sets it.
const timeLeftParam = Number.parseInt(params.get('timeleft') ?? '', 10);
const timeLeftOverride = Number.isInteger(timeLeftParam) && timeLeftParam > 0 ? timeLeftParam : null;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const audio = createAudio();
const renderer = createRenderer(canvas);

// A debug handle the playtest reads: screen, score, inventory, flags, dialogue.
function expose() {
  const s = world.state;
  window.__game = {
    screen: s.screen,
    score: s.score,
    moves: s.moves,
    inventory: [...s.inventory],
    selected: s.selected,
    speaker: s.speaker,
    line: s.line,
    hasKey: s.hasKey,
    clockOpen: s.clockOpen,
    hasOil: s.hasOil,
    gearsOiled: s.gearsOiled,
    wound: s.wound,
    timeLeft: Math.round(s.timeLeft),
    hovered: s.hovered,
    hint: world.nextHint(),
  };
}

function announce(message) {
  status.textContent = message;
}

function playSound(name) {
  switch (name) {
    case 'click': audio.click(); break;
    case 'pickup': audio.pickup(); break;
    case 'unlock': audio.unlockClock(); break;
    case 'oil': audio.oil(); break;
    case 'gears': audio.gears(); break;
    case 'meow': audio.meow(); break;
    case 'tune': audio.tune(); break;
    case 'denied': audio.denied(); break;
    case 'win': audio.win(); break;
    case 'lose': audio.lose(); break;
    default: break;
  }
}

// A click on the canvas: the title/end buttons, an inventory slot, a hotspot,
// or empty floor (Pip strolls over and the dialogue nudges the player).
function handlePointer(x, y, kind) {
  const s = world.state;
  if (kind !== 'down') return;
  audio.unlock();
  if (s.screen === SCREEN_TITLE) {
    if (x >= VIEW.width / 2 - 150 && x <= VIEW.width / 2 + 150 && y >= 410 && y <= 470) {
      world.startGame();
      announce('Playing. Find the brass key before midnight.');
      playSound('pickup');
    }
    return;
  }
  if (s.screen === SCREEN_WIN || s.screen === SCREEN_LOSE) {
    if (x >= VIEW.width / 2 - 140 && x <= VIEW.width / 2 + 140 && y >= 402 && y <= 458) {
      world.startGame();
      announce('Playing. Find the brass key before midnight.');
    }
    return;
  }
  if (s.screen === SCREEN_PAUSED) {
    s.screen = SCREEN_PLAY;
    announce('Playing.');
    return;
  }
  if (s.screen !== SCREEN_PLAY) return;

  const slot = inventorySlotAt(x, y, s.inventory.length);
  if (slot >= 0) {
    const id = s.inventory[slot];
    s.selected = s.selected === id ? null : id;
    announce(s.selected ? `Holding ${world.itemInfo(id).name}. ${world.itemInfo(id).blurb}` : 'Put it away.');
    playSound('click');
    return;
  }
  const hotspot = world.hotspotAt(x, y);
  if (hotspot) {
    const sound = world.clickHotspot(hotspot);
    playSound(sound);
    if (sound === 'win') {
      for (let i = 0; i < 30; i += 1) {
        s.sparkles.push({ x: 980 + Math.random() * 260, y: 100 + Math.random() * 400, size: 4 + Math.random() * 7, life: 1.4 });
      }
    }
    announce(`${s.speaker}: ${s.line}`);
    return;
  }
  // Empty floor: Pip walks there and the game hints at the next step.
  s.pip.targetX = Math.max(120, Math.min(1120, x));
  s.pip.facing = s.pip.targetX >= s.pip.x ? 1 : -1;
  s.pip.walking = true;
  world.say('Pip', world.nextHint());
  playSound('click');
}

function runShot(name) {
  const screen = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, world);
    expose();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
  void screen;
}

function runGame() {
  const input = createInput(canvas, handlePointer);
  let accumulator = 0;
  let last = performance.now();
  let tickFlip = false;
  let tickAt = 0;

  if (autostart) {
    world.startGame();
    if (timeLeftOverride !== null) world.state.timeLeft = timeLeftOverride;
  }

  function endGame(won) {
    world.state.screen = won ? SCREEN_WIN : SCREEN_LOSE;
    playSound(won ? 'win' : 'lose');
    announce(won ? `You win! Score ${world.state.score}.` : `Midnight came. Score ${world.state.score}.`);
  }

  function handleActions() {
    const actions = input.takeActions();
    const screen = world.state.screen;
    if (actions & ACTION_MUTE) {
      const muted = audio.toggleMute();
      world.state.muted = muted;
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_WIN || screen === SCREEN_LOSE)) {
      world.startGame();
      announce('Playing. Find the brass key before midnight.');
      playSound('pickup');
    } else if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      world.state.screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) {
      world.state.screen = SCREEN_PLAY;
      announce('Playing.');
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    const screen = world.state.screen;
    // Hover: the hotspot under the pointer glows, and the cursor turns into a hand.
    const hover = input.takeHover();
    if (hover.moved && screen === SCREEN_PLAY) {
      const hotspot = world.hotspotAt(hover.x, hover.y);
      if (hotspot !== world.state.hovered && hotspot) playSound('hover');
      world.state.hovered = hotspot;
      const slot = inventorySlotAt(hover.x, hover.y, world.state.inventory.length);
      canvas.style.cursor = hotspot || slot >= 0 ? 'pointer' : 'default';
    }
    // The clock ticks: a soft tick-tock in the last minute.
    if (screen === SCREEN_PLAY && world.state.timeLeft < 60 && world.state.time >= tickAt) {
      tickFlip = !tickFlip;
      if (tickFlip) audio.tick();
      else audio.tock();
      tickAt = world.state.time + 1;
    }
    while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
      if (screen === SCREEN_TITLE) {
        world.state.time += STEP;
      } else {
        const result = world.step(STEP);
        if (result === 'lose') endGame(false);
        else if (world.state.screen === SCREEN_WIN) endGame(true);
      }
      accumulator -= STEP;
    }
    if (screen !== SCREEN_TITLE && screen !== SCREEN_PLAY) accumulator = 0;
    renderer.draw(world.state, world);
    expose();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && world.state.screen === SCREEN_PLAY) {
      world.state.screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Pip & the Midnight Clock. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
