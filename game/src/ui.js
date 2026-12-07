// ui.js — everything drawn over the painted scenes: title bar, objective,
// inventory strip with hand-drawn item icons, dialogue box with portraits,
// journal overlay, title and ending screens, and the smart cursor.

import { ITEMS, TITLE, SUBTITLE, SCENE_NAMES, OBJECTIVES } from './story.js';
import { drawPortrait, drawWren, drawNpc } from './actors.js';
import { paintScene, paintTramSide, paintSky, paintRain, paintGlow, VIEW_W, VIEW_H, SCENE_TOP, SCENE_BOTTOM } from './paint.js';

export const INVENTORY_Y = SCENE_BOTTOM;
export const SLOT = 72;
const SLOT_GAP = 6;
const INV_START_X = 286;
const SLOT_LABELS = {
  whistle: 'Whistle', notebook: 'Notebook', rag: 'Dry rag', bun: 'Spiced bun',
  token: 'Ferry token', fuse: 'Fuse coil', wrench: 'Wrench', key: 'Copper key',
  oil: 'Oil can', lantern: 'Lantern', stub: 'Charter stub', crank: 'Tram crank',
  gloves: 'Gloves', pin: 'Points pin', flag: 'Green flag',
};

export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = word; }
    else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function panel(ctx, x, y, w, h, fill = 'rgba(8,26,36,0.92)') {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(232,182,76,0.75)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.stroke();
}

