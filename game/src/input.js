// Input: mouse and keyboard, translated from page pixels into stage
// coordinates. The canvas scales to the window, so every pointer position is
// divided by the same scale the renderer uses.
import { DIALOGUE_BOX, INVENTORY_BAR, VIEW } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;

export function createInput(canvas, onPointer) {
  let actions = 0;
  let hover = { x: -1, y: -1 };
  let moved = false;

  function toStage(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = VIEW.width / rect.width;
    const scaleY = VIEW.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    hover = toStage(event);
    moved = true;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toStage(event);
    hover = p;
    onPointer(p.x, p.y, 'down');
  });
  canvas.addEventListener('pointerup', (event) => {
    const p = toStage(event);
    onPointer(p.x, p.y, 'up');
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === ' ' || key === 'enter') actions |= ACTION_CONFIRM;
    else if (key === 'p' || key === 'escape') actions |= ACTION_PAUSE;
    else if (key === 'm') actions |= ACTION_MUTE;
    else if (key >= '1' && key <= '5') onPointer(Number(key), 0, 'slot');
  });

  return {
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    takeHover() {
      const h = hover;
      const wasMoved = moved;
      moved = false;
      return { x: h.x, y: h.y, moved: wasMoved };
    },
  };
}

// The inventory slot under a point, or -1. The dialogue box is never a hotspot.
export function inventorySlotAt(x, y, count) {
  if (y < INVENTORY_BAR.y + 6 || y > INVENTORY_BAR.y + 42) return -1;
  for (let i = 0; i < count; i += 1) {
    const sx = INVENTORY_BAR.x + 120 + i * 52;
    if (x >= sx && x <= sx + 44) return i;
  }
  return -1;
}

export function inDialogueBox(x, y) {
  return x >= DIALOGUE_BOX.x && x <= DIALOGUE_BOX.x + DIALOGUE_BOX.w && y >= DIALOGUE_BOX.y && y <= DIALOGUE_BOX.y + DIALOGUE_BOX.h;
}
