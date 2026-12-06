// The painter: every pixel of the workshop is drawn here with canvas shapes,
// gradients and shadows — no image files, so the game loads from its own code.
// The scene is painted back to front: wall, window, portrait, shelf, clock,
// desk, rug, cat, Pip, then the dialogue box, inventory strip and HUD.
import {
  DIALOGUE_BOX,
  HOTSPOT_CAT,
  HOTSPOT_CLOCK,
  HOTSPOT_DRAWER,
  HOTSPOT_GEARS,
  HOTSPOT_PENDULUM,
  HOTSPOT_PORTRAIT,
  HOTSPOT_SHELF,
  HOTSPOT_WINDOW,
  HOTSPOTS,
  INVENTORY_BAR,
  INVENTORY_SLOTS,
  PIP_SIZE,
  VIEW,
} from './config.js';
import {
  SCREEN_LOSE,
  SCREEN_PAUSED,
  SCREEN_PLAY,
  SCREEN_TITLE,
  SCREEN_WIN,
} from './world.js';

const GOLD = '#e8b64c';
const WOOD = '#7a5230';
const WOOD_DARK = '#5d3c22';
const WALL = '#e9d5ae';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

function star(ctx, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r : r * 0.4;
    ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function drawWall(t) {
    const g = ctx.createLinearGradient(0, 0, 0, 560);
    g.addColorStop(0, '#f2e2bd');
    g.addColorStop(1, '#ddc08d');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW.width, 560);
    // Wainscot line and a faded floral strip.
    ctx.fillStyle = '#c9a86f';
    ctx.fillRect(0, 300, VIEW.width, 6);
    ctx.fillStyle = 'rgba(122, 82, 48, 0.16)';
    for (let x = 20; x < VIEW.width; x += 90) {
      ctx.beginPath();
      ctx.arc(x, 322, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    // Floor: warm planks with a soft sheen from the window.
    const fg = ctx.createLinearGradient(0, 560, 0, VIEW.height);
    fg.addColorStop(0, '#8a5f36');
    fg.addColorStop(1, '#6b4525');
    ctx.fillStyle = fg;
    ctx.fillRect(0, 560, VIEW.width, 160);
    ctx.strokeStyle = 'rgba(60, 35, 15, 0.55)';
    ctx.lineWidth = 2;
    for (let y = 580; y < VIEW.height; y += 34) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIEW.width, y);
      ctx.stroke();
    }
    for (let x = 130; x < VIEW.width; x += 260) {
      ctx.beginPath();
      ctx.moveTo(x, 560);
      ctx.lineTo(x - 24, VIEW.height);
      ctx.stroke();
    }
    // Moonlight pool on the floor.
    const pool = ctx.createRadialGradient(190, 620, 10, 190, 620, 190);
    pool.addColorStop(0, 'rgba(190, 210, 255, 0.20)');
    pool.addColorStop(1, 'rgba(190, 210, 255, 0)');
    ctx.fillStyle = pool;
    ctx.fillRect(0, 560, 420, 160);
    void t;
  }

  function drawWindow(state) {
    const r = HOTSPOTS[HOTSPOT_WINDOW];
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    // Frame.
    ctx.fillStyle = WOOD_DARK;
    circle(ctx, cx, cy, 100);
    ctx.fill();
    ctx.fillStyle = '#1d2b4d';
    circle(ctx, cx, cy, 88);
    ctx.fill();
    // Stars.
    ctx.fillStyle = '#ffe9a8';
    const stars = [[140, 110], [200, 90], [235, 140], [120, 165], [225, 185], [170, 200]];
    for (const [sx, sy] of stars) star(ctx, sx, sy, 4 + Math.sin(state.time * 2 + sx) * 1.2);
    // Moon with a crater or two.
    const mg = ctx.createRadialGradient(cx + 18, cy - 22, 6, cx + 18, cy - 22, 46);
    mg.addColorStop(0, 'rgba(255, 244, 200, 0.9)');
    mg.addColorStop(1, 'rgba(255, 244, 200, 0)');
    ctx.fillStyle = mg;
    circle(ctx, cx + 18, cy - 22, 46);
    ctx.fill();
    ctx.fillStyle = '#fdf3c4';
    circle(ctx, cx + 18, cy - 22, 30);
    ctx.fill();
    ctx.fillStyle = '#e8d795';
    circle(ctx, cx + 8, cy - 30, 6);
    ctx.fill();
    circle(ctx, cx + 28, cy - 12, 4);
    ctx.fill();
    // Muntin bars.
    ctx.strokeStyle = WOOD_DARK;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx - 88, cy);
    ctx.lineTo(cx + 88, cy);
    ctx.moveTo(cx, cy - 88);
    ctx.lineTo(cx, cy + 88);
    ctx.stroke();
  }

  function drawPortrait(state) {
    const r = HOTSPOTS[HOTSPOT_PORTRAIT];
    ctx.fillStyle = '#b08a3e';
    rr(ctx, r.x - 8, r.y - 8, r.w + 16, r.h + 16, 8);
    ctx.fill();
    ctx.fillStyle = '#3a2c1e';
    rr(ctx, r.x, r.y, r.w, r.h, 4);
    ctx.fill();
    // Grandfather: white beard, kind eyes, a pocket watch on his waistcoat.
    const cx = r.x + r.w / 2;
    ctx.fillStyle = '#e8cfae';
    ellipse(ctx, cx, r.y + 62, 34, 40);
    ctx.fill();
    ctx.fillStyle = '#f4f0e6';
    ellipse(ctx, cx, r.y + 118, 36, 34);
    ctx.fill();
    ctx.fillStyle = '#5d4a33';
    ctx.beginPath();
    ctx.arc(cx, r.y + 48, 34, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#2b2118';
    circle(ctx, cx - 13, r.y + 58, 4);
    ctx.fill();
    circle(ctx, cx + 13, r.y + 58, 4);
    ctx.fill();
    ctx.strokeStyle = '#2b2118';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, r.y + 74, 10, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = GOLD;
    circle(ctx, cx, r.y + 148, 9);
    ctx.fill();
    ctx.fillStyle = '#fff8dc';
    circle(ctx, cx, r.y + 148, 5);
    ctx.fill();
    void state;
  }

  function drawShelf(state) {
    const r = HOTSPOTS[HOTSPOT_SHELF];
    // Brackets and plank.
    ctx.fillStyle = WOOD_DARK;
    ctx.fillRect(r.x + 20, r.y + r.h - 6, 12, 26);
    ctx.fillRect(r.x + r.w - 32, r.y + r.h - 6, 12, 26);
    ctx.fillStyle = WOOD;
    rr(ctx, r.x, r.y + r.h - 14, r.w, 14, 5);
    ctx.fill();
    // Oil can (or its empty spot) and the music box.
    const canX = r.x + 52;
    const canY = r.y + r.h - 58;
    if (!state.hasOil) {
      ctx.fillStyle = '#c9a227';
      rr(ctx, canX, canY + 8, 44, 38, 6);
      ctx.fill();
      ctx.fillStyle = '#8a6d1d';
      ctx.fillRect(canX + 16, canY, 12, 12);
      ctx.strokeStyle = '#8a6d1d';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(canX + 44, canY + 16);
      ctx.lineTo(canX + 62, canY + 2);
      ctx.stroke();
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath();
      ctx.moveTo(canX + 62, canY + 2);
      ctx.lineTo(canX + 68, canY + 8);
      ctx.lineTo(canX + 60, canY + 10);
      ctx.closePath();
      ctx.fill();
    }
    // Music box: a little chest with a golden crank.
    const boxX = r.x + 150;
    const boxY = r.y + r.h - 56;
    ctx.fillStyle = '#7d2e3a';
    rr(ctx, boxX, boxY + 10, 62, 34, 5);
    ctx.fill();
    ctx.fillStyle = '#a8434f';
    rr(ctx, boxX, boxY, 62, 16, 7);
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(boxX + 68, boxY + 22, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(boxX + 68, boxY + 22);
    ctx.lineTo(boxX + 78, boxY + 22);
    ctx.stroke();
    // A couple of books leaning on the shelf.
    ctx.fillStyle = '#4a6b8a';
    ctx.save();
    ctx.translate(r.x + 232, r.y + r.h - 52);
    ctx.rotate(0.12);
    ctx.fillRect(-8, 0, 16, 40);
    ctx.restore();
    ctx.fillStyle = '#6b8a4a';
    ctx.fillRect(r.x + 214, r.y + r.h - 50, 14, 38);
    void state;
  }

  function drawClock(state) {
    const r = HOTSPOTS[HOTSPOT_CLOCK];
    // Case with a soft shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    rr(ctx, r.x + 10, r.y + 8, r.w, r.h, 12);
    ctx.fill();
    const g = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y);
    g.addColorStop(0, '#8a5a30');
    g.addColorStop(0.5, '#a9713d');
    g.addColorStop(1, '#7a4a26');
    ctx.fillStyle = g;
    rr(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 3;
    rr(ctx, r.x + 8, r.y + 8, r.w - 16, r.h - 16, 8);
    ctx.stroke();
    // Face.
    const cx = r.x + r.w / 2;
    const cy = r.y + 108;
    ctx.fillStyle = '#fdf6e0';
    circle(ctx, cx, cy, 74);
    ctx.fill();
    ctx.strokeStyle = '#3a2c1e';
    ctx.lineWidth = 4;
    circle(ctx, cx, cy, 74);
    ctx.stroke();
    if (state.clockOpen) {
      // Open face: brass gears turning slowly.
      ctx.fillStyle = '#2e2118';
      circle(ctx, cx, cy, 66);
      ctx.fill();
      drawGear(cx - 22, cy - 8, 26, state.time * (state.gearsOiled ? 0.6 : 0), '#c9a227');
      drawGear(cx + 24, cy + 16, 18, -state.time * (state.gearsOiled ? 0.9 : 0), '#d8b64a');
      drawGear(cx + 18, cy - 30, 12, state.time * (state.gearsOiled ? 1.2 : 0), '#a8871f');
      ctx.fillStyle = '#fdf6e0';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(state.gearsOiled ? 'purring!' : 'stuck fast…', cx, cy + 58);
    } else {
      // Closed face: numerals and hands near midnight.
      ctx.fillStyle = '#3a2c1e';
      ctx.font = 'bold 16px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 1; i <= 12; i += 1) {
        const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
        ctx.fillText(String(i), cx + Math.cos(a) * 58, cy + Math.sin(a) * 58);
      }
      const hourA = ((11.97 / 12) * Math.PI * 2) - Math.PI / 2;
      const minA = ((59 / 60) * Math.PI * 2) - Math.PI / 2;
      ctx.strokeStyle = '#3a2c1e';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(hourA) * 34, cy + Math.sin(hourA) * 34);
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(minA) * 54, cy + Math.sin(minA) * 54);
      ctx.stroke();
      ctx.fillStyle = GOLD;
      circle(ctx, cx, cy, 6);
      ctx.fill();
    }
    // Glass door over the pendulum, swinging when the gears are oiled.
    const doorY = r.y + 210;
    ctx.fillStyle = state.gearsOiled ? 'rgba(200, 230, 255, 0.18)' : 'rgba(200, 230, 255, 0.10)';
    rr(ctx, r.x + 34, doorY, r.w - 68, 220, 8);
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2;
    rr(ctx, r.x + 34, doorY, r.w - 68, 220, 8);
    ctx.stroke();
    const swing = state.gearsOiled ? Math.sin(state.time * 1.6) * 0.32 : 0;
    const px = cx;
    const py = doorY + 18;
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + Math.sin(swing) * 95, py + Math.cos(swing) * 95);
    ctx.stroke();
    const bx = px + Math.sin(swing) * 95;
    const by = py + Math.cos(swing) * 95;
    const bg = ctx.createRadialGradient(bx - 8, by - 8, 4, bx, by, 30);
    bg.addColorStop(0, '#ffe9a8');
    bg.addColorStop(1, '#c9a227');
    ctx.fillStyle = bg;
    circle(ctx, bx, by, 28);
    ctx.fill();
    ctx.strokeStyle = '#8a6d1d';
    ctx.lineWidth = 2;
    circle(ctx, bx, by, 28);
    ctx.stroke();
    // Base and feet.
    ctx.fillStyle = WOOD_DARK;
    rr(ctx, r.x - 6, r.y + r.h - 26, r.w + 12, 26, 6);
    ctx.fill();
  }

  function drawGear(x, y, r, angle, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    for (let i = 0; i < 8; i += 1) {
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-3, -r - 6, 6, 10);
    }
    circle(ctx, 0, 0, r);
    ctx.fill();
    ctx.fillStyle = '#2e2118';
    circle(ctx, 0, 0, r * 0.35);
    ctx.fill();
    ctx.restore();
  }

  function drawDesk(state) {
    const r = HOTSPOTS[HOTSPOT_DRAWER];
    // Shadow and top.
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    rr(ctx, r.x + 8, r.y + 8, r.w, r.h, 8);
    ctx.fill();
    ctx.fillStyle = WOOD;
    rr(ctx, r.x, r.y - 30, r.w, 34, 8);
    ctx.fill();
    ctx.fillStyle = WOOD_DARK;
    rr(ctx, r.x + 6, r.y, r.w - 12, r.h - 6, 4);
    ctx.fill();
    // Drawer front: slides open once the key is found, revealing a dark cavity.
    const open = state.drawerOpen ? 22 : 0;
    if (state.drawerOpen) {
      ctx.fillStyle = '#241608';
      rr(ctx, r.x + 16, r.y + 14, r.w - 32, 22, 4);
      ctx.fill();
    }
    ctx.fillStyle = '#96683c';
    rr(ctx, r.x + 16, r.y + 14 + open, r.w - 32, 56, 6);
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2;
    rr(ctx, r.x + 16, r.y + 14 + open, r.w - 32, 56, 6);
    ctx.stroke();
    ctx.fillStyle = GOLD;
    circle(ctx, r.x + r.w / 2, r.y + 42 + open, 7);
    ctx.fill();
    if (state.drawerOpen && !state.hasKey) {
      ctx.fillStyle = '#c9a227';
      ctx.save();
      ctx.translate(r.x + r.w / 2, r.y + 42);
      ctx.rotate(-0.5);
      ctx.fillRect(-4, -16, 8, 26);
      ctx.fill();
      ctx.restore();
    }
    // Papers, an inkwell and a candle on the desk top.
    ctx.fillStyle = '#f4ecd4';
    ctx.save();
    ctx.translate(r.x + 46, r.y - 52);
    ctx.rotate(-0.08);
    ctx.fillRect(0, 0, 64, 26);
    ctx.restore();
    ctx.strokeStyle = '#7a6a4a';
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(r.x + 52, r.y - 46 + i * 7);
      ctx.lineTo(r.x + 100, r.y - 48 + i * 7);
      ctx.stroke();
    }
    ctx.fillStyle = '#2b2b3a';
    ctx.fillRect(r.x + 150, r.y - 48, 22, 18);
    ctx.fill();
    // Candle with a flickering flame.
    const flick = Math.sin(state.time * 9) * 2;
    ctx.fillStyle = '#f4ecd4';
    ctx.fillRect(r.x + 208, r.y - 52, 14, 24);
    ctx.fill();
    const flame = ctx.createRadialGradient(r.x + 215, r.y - 58 + flick, 1, r.x + 215, r.y - 58 + flick, 12);
    flame.addColorStop(0, '#fff6b0');
    flame.addColorStop(0.6, '#ff9d3c');
    flame.addColorStop(1, 'rgba(255, 120, 40, 0)');
    ctx.fillStyle = flame;
    ellipse(ctx, r.x + 215, r.y - 58 + flick, 7, 12);
    ctx.fill();
  }

  function drawRug() {
    ctx.fillStyle = '#7d2e3a';
    ellipse(ctx, 670, 545, 260, 46);
    ctx.fill();
    ctx.fillStyle = '#a8434f';
    ellipse(ctx, 670, 545, 220, 36);
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 3;
    ellipse(ctx, 670, 545, 180, 28);
    ctx.stroke();
    ctx.fillStyle = GOLD;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      star(ctx, 670 + Math.cos(a) * 130, 545 + Math.sin(a) * 20, 5);
    }
  }

  function drawCat(state) {
    const r = HOTSPOTS[HOTSPOT_CAT];
    const cx = r.x + r.w / 2;
    const cy = r.y + 62;
    const breathe = Math.sin(state.time * 1.4) * 2;
    // Curled body.
    ctx.fillStyle = '#e07840';
    ellipse(ctx, cx, cy, 74, 34 + breathe * 0.4);
    ctx.fill();
    ctx.fillStyle = '#f2a56b';
    ellipse(ctx, cx - 10, cy + 6, 52, 22);
    ctx.fill();
    // Stripes.
    ctx.strokeStyle = '#b85a28';
    ctx.lineWidth = 4;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(cx + i * 22 - 6, cy - 30);
      ctx.lineTo(cx + i * 22 + 2, cy - 12);
      ctx.stroke();
    }
    // Head, resting on paws.
    ctx.fillStyle = '#e07840';
    circle(ctx, cx - 62, cy - 6, 26);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 82, cy - 24);
    ctx.lineTo(cx - 78, cy - 44);
    ctx.lineTo(cx - 66, cy - 28);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 48, cy - 28);
    ctx.lineTo(cx - 44, cy - 44);
    ctx.lineTo(cx - 40, cy - 26);
    ctx.closePath();
    ctx.fill();
    // Closed eyes, a tiny nose, whiskers.
    ctx.strokeStyle = '#7a3a1a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx - 70, cy - 8, 6, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx - 52, cy - 8, 6, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.fillStyle = '#c25a7a';
    ctx.beginPath();
    ctx.moveTo(cx - 64, cy + 2);
    ctx.lineTo(cx - 58, cy + 2);
    ctx.lineTo(cx - 61, cy + 7);
    ctx.closePath();
    ctx.fill();
    // Tail, curled around, tip twitching.
    const wag = Math.sin(state.time * 2.2) * 6;
    ctx.strokeStyle = '#e07840';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + 68, cy + 10);
    ctx.quadraticCurveTo(cx + 96, cy + 22, cx + 88 + wag, cy - 6);
    ctx.stroke();
    // A soft "Z" floats up when the cat is asleep.
    if (state.catPats === 0) {
      ctx.fillStyle = 'rgba(90, 60, 140, 0.8)';
      ctx.font = 'bold 20px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('z', cx - 40, cy - 44 - Math.sin(state.time * 1.2) * 4);
      ctx.font = 'bold 14px Georgia, serif';
      ctx.fillText('z', cx - 26, cy - 58 - Math.sin(state.time * 1.2 + 1) * 4);
    }
  }

  function drawPip(state) {
    const p = state.pip;
    const bob = p.walking ? Math.abs(Math.sin(state.time * 10)) * 5 : Math.sin(state.time * 1.6) * 2;
    const x = p.x;
    const y = p.y - bob;
    const s = PIP_SIZE;
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ellipse(ctx, x, p.y + 4, 34, 8);
    ctx.fill();
    // Legs and boots.
    ctx.fillStyle = '#4a3a2a';
    const step = p.walking ? Math.sin(state.time * 10) * 10 : 0;
    ctx.fillRect(x - 18, y - 8, 12, 12 + step * 0.3);
    ctx.fillRect(x + 6, y - 8, 12, 12 - step * 0.3);
    ctx.fillStyle = '#2b2118';
    ellipse(ctx, x - 12, y + 4, 10, 5);
    ctx.fill();
    ellipse(ctx, x + 12, y + 4, 10, 5);
    ctx.fill();
    // Apron over a shirt.
    ctx.fillStyle = '#5a7d9a';
    rr(ctx, x - 26, y - 62, 52, 58, 10);
    ctx.fill();
    ctx.fillStyle = '#e8dcc0';
    rr(ctx, x - 20, y - 58, 40, 46, 8);
    ctx.fill();
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 20, y - 34);
    ctx.lineTo(x + 20, y - 34);
    ctx.stroke();
    // Arms: one waves when the game is won, one holds the selected item.
    ctx.strokeStyle = '#5a7d9a';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 24, y - 50);
    ctx.lineTo(x - 36, y - 26);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 24, y - 50);
    ctx.lineTo(x + 36, y - 26);
    ctx.stroke();
    // Head.
    ctx.fillStyle = '#f2c9a0';
    circle(ctx, x, y - 82, 26);
    ctx.fill();
    // Hair tuft and a flat cap.
    ctx.fillStyle = '#6b4a2a';
    ctx.beginPath();
    ctx.arc(x, y - 96, 26, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#3a5a7a';
    ellipse(ctx, x, y - 100, 30, 10);
    ctx.fill();
    ctx.fillRect(x - 30, y - 104, 60, 6);
    // Eyes: big and bright, closed while blinking; they look toward the walk.
    const look = p.facing * 3;
    if (state.blinking) {
      ctx.strokeStyle = '#2b2118';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 14 + look, y - 84);
      ctx.lineTo(x - 4 + look, y - 84);
      ctx.moveTo(x + 4 + look, y - 84);
      ctx.lineTo(x + 14 + look, y - 84);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#ffffff';
      circle(ctx, x - 9 + look, y - 84, 7);
      ctx.fill();
      circle(ctx, x + 9 + look, y - 84, 7);
      ctx.fill();
      ctx.fillStyle = '#2b4a6b';
      circle(ctx, x - 8 + look, y - 84, 3.5);
      ctx.fill();
      circle(ctx, x + 10 + look, y - 84, 3.5);
      ctx.fill();
    }
    // Smile, and rosy cheeks.
    ctx.strokeStyle = '#a85a3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + look, y - 72, 8, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = 'rgba(220, 120, 90, 0.5)';
    circle(ctx, x - 18, y - 72, 5);
    ctx.fill();
    circle(ctx, x + 18, y - 72, 5);
    ctx.fill();
    void s;
  }

  function drawDialogue(state) {
    const b = DIALOGUE_BOX;
    ctx.fillStyle = 'rgba(30, 22, 14, 0.88)';
    rr(ctx, b.x, b.y, b.w, b.h, 12);
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2;
    rr(ctx, b.x, b.y, b.w, b.h, 12);
    ctx.stroke();
    // Speaker portrait dot.
    ctx.fillStyle = state.speaker === 'Momo' ? '#e07840' : state.speaker === 'Grandfather' ? '#f4f0e6' : '#5a7d9a';
    circle(ctx, b.x + 30, b.y + b.h / 2, 16);
    ctx.fill();
    ctx.fillStyle = '#2b2118';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.speaker[0], b.x + 30, b.y + b.h / 2 + 1);
    ctx.fillStyle = GOLD;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${state.speaker}:`, b.x + 56, b.y + 18);
    ctx.fillStyle = '#fdf6e0';
    ctx.font = '16px Georgia, serif';
    ctx.fillText(state.line, b.x + 56, b.y + 42);
  }

  function drawItemIcon(id, x, y, size) {
    const c = size / 2;
    if (id === 'brass-key') {
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(x + c - 6, y + c, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + c + 3, y + c);
      ctx.lineTo(x + c + 16, y + c);
      ctx.moveTo(x + c + 11, y + c);
      ctx.lineTo(x + c + 11, y + c + 6);
      ctx.moveTo(x + c + 16, y + c);
      ctx.lineTo(x + c + 16, y + c + 6);
      ctx.stroke();
    } else if (id === 'oil-can') {
      ctx.fillStyle = '#c9a227';
      rr(ctx, x + c - 12, y + c - 4, 24, 18, 4);
      ctx.fill();
      ctx.strokeStyle = '#8a6d1d';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + c + 12, y + c);
      ctx.lineTo(x + c + 20, y + c - 8);
      ctx.stroke();
      ctx.fillStyle = '#8a6d1d';
      ctx.fillRect(x + c - 3, y + c - 10, 7, 7);
    } else if (id === 'music-box') {
      ctx.fillStyle = '#7d2e3a';
      rr(ctx, x + c - 13, y + c - 4, 26, 16, 3);
      ctx.fill();
      ctx.fillStyle = '#a8434f';
      rr(ctx, x + c - 13, y + c - 10, 26, 8, 3);
      ctx.fill();
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x + c + 16, y + c + 2, 5, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawInventory(state, world) {
    const b = INVENTORY_BAR;
    ctx.fillStyle = 'rgba(30, 22, 14, 0.82)';
    rr(ctx, b.x, b.y, b.w, b.h, 10);
    ctx.fill();
    ctx.fillStyle = GOLD;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('INVENTORY', b.x + 14, b.y + b.h / 2);
    for (let i = 0; i < INVENTORY_SLOTS; i += 1) {
      const sx = b.x + 120 + i * 52;
      const sy = b.y + 6;
      ctx.fillStyle = state.selected && state.inventory[i] === state.selected ? 'rgba(232, 182, 76, 0.45)' : 'rgba(253, 246, 224, 0.12)';
      rr(ctx, sx, sy, 44, 36, 6);
      ctx.fill();
      ctx.strokeStyle = state.selected && state.inventory[i] === state.selected ? GOLD : 'rgba(232, 182, 76, 0.5)';
      ctx.lineWidth = state.selected && state.inventory[i] === state.selected ? 3 : 1;
      rr(ctx, sx, sy, 44, 36, 6);
      ctx.stroke();
      const id = state.inventory[i];
      if (id) drawItemIcon(id, sx + 2, sy - 1, 40);
    }
    // The selected item's name, and the next hint, on the right.
    ctx.fillStyle = '#fdf6e0';
    ctx.font = '14px Georgia, serif';
    ctx.textAlign = 'right';
    const selectedName = state.selected ? world.itemInfo(state.selected).name : '';
    const hint = state.screen === SCREEN_PLAY ? world.nextHint() : '';
    ctx.fillText(selectedName ? `Holding: ${selectedName}` : hint, b.x + b.w - 14, b.y + b.h / 2);
  }

  function drawHud(state, world) {
    ctx.fillStyle = 'rgba(30, 22, 14, 0.75)';
    rr(ctx, 16, 12, 300, 34, 9);
    ctx.fill();
    ctx.fillStyle = '#fdf6e0';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Score ${state.score}`, 30, 30);
    ctx.fillText(`Moves ${state.moves}`, 150, 30);
    ctx.fillText(`★ ${state.inventory.length}/3`, 250, 30);
    const urgent = state.timeLeft < 60 && state.screen === SCREEN_PLAY;
    ctx.fillStyle = urgent ? '#ff6b5e' : 'rgba(30, 22, 14, 0.75)';
    rr(ctx, VIEW.width - 316, 12, 300, 34, 9);
    ctx.fill();
    ctx.fillStyle = '#fdf6e0';
    ctx.textAlign = 'right';
    ctx.fillText(`🕐 ${world.clockText()}`, VIEW.width - 30, 30);
    void world;
  }

  function drawHover(state) {
    if (!state.hovered || state.screen !== SCREEN_PLAY) return;
    const r = HOTSPOTS[state.hovered];
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 220, 120, 0.95)';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 6]);
    ctx.lineDashOffset = -state.time * 24;
    rr(ctx, r.x - 6, r.y - 6, r.w + 12, r.h + 12, 12);
    ctx.stroke();
    ctx.restore();
    // Label above the hotspot.
    ctx.font = 'bold 14px Georgia, serif';
    const label = r.label;
    const w = ctx.measureText(label).width + 20;
    const lx = Math.max(8, Math.min(VIEW.width - w - 8, r.x + r.w / 2 - w / 2));
    const ly = Math.max(52, r.y - 30);
    ctx.fillStyle = 'rgba(30, 22, 14, 0.9)';
    rr(ctx, lx, ly, w, 24, 7);
    ctx.fill();
    ctx.fillStyle = GOLD;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, lx + w / 2, ly + 13);
  }

  function drawSparkles(state) {
    for (const s of state.sparkles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, s.life);
      ctx.fillStyle = '#ffe9a8';
      star(ctx, s.x, s.y, s.size);
      ctx.restore();
    }
  }

  function drawTitle(state, world) {
    ctx.fillStyle = 'rgba(20, 14, 30, 0.55)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#fdf6e0';
    ctx.font = 'bold 64px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 18;
    ctx.fillText('Pip & the Midnight Clock', VIEW.width / 2, 210);
    ctx.shadowBlur = 0;
    ctx.fillStyle = GOLD;
    ctx.font = 'italic 24px Georgia, serif';
    ctx.fillText('A tiny point-and-click adventure in a clockmaker’s workshop', VIEW.width / 2, 268);
    ctx.fillStyle = '#fdf6e0';
    ctx.font = '18px Georgia, serif';
    ctx.fillText('The Grand Clock stops at midnight. Find the key, oil the gears, wind the pendulum —', VIEW.width / 2, 330);
    ctx.fillText('before the last tick fades. Click hotspots, talk to Momo, and mind the time!', VIEW.width / 2, 358);
    // Pulsing start button.
    const pulse = 1 + Math.sin(state.time * 3) * 0.04;
    ctx.save();
    ctx.translate(VIEW.width / 2, 440);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = GOLD;
    rr(ctx, -150, -30, 300, 60, 14);
    ctx.fill();
    ctx.fillStyle = '#2b2118';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText('▶  Begin the night', 0, 2);
    ctx.restore();
    ctx.fillStyle = 'rgba(253, 246, 224, 0.85)';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Mouse: click hotspots & inventory  ·  Keys 1–3: pick an item  ·  P: pause  ·  M: mute', VIEW.width / 2, 520);
    ctx.fillText('A complete adventure: 5 puzzle steps, a cat with opinions, and one very sleepy clock.', VIEW.width / 2, 548);
    void world;
  }

  function drawEnd(state, world, won) {
    ctx.fillStyle = won ? 'rgba(20, 30, 50, 0.62)' : 'rgba(20, 12, 12, 0.72)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#fdf6e0';
    ctx.font = 'bold 56px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 16;
    ctx.fillText(won ? 'The Clock Lives Again!' : 'Midnight Came Too Soon…', VIEW.width / 2, 220);
    ctx.shadowBlur = 0;
    ctx.fillStyle = GOLD;
    ctx.font = 'italic 22px Georgia, serif';
    ctx.fillText(
      won ? 'Twelve chimes ring out over the rooftops. Grandfather would be proud.' : 'The Grand Clock stands silent. But every night is a new chance.',
      VIEW.width / 2, 282,
    );
    ctx.fillStyle = '#fdf6e0';
    ctx.font = '20px Georgia, serif';
    const left = Math.max(0, Math.ceil(state.timeLeft));
    ctx.fillText(
      won
        ? `Score ${state.score}  ·  ${state.moves} moves  ·  ${left}s to spare  ·  Momo approves (probably)`
        : `Score ${state.score}  ·  ${state.moves} moves  ·  Hint: ${world.nextHint()}`,
      VIEW.width / 2, 340,
    );
    const pulse = 1 + Math.sin(state.time * 3) * 0.04;
    ctx.save();
    ctx.translate(VIEW.width / 2, 430);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = GOLD;
    rr(ctx, -140, -28, 280, 56, 14);
    ctx.fill();
    ctx.fillStyle = '#2b2118';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText(won ? '↻  Play again' : '↻  Try again', 0, 1);
    ctx.restore();
    ctx.fillStyle = 'rgba(253, 246, 224, 0.8)';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Click the button, or press Space, to play again.', VIEW.width / 2, 510);
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(20, 14, 30, 0.6)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#fdf6e0';
    ctx.font = 'bold 48px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Paused', VIEW.width / 2, 330);
    ctx.font = '18px Georgia, serif';
    ctx.fillText('Press P or click to keep playing.', VIEW.width / 2, 384);
  }

  function draw(state, world) {
    ctx.save();
    // A shake on a denied action rattles the whole scene a little.
    if (state.shake > 0) {
      ctx.translate((Math.random() - 0.5) * state.shake * 22, (Math.random() - 0.5) * state.shake * 14);
    }
    drawWall(state.time);
    drawWindow(state);
    drawPortrait(state);
    drawShelf(state);
    drawClock(state);
    drawDesk(state);
    drawRug();
    drawCat(state);
    drawPip(state);
    drawSparkles(state);
    drawHover(state);
    drawDialogue(state);
    drawInventory(state, world);
    drawHud(state, world);
    if (state.screen === SCREEN_TITLE) drawTitle(state, world);
    else if (state.screen === SCREEN_WIN) drawEnd(state, world, true);
    else if (state.screen === SCREEN_LOSE) drawEnd(state, world, false);
    else if (state.screen === SCREEN_PAUSED) drawPaused();
    ctx.restore();
  }

  return { draw, drawItemIcon };
}