// A small painted icon for each inventory item.
export function drawItemIcon(ctx, id, cx, cy, s = 1) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.lineCap = 'round';
  const item = ITEMS[id];
  switch (id) {
    case 'whistle':
      ctx.fillStyle = item.color;
      ctx.beginPath(); ctx.ellipse(-4, 4, 15, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(6, -8, 17, 8); ctx.fillRect(-8, -12, 7, 9);
      ctx.fillStyle = '#8a6420'; ctx.beginPath(); ctx.arc(-4, 4, 5, 0, Math.PI * 2); ctx.fill();
      break;
    case 'notebook':
      ctx.fillStyle = item.color; ctx.fillRect(-13, -17, 26, 34);
      ctx.fillStyle = '#f0e2c0'; ctx.fillRect(-9, -13, 18, 26);
      ctx.strokeStyle = '#7a7466'; ctx.lineWidth = 1.6;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-6, -7 + i * 6); ctx.lineTo(6, -7 + i * 6); ctx.stroke(); }
      ctx.fillStyle = '#c7432d'; ctx.fillRect(8, -17, 5, 34);
      break;
    case 'rag':
      ctx.fillStyle = item.color;
      ctx.beginPath(); ctx.moveTo(-16, -12); ctx.lineTo(14, -16); ctx.lineTo(17, 12); ctx.lineTo(-12, 16); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#c7432d'; ctx.fillRect(-14, 4, 30, 5);
      break;
    case 'bun':
      ctx.fillStyle = item.color;
      ctx.beginPath(); ctx.ellipse(0, 3, 19, 14, 0, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillRect(-19, 3, 38, 6);
      ctx.strokeStyle = '#f6d186'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 2, 11, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      ctx.strokeStyle = 'rgba(250,250,240,0.8)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-6, -14); ctx.quadraticCurveTo(-10, -22, -5, -27); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(7, -14); ctx.quadraticCurveTo(3, -22, 8, -27); ctx.stroke();
      break;
    case 'token':
      ctx.fillStyle = item.color;
      ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8a6420'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, 0, 12.5, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-8, 2); ctx.quadraticCurveTo(-2, -6, 3, 0);
      ctx.quadraticCurveTo(7, -5, 10, -1); ctx.stroke(); // stamped gull
      break;
    case 'fuse':
      ctx.strokeStyle = item.color; ctx.lineWidth = 4.5;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(0, 0, 5 + i * 4.4, 0, Math.PI * 2); ctx.stroke(); }
      ctx.fillStyle = '#e8e2d2'; ctx.fillRect(-24, -6, 8, 12); ctx.fillRect(16, -6, 8, 12);
      break;
    case 'wrench':
      ctx.strokeStyle = item.color; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(-8, -10); ctx.lineTo(13, 15); ctx.stroke();
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(-12, -14, 9, 0.7, Math.PI * 1.95); ctx.stroke();
      break;
    case 'key':
      ctx.strokeStyle = item.color; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(-11, -8, 9, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-5, -2); ctx.lineTo(15, 15); ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(9, 9); ctx.lineTo(16, 5); ctx.moveTo(14, 14); ctx.lineTo(20, 10); ctx.stroke();
      break;
    case 'oil':
      ctx.fillStyle = item.color; ctx.fillRect(-12, -8, 24, 26);
      ctx.beginPath(); ctx.moveTo(12, -4); ctx.lineTo(24, -18); ctx.lineTo(27, -13); ctx.lineTo(12, 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f3e3bc'; ctx.font = 'bold 10px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('OIL', 0, 8); ctx.textAlign = 'left';
      break;
    case 'lantern':
      paintGlow(ctx, 0, 0, 34, '255,205,120', 0.55);
      ctx.fillStyle = item.color;
      ctx.beginPath(); ctx.ellipse(0, 2, 13, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(120,70,30,0.7)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 2, 7, 16, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#5c3a1e'; ctx.fillRect(-7, -19, 14, 6); ctx.fillRect(-7, 16, 14, 5);
      break;
    case 'stub':
      ctx.save(); ctx.rotate(-0.14);
      ctx.fillStyle = item.color; ctx.fillRect(-20, -11, 40, 22);
      ctx.strokeStyle = '#a83a2c'; ctx.lineWidth = 2; ctx.strokeRect(-20, -11, 40, 22);
      ctx.fillStyle = '#33241a'; ctx.font = 'bold 8.5px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('CHARTER', 0, -1); ctx.fillText('No 9·DAWN', 0, 9);
      ctx.restore(); ctx.textAlign = 'left';
      break;
    case 'crank':
      ctx.strokeStyle = item.color; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(-18, -12); ctx.lineTo(6, -12); ctx.lineTo(6, 8); ctx.stroke();
      ctx.fillStyle = '#7a4a2b'; ctx.fillRect(-2, 6, 16, 11);
      ctx.fillStyle = '#39434c'; ctx.beginPath(); ctx.arc(-18, -12, 7, 0, Math.PI * 2); ctx.fill();
      break;
    case 'gloves':
      ctx.fillStyle = item.color;
      for (const dx of [-11, 11]) {
        ctx.beginPath(); ctx.ellipse(dx, -4, 10, 15, dx * 0.014, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(dx + (dx < 0 ? 9 : -9), 2, 5, 8, dx * 0.03, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(dx - 9, 8, 18, 10);
      }
      ctx.fillStyle = '#b9822e'; ctx.fillRect(-21, 15, 42, 5);
      break;
    case 'pin':
      ctx.strokeStyle = item.color; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(-16, 12); ctx.lineTo(14, -12); ctx.stroke();
      ctx.fillStyle = '#c8ccd2';
      ctx.beginPath(); ctx.arc(-17, 13, 8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#6b7a82'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(-17, 13, 4, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#e8b64c'; ctx.fillRect(8, -18, 12, 7);
      break;
    case 'flag':
      ctx.strokeStyle = '#6b4a2c'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-14, 18); ctx.lineTo(-10, -18); ctx.stroke();
      ctx.fillStyle = item.color;
      ctx.beginPath(); ctx.moveTo(-10, -18);
      ctx.quadraticCurveTo(6, -23, 20, -13);
      ctx.quadraticCurveTo(6, -5, -10, -3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.moveTo(-10, -18);
      ctx.quadraticCurveTo(6, -23, 20, -13); ctx.lineTo(8, -12);
      ctx.quadraticCurveTo(-2, -14, -10, -12); ctx.closePath(); ctx.fill();
      break;
  }
  ctx.restore();
}

export function currentObjective(flags) {
  for (const o of OBJECTIVES) if (!flags[o.flag]) return o;
  return null;
}

export function drawTopBar(ctx, game) {
  ctx.fillStyle = '#071a26'; ctx.fillRect(0, 0, VIEW_W, SCENE_TOP);
  ctx.fillStyle = 'rgba(232,182,76,0.9)'; ctx.fillRect(0, SCENE_TOP - 2, VIEW_W, 2);
  ctx.fillStyle = '#f3e3bc';
  ctx.font = 'bold 24px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('⚜ ' + TITLE, 22, 36);
  ctx.font = 'italic 16px Georgia, serif'; ctx.fillStyle = 'rgba(243,227,188,0.75)';
  ctx.fillText(SUBTITLE, 196, 36);
  ctx.font = 'bold 17px Georgia, serif'; ctx.fillStyle = '#ffd98a'; ctx.textAlign = 'center';
  ctx.fillText(SCENE_NAMES[game.scene], 640, 35);
  ctx.textAlign = 'right';
  ctx.font = '15px Georgia, serif'; ctx.fillStyle = 'rgba(243,227,188,0.85)';
  const obj = currentObjective(game.flags);
  ctx.fillText('📓 Journal [J]    ' + (game.audio.muted ? '🔇 [M]' : '🔊 [M]') + '    Hotspots [H]', 1256, 24);
  ctx.font = 'italic 14.5px Georgia, serif'; ctx.fillStyle = '#9fd8d2';
  if (obj && !game.ending) ctx.fillText('Objective: ' + obj.text, 1256, 45);
  ctx.textAlign = 'left';
}

export function drawInventory(ctx, game) {
  ctx.fillStyle = '#071a26'; ctx.fillRect(0, INVENTORY_Y, VIEW_W, VIEW_H - INVENTORY_Y);
  ctx.fillStyle = 'rgba(232,182,76,0.9)'; ctx.fillRect(0, INVENTORY_Y, VIEW_W, 2);
  ctx.fillStyle = '#f3e3bc'; ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('INVENTORY', 22, INVENTORY_Y + 28);
  ctx.font = 'italic 13.5px Georgia, serif'; ctx.fillStyle = 'rgba(243,227,188,0.7)';
  ctx.fillText('click item, then a person or thing', 22, INVENTORY_Y + 50);
  ctx.fillText('right-click examines', 22, INVENTORY_Y + 70);
  if (game.selected) {
    ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText('Using: ' + ITEMS[game.selected].name, 22, INVENTORY_Y + 102);
  }
  const startX = INV_START_X;
  for (let i = 0; i < 12; i++) {
    const x = startX + i * (SLOT + SLOT_GAP), y = INVENTORY_Y + 16;
    const id = game.inventory[i];
    ctx.fillStyle = id ? 'rgba(28,66,80,0.95)' : 'rgba(16,40,52,0.7)';
    ctx.beginPath(); ctx.roundRect(x, y, SLOT, SLOT + 14, 10); ctx.fill();
    ctx.strokeStyle = game.selected === id && id ? '#ffd98a' : 'rgba(232,182,76,0.45)';
    ctx.lineWidth = game.selected === id && id ? 3.4 : 1.6;
    ctx.beginPath(); ctx.roundRect(x, y, SLOT, SLOT + 14, 10); ctx.stroke();
    if (id) {
      drawItemIcon(ctx, id, x + SLOT / 2, y + 34, 0.92);
      ctx.fillStyle = '#f3e3bc'; ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(SLOT_LABELS[id] || ITEMS[id].name, x + SLOT / 2, y + SLOT + 4);
      ctx.textAlign = 'left';
    }
  }
}

export function inventorySlotAt(x, y) {
  if (y < INVENTORY_Y + 16 || y > INVENTORY_Y + 16 + SLOT + 14) return -1;
  const i = Math.floor((x - INV_START_X) / (SLOT + SLOT_GAP));
  if (i < 0 || i > 11) return -1;
  const slotX = INV_START_X + i * (SLOT + SLOT_GAP);
  return x <= slotX + SLOT ? i : -1;
}

const SPEAKER_NAMES = {
  wren: 'WREN · apprentice conductor', mama: 'MAMA ILO · noodle stall',
  pip: 'PIP · repair cart', sef: 'OLD SEF · ferryman', vale: 'INSPECTOR VALE',
  yara: 'YARA · harbour signal-keeper',
};

export function dialogueBox(d) {
  const boxH = d.choices && d.choices.length ? 126 + d.choices.length * 34 : 122;
  return { boxY: 584 - boxH, boxH };
}

export function drawDialogue(ctx, game) {
  const d = game.dialogue;
  if (!d) return;
  const { boxY, boxH } = dialogueBox(d);
  panel(ctx, 36, boxY, VIEW_W - 72, boxH, 'rgba(7,24,34,0.94)');
  const line = d.lines[d.index];
  if (line) {
    const [who, text] = line;
    drawPortrait(ctx, who, 118, boxY + boxH / 2, 52);
    ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(SPEAKER_NAMES[who] || who.toUpperCase(), 196, boxY + 32);
    ctx.fillStyle = '#f6ecd4'; ctx.font = '19.5px Georgia, serif';
    const shown = text.slice(0, Math.floor(d.chars));
    wrapText(ctx, shown, 990).slice(0, 3).forEach((l, i) => ctx.fillText(l, 196, boxY + 60 + i * 25));
    if (d.chars < text.length) {
      ctx.fillStyle = 'rgba(243,227,188,0.6)'; ctx.font = 'italic 14px Georgia, serif';
      ctx.fillText('click / space to continue…', 196, boxY + boxH - 14);
    }
  }
  if (d.choices && d.index >= d.lines.length - 1 && d.chars >= (line ? line[1].length : 0)) {
    d.choices.forEach((choice, i) => {
      const y = boxY + boxH - 8 - (d.choices.length - i) * 34;
      const hovered = game.mouse.y >= y - 24 && game.mouse.y <= y + 8 && game.mouse.x > 196;
      ctx.fillStyle = hovered ? 'rgba(232,182,76,0.28)' : 'rgba(28,66,80,0.85)';
      ctx.beginPath(); ctx.roundRect(196, y - 25, 990, 31, 8); ctx.fill();
      ctx.strokeStyle = 'rgba(232,182,76,0.6)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(196, y - 25, 990, 31, 8); ctx.stroke();
      ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 17.5px Georgia, serif';
      ctx.fillText(`${i + 1}.  ${choice.text}`, 214, y - 3);
    });
  }
}

export function drawJournal(ctx, game) {
  if (!game.journalOpen) return;
  ctx.fillStyle = 'rgba(3,12,18,0.72)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 290, 92, 700, 536, 'rgba(246,236,212,0.98)');
  ctx.fillStyle = '#33241a'; ctx.font = 'bold 30px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText("Wren's Journal", 640, 148);
  ctx.font = 'italic 16px Georgia, serif'; ctx.fillStyle = '#6e5238';
  ctx.fillText('the night the flood came, and tram No.9 would not start', 640, 176);
  ctx.textAlign = 'left';
  let y = 214;
  for (const o of OBJECTIVES) {
    const done = !!game.flags[o.flag];
    ctx.font = '18px Georgia, serif';
    ctx.fillStyle = done ? '#3d7a4e' : '#33241a';
    ctx.fillText(done ? '☑' : '☐', 336, y);
    ctx.fillStyle = done ? 'rgba(51,36,26,0.55)' : '#33241a';
    wrapText(ctx, o.text, 580).forEach((l, i) => ctx.fillText(l, 368, y + i * 22));
    y += 22 * Math.max(1, wrapText(ctx, o.text, 580).length) + 9;
  }
  ctx.fillStyle = '#6e5238'; ctx.font = 'italic 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('click or press J / Esc to close', 640, 606);
  ctx.textAlign = 'left';
}

export function drawHotspotHints(ctx, game) {
  const spots = game.hotspots();
  for (const h of spots) {
    const hovered = game.hover === h;
    if (!hovered && !game.showLabels) continue;
    const [x, y, w, hh] = h.rect;
    ctx.save();
    ctx.strokeStyle = hovered ? 'rgba(255,217,138,0.95)' : 'rgba(255,217,138,0.4)';
    ctx.lineWidth = hovered ? 3 : 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.roundRect(x, y, w, hh, 10); ctx.stroke();
    ctx.setLineDash([]);
    const label = `${h.verb} ${h.label}`;
    ctx.font = 'bold 16px Georgia, serif';
    const tw = ctx.measureText(label).width + 22;
    const lx = Math.min(Math.max(x + w / 2 - tw / 2, 8), VIEW_W - tw - 8);
    const ly = Math.max(y - 38, SCENE_TOP + 6);
    ctx.fillStyle = 'rgba(7,24,34,0.92)';
    ctx.beginPath(); ctx.roundRect(lx, ly, tw, 30, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(232,182,76,0.8)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(lx, ly, tw, 30, 8); ctx.stroke();
    ctx.fillStyle = '#ffe9b0'; ctx.textAlign = 'center';
    ctx.fillText(label, lx + tw / 2, ly + 20);
    ctx.textAlign = 'left';
    ctx.restore();
  }
}

export function drawToast(ctx, game) {
  if (!game.toast || game.time > game.toast.until) return;
  ctx.font = 'italic 19px Georgia, serif';
  const lines = wrapText(ctx, game.toast.text, 860);
  const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + 44;
  const h = lines.length * 26 + 26;
  const x = (VIEW_W - w) / 2, y = 372 - h;
  panel(ctx, x, y, w, h, 'rgba(7,24,34,0.93)');
  ctx.fillStyle = '#f6ecd4'; ctx.textAlign = 'center';
  lines.forEach((l, i) => ctx.fillText(l, VIEW_W / 2, y + 36 + i * 26));
  ctx.textAlign = 'left';
}

export function drawCursor(ctx, game) {
  const { x, y } = game.mouse;
  if (x < 0) return;
  ctx.save();
  ctx.translate(x, y);
  paintGlow(ctx, 0, 0, 26, '255,217,138', 0.35);
  ctx.fillStyle = '#ffd98a';
  ctx.strokeStyle = '#33241a'; ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(0, 21); ctx.lineTo(6, 16); ctx.lineTo(10, 25);
  ctx.lineTo(14, 23); ctx.lineTo(10, 14); ctx.lineTo(17, 14); ctx.closePath();
  ctx.fill(); ctx.stroke();
  if (game.selected) drawItemIcon(ctx, game.selected, 26, 30, 0.62);
  ctx.restore();
}

export function drawTitle(ctx, game, t) {
  paintScene(ctx, 'market', t, game.flags);
  ctx.fillStyle = 'rgba(4,16,24,0.55)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawWren(ctx, 300, 548, 1.55, 1, 0.25, true, t);
  drawNpc(ctx, 'mama', 1020, 540, 1.3, -1, t);
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(4,16,24,0.75)';
  ctx.beginPath(); ctx.roundRect(290, 128, 700, 300, 18); ctx.fill();
  ctx.strokeStyle = 'rgba(232,182,76,0.85)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.roundRect(290, 128, 700, 300, 18); ctx.stroke();
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText(TITLE, 640, 216);
  ctx.fillStyle = '#f3e3bc'; ctx.font = 'italic 27px Georgia, serif';
  ctx.fillText(SUBTITLE, 640, 258);
  ctx.font = '18.5px Georgia, serif'; ctx.fillStyle = '#cfe4e2';
  const intro = [
    'The flood is rising, the harbour folk are stranded, and tram No.9',
    'will not start. You are Wren, apprentice conductor. One night,',
    'eight places, five neighbours, and a dawn bell to ring.',
  ];
  intro.forEach((l, i) => ctx.fillText(l, 640, 300 + i * 27));
  const pulse = 0.75 + Math.sin(t * 3.2) * 0.25;
  ctx.fillStyle = `rgba(255,217,138,${pulse})`; ctx.font = 'bold 23px Georgia, serif';
  ctx.fillText('▶  Click or press Enter to begin', 640, 402);
  ctx.font = '15.5px Georgia, serif'; ctx.fillStyle = 'rgba(243,227,188,0.8)';
  ctx.fillText('Mouse: walk & use · Right-click: examine · WASD/arrows: walk · E: interact · H: hotspots · J: journal · M: mute', 640, 478);
  ctx.textAlign = 'left';
}

export function drawEnding(ctx, game, t) {
  const dawn = game.ending === 'dawn';
  paintSky(ctx, dawn ? '#274b5e' : '#0a2233', dawn ? '#7a6a52' : '#123a4a', dawn ? '#c98a52' : '#1a4a52', dawn ? 1 : 0.15);
  paintScene(ctx, 'depot', t, { ...game.flags, tramLit: dawn });
  if (dawn) { // sun breaking over the shed
    paintGlow(ctx, 1040, 300, 340, '255,190,110', 0.65);
    ctx.fillStyle = '#ffe9b0';
    ctx.beginPath(); ctx.arc(1040, 300, 34, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(4,16,24,0.45)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (dawn) paintTramSide(ctx, 310, 330, 660, t, true);
  drawWren(ctx, dawn ? 240 : 1060, 556, 1.35, dawn ? 1 : -1, 0.2, true, t);
  if (!dawn) drawNpc(ctx, 'sef', 880, 540, 1.25, 1, t);
  ctx.textAlign = 'center';
  panel(ctx, 240, 66, 800, 322, 'rgba(7,24,34,0.94)');
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText(dawn ? '☀ Ending: The Dawn Bell' : '🌙 Ending: The Ferryman\u2019s Price', 640, 128);
  ctx.fillStyle = '#f6ecd4'; ctx.font = '20px Georgia, serif';
  const lines = dawn ? [
    'The DAWN lever falls. Bells answer bells across Brinewick,',
    'and No.9 rolls out through the flood with her lantern high,',
    'carrying harbour folk, market folk, and one inspector\u2019s mother',
    'home through the shining water. Mama Ilo waves a ladle,',
    'Yara waves the green flag, Pip salutes with a bun. Sef races you —',
    'and loses, laughing, by a nose.',
    '',
    'You are not the apprentice anymore. You are the conductor.',
  ] : [
    'You hand Inspector Vale the fuse, and the night route dies',
    'quietly, by the book. Sef rows you across the black canal',
    'under a sky full of rain, toward a harbour full of waiting faces',
    'and a city that will manage — somehow, slower, colder.',
    '',
    'Some nights, keeping the rules is its own kind of courage.',
    'But the bell you did not ring follows you home.',
  ];
  lines.forEach((l, i) => ctx.fillText(l, 640, 172 + i * 25));
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText(`Puzzles solved: ${game.solvedCount()} / 10 · Click or press R to play again`, 640, 372);
  ctx.textAlign = 'left';
  paintRain(ctx, t, dawn ? 0.25 : 0.8);
}
