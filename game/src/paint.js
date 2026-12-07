// paint.js — the painted backgrounds of Brinewick. Nine layered scenes
// drawn fresh each frame: gradient skies, silhouetted rooftops, lit
// windows, lantern strings, flooded streets with reflections, and rain.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const SCENE_TOP = 54;     // below the title bar
export const SCENE_BOTTOM = 592; // above the inventory strip

// Small deterministic generator so windows and stars never flicker.
function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function sky(ctx, top, mid, low, dawn = 0) {
  const g = ctx.createLinearGradient(0, SCENE_TOP, 0, SCENE_BOTTOM);
  g.addColorStop(0, top); g.addColorStop(0.55, mid); g.addColorStop(1, low);
  ctx.fillStyle = g; ctx.fillRect(0, SCENE_TOP, VIEW_W, SCENE_BOTTOM - SCENE_TOP);
  if (dawn > 0) {
    const d = ctx.createRadialGradient(1010, 470, 40, 1010, 470, 720);
    d.addColorStop(0, `rgba(255,176,102,${0.55 * dawn})`);
    d.addColorStop(1, 'rgba(255,176,102,0)');
    ctx.fillStyle = d; ctx.fillRect(0, SCENE_TOP, VIEW_W, SCENE_BOTTOM - SCENE_TOP);
  }
}

function moonAndStars(ctx, t, seed = 7) {
  const rnd = seeded(seed);
  ctx.fillStyle = 'rgba(240,244,230,0.75)';
  for (let i = 0; i < 70; i++) {
    const x = rnd() * VIEW_W, y = SCENE_TOP + rnd() * 210;
    ctx.globalAlpha = 0.25 + rnd() * 0.6;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  const halo = ctx.createRadialGradient(1128, 128, 8, 1128, 128, 110);
  halo.addColorStop(0, 'rgba(245,240,210,0.5)'); halo.addColorStop(1, 'rgba(245,240,210,0)');
  ctx.fillStyle = halo; ctx.fillRect(1000, 10, 260, 240);
  ctx.fillStyle = '#f2ecd4';
  ctx.beginPath(); ctx.arc(1128, 128, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(190,190,170,0.5)';
  ctx.beginPath(); ctx.arc(1116, 118, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(1140, 140, 4.5, 0, Math.PI * 2); ctx.fill();
  // drifting cloud veils
  ctx.fillStyle = 'rgba(16,38,52,0.55)';
  for (let i = 0; i < 4; i++) {
    const cx = ((t * (6 + i * 3) + i * 380) % 1500) - 120;
    ctx.beginPath(); ctx.ellipse(cx, 96 + i * 34, 150, 17, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function rooftopRow(ctx, baseY, color, seed, minH, maxH) {
  const rnd = seeded(seed);
  ctx.fillStyle = color;
  let x = -30;
  while (x < VIEW_W + 40) {
    const w = 90 + rnd() * 130, h = minH + rnd() * (maxH - minH);
    ctx.fillRect(x, baseY - h, w, h);
    ctx.beginPath(); // pitched roof
    ctx.moveTo(x - 6, baseY - h); ctx.lineTo(x + w / 2, baseY - h - 26 - rnd() * 22);
    ctx.lineTo(x + w + 6, baseY - h); ctx.closePath(); ctx.fill();
    if (rnd() > 0.45) ctx.fillRect(x + w * 0.62, baseY - h - 44, 13, 34); // chimney
    x += w + 6 + rnd() * 26;
  }
}

function litWindows(ctx, seed, yTop, yBottom, count, warm = '255,196,110') {
  const rnd = seeded(seed);
  for (let i = 0; i < count; i++) {
    const x = 24 + rnd() * (VIEW_W - 60), y = yTop + rnd() * (yBottom - yTop);
    const lit = rnd() > 0.42;
    ctx.fillStyle = lit ? `rgba(${warm},${0.55 + rnd() * 0.45})` : 'rgba(20,40,54,0.9)';
    ctx.fillRect(x, y, 13, 18);
    ctx.fillStyle = 'rgba(8,20,28,0.85)';
    ctx.fillRect(x + 5.5, y, 2, 18); ctx.fillRect(x, y + 8, 13, 2);
  }
}

export function glow(ctx, x, y, r, color = '255,190,100', alpha = 0.5) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, `rgba(${color},${alpha})`); g.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

function lantern(ctx, x, y, r, color, t, phase = 0) {
  const flicker = 0.92 + Math.sin(t * 7 + phase) * 0.08;
  glow(ctx, x, y, r * 4.4, '255,186,96', 0.34 * flicker);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.82, r, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(90,40,20,0.55)'; ctx.lineWidth = 1.4;
  for (const k of [-0.5, 0, 0.5]) {
    ctx.beginPath(); ctx.ellipse(x, y, Math.abs(r * 0.82 * (1 - Math.abs(k))) + 1, r, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = '#5c3a1e';
  ctx.fillRect(x - r * 0.4, y - r - 4, r * 0.8, 5);
  ctx.fillRect(x - r * 0.4, y + r - 1, r * 0.8, 5);
  ctx.strokeStyle = '#c7432d'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y + r + 4); ctx.lineTo(x, y + r + 15); ctx.stroke();
}

function lanternString(ctx, x1, y1, x2, y2, sag, count, t, seed) {
  const rnd = seeded(seed);
  const colors = ['#f2a541', '#e4573d', '#f6d186', '#d96c47', '#e8b64c'];
  ctx.strokeStyle = 'rgba(10,24,32,0.9)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2); ctx.stroke();
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count;
    const x = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * ((x1 + x2) / 2) + u * u * x2;
    const y = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * (Math.max(y1, y2) + sag) + u * u * y2;
    ctx.strokeStyle = 'rgba(10,24,32,0.9)';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 9); ctx.stroke();
    lantern(ctx, x, y + 24, 13 + rnd() * 4, colors[i % colors.length], t, i * 1.7 + seed);
  }
}

function floodedGround(ctx, y, t, tint = '#12303e') {
  const g = ctx.createLinearGradient(0, y, 0, SCENE_BOTTOM);
  g.addColorStop(0, tint); g.addColorStop(1, '#081a24');
  ctx.fillStyle = g; ctx.fillRect(0, y, VIEW_W, SCENE_BOTTOM - y);
  // cobble hints under the water
  const rnd = seeded(99);
  ctx.strokeStyle = 'rgba(140,190,200,0.10)'; ctx.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    const x = rnd() * VIEW_W, yy = y + 12 + rnd() * (SCENE_BOTTOM - y - 24);
    ctx.beginPath(); ctx.ellipse(x, yy, 26 + rnd() * 30, 6, 0, 0, Math.PI); ctx.stroke();
  }
  // moving light streaks
  for (let i = 0; i < 26; i++) {
    const x = (seeded(300 + i)() * VIEW_W + Math.sin(t * 0.9 + i) * 8);
    const yy = y + 16 + seeded(400 + i)() * (SCENE_BOTTOM - y - 30);
    ctx.fillStyle = `rgba(255,190,110,${0.10 + (i % 4) * 0.035})`;
    ctx.fillRect(x, yy, 34 + (i % 5) * 13, 2.6);
  }
}

function rain(ctx, t, strength = 1) {
  ctx.save();
  ctx.strokeStyle = 'rgba(190,220,235,0.34)'; ctx.lineWidth = 1.4;
  ctx.beginPath();
  const rnd = seeded(1234);
  const drops = Math.floor(130 * strength);
  for (let i = 0; i < drops; i++) {
    const bx = rnd() * (VIEW_W + 200) - 100, by = rnd() * 620;
    const y = SCENE_TOP + ((by + t * 620) % 560);
    const x = bx - (y - SCENE_TOP) * 0.16;
    ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 15);
  }
  ctx.stroke();
  ctx.restore();
}

function vignette(ctx) {
  const g = ctx.createRadialGradient(640, 330, 380, 640, 330, 860);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(2,8,14,0.5)');
  ctx.fillStyle = g; ctx.fillRect(0, SCENE_TOP, VIEW_W, SCENE_BOTTOM - SCENE_TOP);
}

function signBoard(ctx, x, y, w, text, sub = '') {
  ctx.fillStyle = '#2b1d12';
  ctx.fillRect(x - 4, y - 4, w + 8, sub ? 62 : 44);
  ctx.fillStyle = '#f3e3bc';
  ctx.fillRect(x, y, w, sub ? 54 : 36);
  ctx.fillStyle = '#33241a';
  ctx.font = 'bold 21px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(text, x + w / 2, y + 26);
  if (sub) { ctx.font = 'italic 15px Georgia, serif'; ctx.fillText(sub, x + w / 2, y + 47); }
  ctx.textAlign = 'left';
}

function crate(ctx, x, y, w, h, label = '') {
  ctx.fillStyle = '#6e4c2c'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#7d5836'; ctx.fillRect(x, y, w, 8);
  ctx.strokeStyle = 'rgba(40,24,12,0.8)'; ctx.lineWidth = 2.4;
  ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y + h);
  ctx.moveTo(x + w, y); ctx.lineTo(x, y + h); ctx.stroke();
  if (label) {
    ctx.fillStyle = 'rgba(243,227,188,0.9)';
    ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, y + h / 2 + 5); ctx.textAlign = 'left';
  }
}

function barrel(ctx, x, y, s = 1) {
  ctx.fillStyle = '#5c4026';
  ctx.beginPath(); ctx.ellipse(x, y, 24 * s, 34 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6e4c2c';
  ctx.beginPath(); ctx.ellipse(x, y - 30 * s, 22 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2c2c30'; ctx.lineWidth = 3 * s;
  for (const dy of [-18, 2, 20]) {
    ctx.beginPath(); ctx.ellipse(x, y + dy * s, 24 * s, 6 * s, 0, 0.15, Math.PI - 0.15); ctx.stroke();
  }
}

// ---------------------------------------------------------------- scenes

function paintMarket(ctx, t, flags) {
  sky(ctx, '#0a2233', '#123a4a', '#1a4a52');
  moonAndStars(ctx, t, 11);
  rooftopRow(ctx, 330, '#0d2a3a', 21, 120, 230);
  litWindows(ctx, 31, 150, 300, 42);
  rooftopRow(ctx, 392, '#123646', 41, 70, 150);
  litWindows(ctx, 51, 260, 368, 26);
  floodedGround(ctx, 470, t);
  // Mama Ilo's noodle stall, left
  ctx.fillStyle = '#3a2418'; ctx.fillRect(70, 330, 300, 150);
  ctx.fillStyle = '#54341f'; ctx.fillRect(70, 330, 300, 14);
  for (let i = 0; i < 8; i++) { // striped awning
    ctx.fillStyle = i % 2 ? '#f0dfc2' : '#c7432d';
    ctx.beginPath();
    ctx.moveTo(52 + i * 42, 332); ctx.lineTo(94 + i * 42, 332);
    ctx.lineTo(104 + i * 42, 288); ctx.lineTo(70 + i * 42, 288); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#2b1a10'; ctx.fillRect(52, 330, 336, 7);
  glow(ctx, 220, 392, 150, '255,180,90', 0.4);
  ctx.fillStyle = '#f7c873'; ctx.fillRect(96, 356, 248, 76); // lit serving hatch
  ctx.fillStyle = '#8c5a2e'; ctx.fillRect(96, 356, 248, 8);
  // steaming pots on the counter
  for (const px of [140, 210, 282]) {
    ctx.fillStyle = '#39434c';
    ctx.beginPath(); ctx.ellipse(px, 424, 30, 17, 0, 0, Math.PI); ctx.fill();
    ctx.fillRect(px - 30, 406, 60, 18);
    ctx.fillStyle = '#57636e'; ctx.beginPath(); ctx.ellipse(px, 406, 30, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(250,250,240,0.55)'; ctx.lineWidth = 3;
    ctx.beginPath();
    const wob = Math.sin(t * 2.4 + px) * 5;
    ctx.moveTo(px - 8, 398); ctx.quadraticCurveTo(px - 14 + wob, 372, px - 4 + wob, 348);
    ctx.moveTo(px + 9, 398); ctx.quadraticCurveTo(px + 16 - wob, 374, px + 6 - wob, 352);
    ctx.stroke();
  }
  ctx.fillStyle = '#6e4c2c'; ctx.fillRect(84, 432, 272, 14); // counter
  signBoard(ctx, 128, 240, 196, "MAMA ILO'S", 'noodles · buns · broth');
  // the sooty stall lantern
  lantern(ctx, 392, 356, flags.lanternClean ? 17 : 15, flags.lanternClean ? '#ffd98a' : '#9a7a52', t, 3);
  if (!flags.lanternClean) {
    ctx.fillStyle = 'rgba(30,24,20,0.55)';
    ctx.beginPath(); ctx.ellipse(392, 356, 13, 16, 0, 0, Math.PI * 2); ctx.fill();
  }
  // spice stall, right
  ctx.fillStyle = '#33231a'; ctx.fillRect(880, 346, 310, 134);
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? '#1f6f74' : '#f0dfc2';
    ctx.beginPath();
    ctx.moveTo(864 + i * 43, 348); ctx.lineTo(907 + i * 43, 348);
    ctx.lineTo(916 + i * 43, 306); ctx.lineTo(880 + i * 43, 306); ctx.closePath(); ctx.fill();
  }
  const spiceColors = ['#d94f30', '#e8a13c', '#7a9a3d', '#a03d63', '#e4573d', '#c9862e'];
  spiceColors.forEach((c, i) => { // sacks of spice, heaped cones
    const x = 912 + i * 46;
    ctx.fillStyle = '#8a6a44'; ctx.fillRect(x - 19, 430, 38, 42);
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.moveTo(x - 18, 432); ctx.lineTo(x, 402); ctx.lineTo(x + 18, 432); ctx.closePath(); ctx.fill();
  });
  signBoard(ctx, 952, 252, 190, 'SPICES & SALT', 'from the south boats');
  // laundry line with the dry rag
  ctx.strokeStyle = 'rgba(220,230,230,0.75)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(430, 236); ctx.quadraticCurveTo(640, 272, 852, 230); ctx.stroke();
  const cloth = ['#d96c47', '#f0dfc2', '#4d8a94', '#e8b64c', '#a03d63'];
  cloth.forEach((c, i) => {
    const x = 478 + i * 74, sway = Math.sin(t * 1.8 + i * 1.4) * 4;
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(x, 248 + i * -2); ctx.lineTo(x + 46, 246 + i * -2);
    ctx.lineTo(x + 44 + sway, 300); ctx.lineTo(x + 2 + sway, 302); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(x, 248 + i * -2, 46, 7);
  });
  if (!flags.ragTaken) { // the one dry rag, cream with a red stripe
    const sway = Math.sin(t * 1.8 + 5.6) * 4;
    ctx.fillStyle = '#f6ecd4';
    ctx.beginPath(); ctx.moveTo(806, 238); ctx.lineTo(844, 236);
    ctx.lineTo(842 + sway, 284); ctx.lineTo(808 + sway, 286); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c7432d'; ctx.fillRect(807, 268, 36, 6);
  }
  // fountain with the glinting token
  ctx.fillStyle = '#2c4a56';
  ctx.beginPath(); ctx.ellipse(640, 512, 118, 30, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3d6474';
  ctx.beginPath(); ctx.ellipse(640, 504, 118, 28, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1d4a5c';
  ctx.beginPath(); ctx.ellipse(640, 502, 102, 22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3d6474'; ctx.fillRect(628, 436, 24, 66);
  ctx.beginPath(); ctx.ellipse(640, 436, 40, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(190,230,240,0.65)'; ctx.lineWidth = 2.4;
  for (const dx of [-30, -14, 14, 30]) {
    ctx.beginPath(); ctx.moveTo(640 + dx * 0.3, 432);
    ctx.quadraticCurveTo(640 + dx * 1.6, 462, 640 + dx * 2.1, 500); ctx.stroke();
  }
  if (!flags.tokenTaken) {
    const glint = 0.55 + Math.sin(t * 4) * 0.45;
    glow(ctx, 588, 506, 26, '255,214,120', 0.65 * glint);
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath(); ctx.ellipse(588, 506, 9, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  }
  lanternString(ctx, 30, 150, 560, 116, 66, 7, t, 61);
  lanternString(ctx, 700, 112, 1250, 156, 72, 7, t, 71);
  crate(ctx, 438, 486, 62, 52, 'TEA'); crate(ctx, 496, 500, 52, 42);
  barrel(ctx, 830, 516); barrel(ctx, 876, 526, 0.85);
  // exit arch to the depot, centre back
  ctx.fillStyle = '#0e2c3c'; ctx.fillRect(576, 318, 128, 154);
  ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 3; ctx.strokeRect(576, 318, 128, 154);
  ctx.fillStyle = '#f3e3bc'; ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('TRAM DEPOT →', 640, 306); ctx.textAlign = 'left';
  glow(ctx, 640, 400, 90, '255,190,110', 0.22);
  rain(ctx, t, 0.85);
  vignette(ctx);
}

function paintTramSide(ctx, x, y, w, t, litWindowsOn) {
  // The red tram No.9, side view. y = roof line.
  const h = 196;
  ctx.fillStyle = 'rgba(2,10,16,0.5)';
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + h + 26, w / 2, 16, 0, 0, Math.PI * 2); ctx.fill();
  const body = ctx.createLinearGradient(0, y, 0, y + h);
  body.addColorStop(0, '#c94a38'); body.addColorStop(0.55, '#a83a2c'); body.addColorStop(1, '#6e241c');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(x + 16, y + h); ctx.lineTo(x + 8, y + 44);
  ctx.quadraticCurveTo(x + 8, y + 6, x + 52, y + 2);
  ctx.lineTo(x + w - 52, y + 2);
  ctx.quadraticCurveTo(x + w - 8, y + 6, x + w - 8, y + 44);
  ctx.lineTo(x + w - 16, y + h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f0dfc2'; ctx.fillRect(x + 10, y + 96, w - 20, 16); // cream band
  ctx.fillStyle = '#33241a'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('BRINEWICK TRAMWAYS · No 9 · MARKET — HARBOUR', x + w / 2, y + 109);
  ctx.textAlign = 'left';
  // windows
  for (let i = 0; i < 6; i++) {
    const wx = x + 34 + i * ((w - 68) / 6);
    const ww = (w - 68) / 6 - 14;
    if (litWindowsOn) glow(ctx, wx + ww / 2, y + 58, 52, '255,196,110', 0.4);
    ctx.fillStyle = litWindowsOn ? '#ffd98a' : '#16303e';
    ctx.beginPath();
    ctx.moveTo(wx, y + 86); ctx.lineTo(wx, y + 34);
    ctx.quadraticCurveTo(wx + ww / 2, y + 20, wx + ww, y + 34);
    ctx.lineTo(wx + ww, y + 86); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5c2a20'; ctx.lineWidth = 3; ctx.stroke();
    if (litWindowsOn && i % 2 === 0) { // passenger silhouettes
      ctx.fillStyle = 'rgba(60,36,24,0.85)';
      ctx.beginPath(); ctx.arc(wx + ww / 2, y + 62, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(wx + ww / 2 - 13, y + 70, 26, 16);
    }
  }
  // roof gear and pantograph
  ctx.fillStyle = '#3a3f45'; ctx.fillRect(x + 30, y - 8, w - 60, 10);
  ctx.strokeStyle = '#2c3138'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + w / 2 - 44, y - 6); ctx.lineTo(x + w / 2, y - 44); ctx.lineTo(x + w / 2 + 44, y - 6);
  ctx.moveTo(x + w / 2 - 52, y - 48); ctx.lineTo(x + w / 2 + 52, y - 48); ctx.stroke();
  // wheels in the floodwater
  for (const wx of [x + 90, x + w - 90]) {
    ctx.fillStyle = '#1c2126';
    ctx.beginPath(); ctx.arc(wx, y + h + 8, 27, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#57636e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(wx, y + h + 8, 17, 0, Math.PI * 2); ctx.stroke();
  }
  // headlamp
  glow(ctx, x + w - 22, y + 128, litWindowsOn ? 90 : 30, '255,214,130', litWindowsOn ? 0.75 : 0.25);
  ctx.fillStyle = litWindowsOn ? '#ffe9b0' : '#8a94a0';
  ctx.beginPath(); ctx.arc(x + w - 22, y + 128, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a3f45'; ctx.lineWidth = 3; ctx.stroke();
}

function paintDepot(ctx, t, flags) {
  sky(ctx, '#081c2a', '#0f3040', '#17424e');
  moonAndStars(ctx, t, 13);
  // depot shed: great arched roof
  ctx.fillStyle = '#102e3e';
  ctx.beginPath();
  ctx.moveTo(40, 470); ctx.lineTo(40, 300);
  ctx.quadraticCurveTo(640, 60, 1240, 300); ctx.lineTo(1240, 470); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,180,195,0.28)'; ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(90 + i * 180, 470);
    ctx.quadraticCurveTo(120 + i * 170, 190, 640, 118 + Math.abs(i - 3) * 8);
    ctx.stroke();
  }
  // high arched windows, moonlit
  for (let i = 0; i < 5; i++) {
    const x = 170 + i * 235;
    ctx.fillStyle = 'rgba(150,205,220,0.20)';
    ctx.beginPath();
    ctx.moveTo(x, 330); ctx.lineTo(x, 238);
    ctx.quadraticCurveTo(x + 45, 196, x + 90, 238); ctx.lineTo(x + 90, 330);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(16,44,58,0.9)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 45, 212); ctx.lineTo(x + 45, 330); ctx.stroke();
  }
  floodedGround(ctx, 478, t, '#0f2c3a');
  // rails running out of the shed
  ctx.strokeStyle = '#8a9aa4'; ctx.lineWidth = 4;
  for (const dy of [0, 26]) {
    ctx.beginPath(); ctx.moveTo(120, 560 + dy); ctx.lineTo(1280, 520 + dy); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(90,64,40,0.8)'; ctx.lineWidth = 7;
  for (let i = 0; i < 12; i++) {
    const x = 170 + i * 96;
    ctx.beginPath(); ctx.moveTo(x, 548 - i * 3.4); ctx.lineTo(x + 16, 592 - i * 3.4); ctx.stroke();
  }
  paintTramSide(ctx, 300, 262, 660, t, flags.tramLit);
  if (flags.lanternHung) lantern(ctx, 928, 330, 15, '#ffd98a', t, 6);
  if (flags.flagHung) { // Yara's green signal flag flying from No.9's nose
    const wave = Math.sin(t * 3.4) * 4;
    ctx.strokeStyle = '#6b4a2c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(946, 368); ctx.lineTo(952, 252); ctx.stroke();
    ctx.fillStyle = '#3d9a6e';
    ctx.beginPath(); ctx.moveTo(952, 252);
    ctx.quadraticCurveTo(984, 243 + wave, 1010, 258 + wave);
    ctx.quadraticCurveTo(982, 271 + wave, 953, 273); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.beginPath(); ctx.moveTo(952, 252);
    ctx.quadraticCurveTo(984, 243 + wave, 1010, 258 + wave);
    ctx.lineTo(986, 261 + wave);
    ctx.quadraticCurveTo(967, 256, 953, 261); ctx.closePath(); ctx.fill();
  }
  // open motor cabinet at the tram's rear
  ctx.fillStyle = '#22282e'; ctx.fillRect(252, 392, 58, 84);
  ctx.fillStyle = '#10161c'; ctx.fillRect(258, 398, 46, 72);
  if (flags.fuseIn) {
    glow(ctx, 281, 434, 44, '140,230,190', 0.5);
    ctx.fillStyle = '#9fe8c0'; ctx.fillRect(272, 416, 18, 36);
  } else {
    ctx.strokeStyle = '#57636e'; ctx.lineWidth = 3; ctx.strokeRect(270, 414, 22, 40);
    ctx.fillStyle = '#e4573d'; ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText('!', 277, 442);
  }
  // departure board
  ctx.fillStyle = '#1a1410'; ctx.fillRect(64, 196, 196, 128);
  ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 3; ctx.strokeRect(64, 196, 196, 128);
  ctx.fillStyle = '#f3e3bc'; ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('DEPARTURES', 162, 222);
  ctx.font = '15px Georgia, serif';
  ctx.fillText('No 9  MARKET–HARBOUR', 162, 250);
  ctx.fillStyle = flags.tramLit ? '#9fe8c0' : '#e4573d';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(flags.tramLit ? 'READY · DAWN BELL' : 'CANCELLED?', 162, 278);
  ctx.fillStyle = 'rgba(243,227,188,0.75)'; ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText('last tram before the flood tide', 162, 302);
  ctx.textAlign = 'left';
  // signal tower door, right
  ctx.fillStyle = '#2b1d12'; ctx.fillRect(1086, 330, 104, 152);
  ctx.fillStyle = flags.towerOpen ? '#0c222e' : '#4a3220';
  ctx.fillRect(1096, 342, 84, 140);
  if (!flags.towerOpen) {
    ctx.strokeStyle = '#33241a'; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(1116 + i * 20, 342); ctx.lineTo(1116 + i * 20, 482); ctx.stroke(); }
    glow(ctx, 1166, 420, 30, '255,214,120', 0.4);
    ctx.fillStyle = '#e8b64c'; ctx.beginPath(); ctx.arc(1166, 420, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(1163, 420, 6, 12);
  }
  signBoard(ctx, 1078, 292, 122, 'SIGNAL', 'tower');
  lantern(ctx, 1052, 330, 14, '#f2a541', t, 5);
  crate(ctx, 96, 500, 66, 54, 'OIL'); crate(ctx, 168, 516, 52, 42, 'No 9');
  barrel(ctx, 1010, 528);
  rain(ctx, t, 0.35);
  vignette(ctx);
}

function paintCart(ctx, t, flags) {
  sky(ctx, '#0a2233', '#123646', '#1a4a52');
  moonAndStars(ctx, t, 17);
  rooftopRow(ctx, 360, '#0d2a3a', 23, 110, 210);
  litWindows(ctx, 33, 180, 320, 34);
  floodedGround(ctx, 468, t);
  // Pip's travelling repair cart: a wagon turned workshop
  ctx.fillStyle = '#4a3220'; ctx.fillRect(330, 300, 520, 168);
  ctx.fillStyle = '#5c4028'; ctx.fillRect(330, 300, 520, 16);
  for (let i = 0; i < 9; i++) { // canvas canopy, patched
    ctx.fillStyle = ['#2e6b6e', '#f0dfc2', '#c96a2e'][i % 3];
    ctx.beginPath();
    ctx.moveTo(310 + i * 62, 302); ctx.lineTo(372 + i * 62, 302);
    ctx.lineTo(360 + i * 62, 244); ctx.lineTo(330 + i * 62, 244); ctx.closePath(); ctx.fill();
  }
  glow(ctx, 590, 384, 210, '255,186,96', 0.42);
  ctx.fillStyle = '#f7c873'; ctx.fillRect(366, 330, 448, 104); // workshop opening
  // pegboard of tools
  ctx.fillStyle = '#8a6a44'; ctx.fillRect(392, 344, 190, 80);
  ctx.strokeStyle = '#39434c'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  const toolShapes = [[420, 360, 420, 402], [452, 356, 470, 398], [496, 358, 496, 404], [528, 362, 548, 396]];
  for (const [x1, y1, x2, y2] of toolShapes) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
  ctx.fillStyle = '#39434c';
  for (const [x, y] of [[420, 356], [452, 352], [496, 354], [528, 358]]) {
    ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
  }
  // shelves of jars, coils and clocks-that-aren't
  for (let row = 0; row < 2; row++) {
    ctx.fillStyle = '#6e4c2c'; ctx.fillRect(606, 376 + row * 44, 188, 8);
    for (let i = 0; i < 5; i++) {
      const x = 622 + i * 36, y = 376 + row * 44;
      ctx.fillStyle = ['#7fb5ad', '#e8b64c', '#d96c47', '#9fc6d8', '#c94a38'][(i + row * 2) % 5];
      ctx.fillRect(x, y - 26, 22, 26);
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x + 3, y - 23, 5, 20);
    }
  }
  // workbench with the fuse coil on it
  ctx.fillStyle = '#6e4c2c'; ctx.fillRect(356, 434, 468, 16);
  ctx.fillRect(372, 450, 14, 34); ctx.fillRect(794, 450, 14, 34);
  if (!flags.fuseGiven) {
    glow(ctx, 690, 420, 40, '160,240,200', 0.45);
    ctx.strokeStyle = '#b87333'; ctx.lineWidth = 5;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(690, 420, 8 + i * 5, 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = '#e8e2d2'; ctx.fillRect(668, 412, 8, 16); ctx.fillRect(704, 412, 8, 16);
  }
  if (!flags.wrenchTaken) { // wrench hanging by the bench
    ctx.strokeStyle = '#c8ccd2'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(410, 452); ctx.lineTo(438, 486); ctx.stroke();
    ctx.beginPath(); ctx.arc(406, 448, 10, 0.6, Math.PI * 1.9); ctx.stroke();
  }
  // big spoked wheels
  for (const wx of [420, 770]) {
    ctx.strokeStyle = '#33241a'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(wx, 512, 44, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 5;
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + 0.4;
      ctx.beginPath(); ctx.moveTo(wx, 512);
      ctx.lineTo(wx + Math.cos(a) * 42, 512 + Math.sin(a) * 42); ctx.stroke();
    }
    ctx.fillStyle = '#e8b64c'; ctx.beginPath(); ctx.arc(wx, 512, 8, 0, Math.PI * 2); ctx.fill();
  }
  signBoard(ctx, 486, 196, 216, "PIP'S REPAIRS", 'anything · almost · fixed');
  lanternString(ctx, 20, 170, 330, 240, 40, 4, t, 83);
  lanternString(ctx, 850, 240, 1260, 164, 44, 4, t, 89);
  // spare parts piles
  crate(ctx, 120, 494, 70, 56, 'GEARS'); crate(ctx, 196, 512, 54, 42);
  barrel(ctx, 1006, 520); barrel(ctx, 1056, 532, 0.85);
  ctx.strokeStyle = '#57636e'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(1120, 500, 34, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(1170, 516, 26, 0, Math.PI * 2); ctx.stroke();
  // a cat asleep on a crate, tail flicking
  ctx.fillStyle = '#22262c';
  ctx.beginPath(); ctx.ellipse(155, 488, 30, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(182, 480, 11, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(174, 472); ctx.lineTo(177, 460); ctx.lineTo(182, 470); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(184, 470); ctx.lineTo(190, 460); ctx.lineTo(192, 472); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#22262c'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(126, 490);
  ctx.quadraticCurveTo(104, 478, 108, 458 + Math.sin(t * 2.2) * 5); ctx.stroke();
  rain(ctx, t, 0.8);
  vignette(ctx);
}

function paintCanal(ctx, t, flags) {
  sky(ctx, '#0a2436', '#123c4c', '#1d5258');
  moonAndStars(ctx, t, 19);
  rooftopRow(ctx, 318, '#0d2c3c', 27, 120, 220);
  litWindows(ctx, 37, 160, 292, 38);
  // far bank houses with reflections
  ctx.fillStyle = '#14384a'; ctx.fillRect(0, 318, VIEW_W, 66);
  litWindows(ctx, 47, 330, 366, 20);
  // canal water
  const g = ctx.createLinearGradient(0, 384, 0, SCENE_BOTTOM);
  g.addColorStop(0, '#16424f'); g.addColorStop(1, '#0a2531');
  ctx.fillStyle = g; ctx.fillRect(0, 384, VIEW_W, SCENE_BOTTOM - 384);
  const rnd = seeded(55);
  for (let i = 0; i < 60; i++) {
    const x = rnd() * VIEW_W, y = 392 + rnd() * 180;
    ctx.fillStyle = `rgba(${rnd() > 0.5 ? '255,190,110' : '170,220,235'},${0.08 + rnd() * 0.16})`;
    ctx.fillRect(x + Math.sin(t * 1.3 + i) * 7, y, 22 + rnd() * 52, 2.6);
  }
  // moon path on the water
  for (let i = 0; i < 16; i++) {
    const y = 396 + i * 12, w = 30 + i * 7;
    ctx.fillStyle = `rgba(242,236,212,${0.20 - i * 0.009})`;
    ctx.fillRect(1128 - w / 2 + Math.sin(t * 2 + i * 1.7) * 9, y, w, 3);
  }
  // stone steps down to the ferry
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? '#2c4a56' : '#355664';
    ctx.fillRect(120 + i * 26, 452 + i * 26, 430 - i * 26, 26);
  }
  ctx.fillStyle = '#22404e'; ctx.fillRect(0, 452, 150, 140);
  // Sef's ferry boat, bobbing
  const bob = Math.sin(t * 1.5) * 4;
  ctx.save(); ctx.translate(0, bob);
  ctx.fillStyle = '#5c3a24';
  ctx.beginPath();
  ctx.moveTo(640, 470); ctx.lineTo(980, 470); ctx.lineTo(936, 530);
  ctx.quadraticCurveTo(810, 552, 684, 530); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7a4e2e'; ctx.fillRect(640, 462, 340, 12);
  ctx.fillStyle = '#4a2f1c'; ctx.fillRect(700, 500, 220, 10);
  // ferry lantern on a pole
  ctx.strokeStyle = '#33241a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(952, 470); ctx.lineTo(952, 372); ctx.stroke();
  lantern(ctx, 952, 356, 16, '#ffd98a', t, 9);
  // crates and a coiled rope aboard
  crate(ctx, 716, 424, 56, 44, 'MAIL');
  ctx.strokeStyle = '#c8a878'; ctx.lineWidth = 5;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(856, 456 - i * 5, 30 - i * 6, 8, 0, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
  // mooring posts and rope
  for (const px of [560, 1030]) {
    ctx.fillStyle = '#33241a'; ctx.fillRect(px, 440, 14, 92);
    ctx.fillStyle = '#4a3220'; ctx.beginPath(); ctx.ellipse(px + 7, 440, 10, 5, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(200,168,120,0.8)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(567, 452); ctx.quadraticCurveTo(620, 486, 668, 472 + bob); ctx.stroke();
  // bell post: ring for the ferry
  ctx.fillStyle = '#33241a'; ctx.fillRect(452, 330, 12, 140); ctx.fillRect(420, 322, 92, 12);
  glow(ctx, 486, 366, 46, '255,214,130', 0.4);
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.moveTo(466, 388); ctx.quadraticCurveTo(466, 350, 486, 344);
  ctx.quadraticCurveTo(506, 350, 506, 388); ctx.closePath(); ctx.fill();
  ctx.fillRect(462, 386, 48, 7);
  ctx.beginPath(); ctx.arc(486, 400, 6, 0, Math.PI * 2); ctx.fill();
  // gate arch to the bellfounder's yard, centre back over the far bank
  ctx.fillStyle = '#0e2c3c'; ctx.fillRect(572, 252, 136, 132);
  ctx.strokeStyle = '#c9862e'; ctx.lineWidth = 3; ctx.strokeRect(572, 252, 136, 132);
  ctx.fillStyle = '#f7c873'; ctx.fillRect(596, 282, 88, 102);
  glow(ctx, 640, 330, 80, '255,170,80', 0.4);
  // a small bell silhouette hanging in the arch
  ctx.fillStyle = '#7a4a1e';
  ctx.beginPath();
  ctx.moveTo(618, 336); ctx.quadraticCurveTo(618, 300, 640, 294);
  ctx.quadraticCurveTo(662, 300, 662, 336); ctx.closePath(); ctx.fill();
  ctx.fillRect(614, 334, 52, 7);
  ctx.beginPath(); ctx.arc(640, 348, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f3e3bc'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('BELLFOUNDER →', 640, 240); ctx.textAlign = 'left';
  signBoard(ctx, 356, 252, 210, 'FERRY STEPS', 'ring · wait · mind the tide');
  lanternString(ctx, 16, 150, 520, 118, 58, 6, t, 97);
  barrel(ctx, 150, 540); crate(ctx, 196, 516, 58, 46, 'FISH');
  rain(ctx, t, 0.9);
  vignette(ctx);
}

function paintTower(ctx, t, flags) {
  // Inside the signal tower: a round room of levers, charts and glass.
  sky(ctx, '#0d2c3a', '#143c4c', '#1a4a52');
  // great arched window over the flooded city
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(330, 470); ctx.lineTo(330, 210);
  ctx.quadraticCurveTo(640, 60, 950, 210); ctx.lineTo(950, 470); ctx.closePath(); ctx.clip();
  sky(ctx, '#0a2233', '#16424f', '#25606a', 0.25);
  moonAndStars(ctx, t, 29);
  rooftopRow(ctx, 430, '#0d2a3a', 31, 90, 190);
  litWindows(ctx, 41, 280, 410, 40);
  // tram line curving away to the harbour, tiny lamps
  ctx.strokeStyle = 'rgba(200,220,225,0.5)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(430, 470); ctx.quadraticCurveTo(640, 400, 900, 446); ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const u = i / 6, x = 440 + u * 450, y = 466 - Math.sin(u * Math.PI) * 44;
    lantern(ctx, x, y - 16, 7, '#ffd98a', t, i * 2.1);
  }
  rain(ctx, t, 0.7);
  ctx.restore();
  ctx.strokeStyle = '#2b1d12'; ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(330, 470); ctx.lineTo(330, 210);
  ctx.quadraticCurveTo(640, 60, 950, 210); ctx.lineTo(950, 470); ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(640, 104); ctx.lineTo(640, 470); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(332, 330); ctx.lineTo(948, 330); ctx.stroke();
  // brick walls either side
  ctx.fillStyle = '#27404c'; ctx.fillRect(0, SCENE_TOP, 322, SCENE_BOTTOM - SCENE_TOP);
  ctx.fillRect(958, SCENE_TOP, 322, SCENE_BOTTOM - SCENE_TOP);
  ctx.strokeStyle = 'rgba(10,26,34,0.55)'; ctx.lineWidth = 2;
  for (let y = 84; y < SCENE_BOTTOM; y += 30) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(322, y);
    ctx.moveTo(958, y); ctx.lineTo(VIEW_W, y); ctx.stroke();
  }
  floodedGround(ctx, 500, t, '#14323e');
  // signal lever frame, left: three levers, one seized
  ctx.fillStyle = '#22282e'; ctx.fillRect(84, 420, 230, 78);
  ctx.fillStyle = '#39434c'; ctx.fillRect(84, 420, 230, 12);
  const leverCols = ['#c94a38', '#e8b64c', '#3d9a6e'];
  leverCols.forEach((c, i) => {
    const x = 128 + i * 72;
    const pulled = flags.leverPulled && i === 1;
    ctx.strokeStyle = '#c8ccd2'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, 428);
    ctx.lineTo(x + (pulled ? 26 : -8), 356 + (pulled ? 16 : 0)); ctx.stroke();
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.arc(x + (pulled ? 26 : -8), 350 + (pulled ? 16 : 0), 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f3e3bc'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(['STOP', 'DAWN', 'GO'][i], x, 452);
  });
  ctx.textAlign = 'left';
  signBoard(ctx, 96, 272, 206, 'SIGNAL LEVERS', 'oil before pulling!');
  // route chart pinned right
  ctx.fillStyle = '#f0e2c0'; ctx.fillRect(992, 196, 216, 168);
  ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 4; ctx.strokeRect(992, 196, 216, 168);
  ctx.strokeStyle = '#a83a2c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(1020, 330);
  ctx.quadraticCurveTo(1080, 250, 1130, 292); ctx.quadraticCurveTo(1160, 318, 1186, 236); ctx.stroke();
  const stops = [[1020, 330, 'MARKET'], [1086, 272, 'DEPOT'], [1132, 294, 'CANAL'], [1186, 236, 'HARBOUR']];
  ctx.font = 'bold 12px Georgia, serif'; ctx.textAlign = 'center';
  for (const [x, y, label] of stops) {
    ctx.fillStyle = '#33241a'; ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillText(label, x, y + 24);
  }
  ctx.fillStyle = '#33241a'; ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('NIGHT ROUTE No 9', 1100, 222);
  ctx.textAlign = 'left';
  // cabinet with oil can and signal lantern
  ctx.fillStyle = '#4a3220'; ctx.fillRect(1004, 400, 196, 100);
  ctx.fillStyle = '#5c4028'; ctx.fillRect(1004, 400, 196, 12);
  ctx.strokeStyle = '#33241a'; ctx.lineWidth = 3; ctx.strokeRect(1016, 424, 80, 64); ctx.strokeRect(1108, 424, 80, 64);
  if (!flags.oilTaken) {
    glow(ctx, 1056, 384, 36, '255,214,130', 0.4);
    ctx.fillStyle = '#7a9a3d'; ctx.fillRect(1042, 366, 28, 34);
    ctx.beginPath(); ctx.moveTo(1070, 372); ctx.lineTo(1092, 356); ctx.lineTo(1096, 362); ctx.lineTo(1070, 382); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f3e3bc'; ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('OIL', 1056, 388); ctx.textAlign = 'left';
  }
  if (!flags.lanternTaken) lantern(ctx, 1148, 372, 17, '#ffd98a', t, 4);
  // hanging lamp, swinging gently
  const sway = Math.sin(t * 0.9) * 14;
  ctx.strokeStyle = '#1c2126'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(640, SCENE_TOP); ctx.lineTo(640 + sway, 168); ctx.stroke();
  lantern(ctx, 640 + sway, 188, 18, '#ffd98a', t, 1);
  crate(ctx, 420, 512, 60, 48, 'FUSES');
  rain(ctx, t, 0.25);
  vignette(ctx);
}

function paintTramInterior(ctx, t, flags) {
  // Inside tram No.9: warm wood, hanging straps, rain on the windows.
  const g = ctx.createLinearGradient(0, SCENE_TOP, 0, SCENE_BOTTOM);
  g.addColorStop(0, '#3a2a1c'); g.addColorStop(0.5, '#54381f'); g.addColorStop(1, '#2b1d12');
  ctx.fillStyle = g; ctx.fillRect(0, SCENE_TOP, VIEW_W, SCENE_BOTTOM - SCENE_TOP);
  // arched ceiling ribs
  ctx.strokeStyle = 'rgba(20,12,6,0.65)'; ctx.lineWidth = 10;
  for (let i = 0; i < 5; i++) {
    const x = 90 + i * 280;
    ctx.beginPath(); ctx.moveTo(x, 300);
    ctx.quadraticCurveTo(x + 60, 60, x + 150, 56); ctx.stroke();
  }
  // windows both sides, flooded street beyond
  for (let i = 0; i < 4; i++) {
    const x = 70 + i * 300;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, 380); ctx.lineTo(x, 190);
    ctx.quadraticCurveTo(x + 105, 128, x + 210, 190); ctx.lineTo(x + 210, 380);
    ctx.closePath(); ctx.clip();
    sky(ctx, '#0c2838', '#16424f', '#1d5258', flags.tramLit ? 0.35 : 0.08);
    rooftopRow(ctx, 380, '#0d2a3a', 61 + i, 60, 130);
    litWindows(ctx, 71 + i, 250, 356, 12);
    floodedGround(ctx, 348, t);
    rain(ctx, t, 1);
    ctx.restore();
    ctx.strokeStyle = '#2b1d12'; ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(x, 380); ctx.lineTo(x, 190);
    ctx.quadraticCurveTo(x + 105, 128, x + 210, 190); ctx.lineTo(x + 210, 380);
    ctx.stroke();
  }
  // hanging straps swaying
  ctx.strokeStyle = '#1c1410'; ctx.lineWidth = 4;
  for (let i = 0; i < 6; i++) {
    const x = 150 + i * 196, sway = Math.sin(t * 1.3 + i * 1.1) * (flags.tramLit ? 9 : 3);
    ctx.beginPath(); ctx.moveTo(x, 96); ctx.lineTo(x + sway, 168); ctx.stroke();
    ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(x + sway, 182, 14, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#1c1410'; ctx.lineWidth = 4;
  }
  // bench seats with red cushions
  for (const bx of [60, 700]) {
    ctx.fillStyle = '#6e4c2c'; ctx.fillRect(bx, 420, 520, 18);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? '#a83a2c' : '#b84434';
      ctx.fillRect(bx + 8 + i * 128, 392, 118, 32);
      ctx.fillStyle = 'rgba(255,220,180,0.18)'; ctx.fillRect(bx + 8 + i * 128, 392, 118, 7);
    }
    ctx.fillStyle = '#4a3220'; ctx.fillRect(bx + 16, 438, 16, 62); ctx.fillRect(bx + 488, 438, 16, 62);
  }
  // the chartered ticket stub left on a seat
  if (!flags.stubTaken) {
    glow(ctx, 268, 402, 34, '255,230,170', 0.55);
    ctx.save(); ctx.translate(268, 402); ctx.rotate(-0.18);
    ctx.fillStyle = '#f6ecd4'; ctx.fillRect(-30, -13, 60, 26);
    ctx.strokeStyle = '#a83a2c'; ctx.lineWidth = 2; ctx.strokeRect(-30, -13, 60, 26);
    ctx.fillStyle = '#33241a'; ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('CHARTER', 0, -1); ctx.fillText('No 9 · DAWN', 0, 11);
    ctx.restore(); ctx.textAlign = 'left';
  }
  // route map above the seats
  ctx.fillStyle = '#f0e2c0'; ctx.fillRect(496, 118, 288, 74);
  ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 4; ctx.strokeRect(496, 118, 288, 74);
  ctx.strokeStyle = '#a83a2c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(524, 164); ctx.quadraticCurveTo(640, 128, 756, 156); ctx.stroke();
  ctx.fillStyle = '#33241a'; ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('MARKET — DEPOT — CANAL — HARBOUR', 640, 146);
  for (const x of [524, 600, 678, 756]) { ctx.beginPath(); ctx.arc(x, 158, 5.5, 0, Math.PI * 2); ctx.fill(); }
  ctx.textAlign = 'left';
  // driver's cab at the far end: lever, crank socket, bell cord
  ctx.fillStyle = '#2b1d12'; ctx.fillRect(1112, 250, 128, 250);
  ctx.fillStyle = '#f7c873'; ctx.fillRect(1126, 268, 100, 92);
  ctx.fillStyle = '#39434c'; ctx.fillRect(1158, 392, 36, 76);
  ctx.strokeStyle = '#c8ccd2'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(1176, 400); ctx.lineTo(1148, 340); ctx.stroke();
  ctx.fillStyle = '#c94a38'; ctx.beginPath(); ctx.arc(1146, 334, 12, 0, Math.PI * 2); ctx.fill();
  if (flags.crankIn) {
    ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(1176, 448); ctx.lineTo(1214, 448); ctx.lineTo(1214, 478); ctx.stroke();
    ctx.fillStyle = '#7a4a2b'; ctx.fillRect(1206, 474, 16, 26);
  } else {
    ctx.strokeStyle = '#57636e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(1176, 448, 13, 0, Math.PI * 2); ctx.stroke();
  }
  // floorboards and a lost umbrella
  ctx.fillStyle = '#33241a'; ctx.fillRect(0, 500, VIEW_W, 92);
  ctx.strokeStyle = 'rgba(140,100,60,0.4)'; ctx.lineWidth = 2;
  for (let x = 40; x < VIEW_W; x += 90) { ctx.beginPath(); ctx.moveTo(x, 500); ctx.lineTo(x - 24, 592); ctx.stroke(); }
  ctx.strokeStyle = '#2e6b6e'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(430, 540); ctx.lineTo(560, 522); ctx.stroke();
  ctx.fillStyle = '#2e6b6e';
  ctx.beginPath(); ctx.moveTo(560, 522); ctx.lineTo(606, 500); ctx.lineTo(612, 532); ctx.closePath(); ctx.fill();
  glow(ctx, 640, 300, 420, '255,196,110', flags.tramLit ? 0.30 : 0.16);
  vignette(ctx);
}

function paintHarbour(ctx, t, flags) {
  sky(ctx, '#0a2436', '#14404e', '#1d5258', 0.12);
  moonAndStars(ctx, t, 23);
  rooftopRow(ctx, 300, '#0d2c3c', 37, 90, 180);
  litWindows(ctx, 43, 170, 280, 30);
  // harbour water behind the platform, with light streaks
  const wg = ctx.createLinearGradient(0, 330, 0, 478);
  wg.addColorStop(0, '#16424f'); wg.addColorStop(1, '#0c2c3a');
  ctx.fillStyle = wg; ctx.fillRect(0, 330, VIEW_W, 148);
  const rnd = seeded(67);
  for (let i = 0; i < 44; i++) {
    const x = rnd() * VIEW_W, y = 340 + rnd() * 124;
    ctx.fillStyle = `rgba(${rnd() > 0.45 ? '255,190,110' : '170,220,235'},${0.08 + rnd() * 0.15})`;
    ctx.fillRect(x + Math.sin(t * 1.2 + i) * 7, y, 24 + rnd() * 54, 2.6);
  }
  // moored boats, right: hulls, masts, furled sails, lanterns
  for (const [bx, s, hull] of [[800, 1, '#5c3a24'], [1010, 0.82, '#4a3220'], [1160, 0.66, '#3d2c1e']]) {
    const bob = Math.sin(t * 1.4 + bx) * 3.5;
    ctx.save(); ctx.translate(0, bob);
    ctx.strokeStyle = '#2b1d12'; ctx.lineWidth = 5 * s;
    ctx.beginPath(); ctx.moveTo(bx, 392); ctx.lineTo(bx, 392 - 218 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx, 392 - 196 * s); ctx.lineTo(bx + 74 * s, 392 - 60 * s); ctx.stroke();
    ctx.fillStyle = 'rgba(240,223,194,0.85)'; // furled sail bundle
    ctx.beginPath();
    ctx.moveTo(bx + 4, 392 - 190 * s); ctx.lineTo(bx + 66 * s, 392 - 66 * s);
    ctx.lineTo(bx + 52 * s, 392 - 58 * s); ctx.lineTo(bx + 4, 392 - 168 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = hull;
    ctx.beginPath();
    ctx.moveTo(bx - 84 * s, 392); ctx.lineTo(bx + 92 * s, 392);
    ctx.lineTo(bx + 62 * s, 434); ctx.quadraticCurveTo(bx, 448, bx - 56 * s, 434);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a4e2e'; ctx.fillRect(bx - 84 * s, 384, 176 * s, 10);
    lantern(ctx, bx + 66 * s, 356, 11 * s + 3, '#ffd98a', t, bx * 0.01);
    ctx.restore();
  }
  // platform surface with puddle reflections and rails
  floodedGround(ctx, 472, t, '#173845');
  ctx.fillStyle = '#22404e'; ctx.fillRect(0, 472, VIEW_W, 10);
  ctx.strokeStyle = '#8a9aa4'; ctx.lineWidth = 4;
  for (const dy of [0, 24]) {
    ctx.beginPath(); ctx.moveTo(0, 566 + dy); ctx.lineTo(VIEW_W, 540 + dy); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(90,64,40,0.85)'; ctx.lineWidth = 7;
  for (let i = 0; i < 13; i++) {
    const x = 40 + i * 102;
    ctx.beginPath(); ctx.moveTo(x, 558 - i * 2.2); ctx.lineTo(x + 14, 592 - i * 2.2); ctx.stroke();
  }
  // platform canopy over the left and centre, hanging lamps
  ctx.fillStyle = '#12303e';
  ctx.beginPath();
  ctx.moveTo(36, 208); ctx.lineTo(760, 178); ctx.lineTo(792, 214); ctx.lineTo(64, 246);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c7432d'; ctx.fillRect(52, 238, 724, 8);
  for (const px of [92, 392, 716]) {
    ctx.fillStyle = '#2b1d12'; ctx.fillRect(px, 240, 12, 238);
  }
  for (const lx of [210, 470, 660]) {
    const sway = Math.sin(t * 0.9 + lx) * 5;
    ctx.strokeStyle = '#1c2126'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(lx, 222); ctx.lineTo(lx + sway, 262); ctx.stroke();
    lantern(ctx, lx + sway, 278, 15, '#ffd98a', t, lx * 0.02);
  }
  signBoard(ctx, 150, 118, 300, 'HARBOUR PLATFORM', 'last tram home · dawn bell');
  // tide & departure board
  ctx.fillStyle = '#1a1410'; ctx.fillRect(470, 252, 240, 132);
  ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 3; ctx.strokeRect(470, 252, 240, 132);
  ctx.fillStyle = '#f3e3bc'; ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('TIDE & DEPARTURES', 590, 280);
  ctx.font = '15px Georgia, serif';
  ctx.fillText('TIDE 05:40 — FLOODS', 590, 308);
  ctx.fillStyle = flags.tramReady ? '#9fe8c0' : '#ffd98a';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(flags.tramReady ? 'No 9 — COMING · ROAD CLEAR' : 'No 9 DAWN: CHARTERED', 590, 336);
  ctx.fillStyle = 'rgba(243,227,188,0.8)'; ctx.font = 'italic 13.5px Georgia, serif';
  ctx.fillText('please hurry — everyone', 590, 362);
  ctx.textAlign = 'left';
  // stranded harbour folk with suitcases, waiting under the canopy edge
  const folk = [
    [742, '#31556b', '#e3c39c', 1.0], [798, '#8c3b54', '#a96a42', 0.94],
    [852, '#2e6b6e', '#7a4a2e', 1.05], [902, '#6e5238', '#e8b08a', 0.9],
  ];
  folk.forEach(([x, coat, skin, s], i) => {
    const breathe = Math.sin(t * 1.3 + i * 1.7) * 1.6;
    ctx.fillStyle = 'rgba(2,10,16,0.42)';
    ctx.beginPath(); ctx.ellipse(x, 496, 26 * s, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = coat;
    ctx.beginPath();
    ctx.moveTo(x - 19 * s, 492); ctx.lineTo(x - 14 * s, 402 + breathe);
    ctx.lineTo(x + 14 * s, 402 + breathe); ctx.lineTo(x + 19 * s, 492);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(x, 386 + breathe, 13.5 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i % 2 ? '#33241a' : '#e07b39'; // hats and headscarves
    ctx.beginPath(); ctx.ellipse(x, 376 + breathe, 16 * s, 6, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillRect(x - 16 * s, 374 + breathe, 32 * s, 4.5);
    crate(ctx, x + 16 * s, 458, 34, 32, i === 1 ? 'HOME' : '');
  });
  // luggage trolley: cases, birdcage, trombone
  ctx.strokeStyle = '#39434c'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(566, 512); ctx.lineTo(742, 512); ctx.stroke();
  for (const wx of [592, 716]) {
    ctx.beginPath(); ctx.arc(wx, 528, 15, 0, Math.PI * 2); ctx.stroke();
  }
  crate(ctx, 580, 452, 74, 58, 'CASES'); crate(ctx, 658, 466, 62, 44);
  ctx.strokeStyle = '#c8a878'; ctx.lineWidth = 2.4; // birdcage
  ctx.beginPath(); ctx.arc(700, 438, 22, Math.PI, Math.PI * 2); ctx.stroke();
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(700 + i * 9, 416 + Math.abs(i) * 4); ctx.lineTo(700 + i * 9, 462); ctx.stroke();
  }
  ctx.fillStyle = '#e4573d';
  ctx.beginPath(); ctx.arc(700, 446, 6, 0, Math.PI * 2); ctx.fill();
  // lost-property crate with the oilskin gloves on top
  crate(ctx, 96, 462, 150, 68, 'LOST PROPERTY');
  crate(ctx, 118, 424, 104, 44);
  if (!flags.glovesTaken) {
    glow(ctx, 170, 424, 44, '255,214,120', 0.5);
    ctx.fillStyle = '#d9a441';
    for (const dx of [-16, 14]) {
      ctx.beginPath(); ctx.ellipse(170 + dx, 420, 13, 18, dx * 0.012, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(170 + dx - 11, 430, 22, 12);
    }
    ctx.fillStyle = '#b9822e'; ctx.fillRect(143, 438, 54, 7);
  }
  // points lever and signal disc gantry, right
  ctx.fillStyle = '#2b1d12'; ctx.fillRect(1046, 286, 14, 206);
  ctx.fillRect(1006, 282, 96, 10);
  const discGreen = !!flags.pointsSet;
  glow(ctx, 1054, 246, 62, discGreen ? '120,235,170' : '255,120,90', 0.5);
  ctx.fillStyle = discGreen ? '#3d9a6e' : '#c94a38';
  ctx.beginPath(); ctx.arc(1054, 246, 36, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#f3e3bc'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#f6ecd4';
  ctx.beginPath(); ctx.arc(1054, 246, 9, 0, Math.PI * 2); ctx.fill();
  signBoard(ctx, 966, 146, 176, discGreen ? 'ROAD CLEAR' : 'ROAD NOT SET', 'harbour points');
  ctx.fillStyle = '#22282e'; ctx.fillRect(976, 470, 104, 34); // lever frame
  ctx.fillStyle = '#39434c'; ctx.fillRect(976, 470, 104, 9);
  const thrown = discGreen ? 30 : -26;
  ctx.strokeStyle = '#c8ccd2'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(1028, 478); ctx.lineTo(1028 + thrown, 398); ctx.stroke();
  ctx.fillStyle = discGreen ? '#3d9a6e' : '#c94a38';
  ctx.beginPath(); ctx.arc(1028 + thrown, 390, 15, 0, Math.PI * 2); ctx.fill();
  if (discGreen) { // the iron pin, locked home
    ctx.fillStyle = '#e8b64c'; ctx.fillRect(1018, 452, 20, 9);
  }
  lanternString(ctx, 520, 96, 940, 84, 36, 5, t, 103);
  barrel(ctx, 430, 522); crate(ctx, 884, 500, 58, 44, 'MAIL');
  // exit signs: canal steps west, pump house east
  ctx.fillStyle = '#f3e3bc'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('← CANAL', 58, 366);
  ctx.fillText('PUMP HOUSE →', 1206, 346);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#2b1d12'; ctx.fillRect(1232, 360, 48, 140);
  ctx.fillStyle = '#4a3220'; ctx.fillRect(1240, 372, 40, 128);
  glow(ctx, 1252, 430, 30, '255,214,120', 0.4);
  rain(ctx, t, 0.9);
  vignette(ctx);
}

function paintPump(ctx, t, flags) {
  // Inside Pump House No.2: boiler, steam valve, and the sump below.
  const g = ctx.createLinearGradient(0, SCENE_TOP, 0, SCENE_BOTTOM);
  g.addColorStop(0, '#1d3038'); g.addColorStop(0.55, '#27404c'); g.addColorStop(1, '#14262e');
  ctx.fillStyle = g; ctx.fillRect(0, SCENE_TOP, VIEW_W, SCENE_BOTTOM - SCENE_TOP);
  ctx.strokeStyle = 'rgba(8,20,26,0.55)'; ctx.lineWidth = 2; // brick courses
  for (let y = 86; y < 500; y += 30) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_W, y); ctx.stroke();
  }
  // round window high in the wall, rain and moon beyond
  ctx.save();
  ctx.beginPath(); ctx.arc(660, 112, 40, 0, Math.PI * 2); ctx.clip();
  sky(ctx, '#0a2233', '#16424f', '#1d5258');
  ctx.fillStyle = '#f2ecd4';
  ctx.beginPath(); ctx.arc(680, 96, 12, 0, Math.PI * 2); ctx.fill();
  rain(ctx, t, 0.8);
  ctx.restore();
  ctx.strokeStyle = '#2b1d12'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(660, 112, 40, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(620, 112); ctx.lineTo(700, 112);
  ctx.moveTo(660, 72); ctx.lineTo(660, 152); ctx.stroke();
  // overhead pipes with elbows, lagged in sacking
  for (const [py, col] of [[150, '#57636e'], [196, '#6b7a82']]) {
    ctx.fillStyle = col; ctx.fillRect(400, py, 660, 26);
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(400, py, 660, 6);
    ctx.fillStyle = '#39434c';
    for (let x = 448; x < 1040; x += 118) ctx.fillRect(x, py - 3, 14, 32);
  }
  ctx.fillStyle = '#57636e'; ctx.fillRect(1028, 150, 30, 190); // drop pipe to valve
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(1028, 150, 7, 190);
  // the great boiler, left: rivets, firebox glow, chimney pipe
  const bg = ctx.createLinearGradient(110, 0, 390, 0);
  bg.addColorStop(0, '#39434c'); bg.addColorStop(0.4, '#57636e'); bg.addColorStop(1, '#2c343c');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(116, 500); ctx.lineTo(116, 320);
  ctx.quadraticCurveTo(116, 252, 250, 252);
  ctx.quadraticCurveTo(384, 252, 384, 320); ctx.lineTo(384, 500);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#1c2126'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#39434c'; ctx.fillRect(226, 128, 48, 132); // chimney
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fillRect(226, 128, 10, 132);
  ctx.fillStyle = '#c8ccd2';
  for (let i = 0; i < 9; i++) { // rivet rows
    ctx.beginPath(); ctx.arc(140 + i * 28, 330, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(140 + i * 28, 470, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  const fire = 0.8 + Math.sin(t * 6.3) * 0.2;
  glow(ctx, 250, 428, 110, '255,150,70', 0.55 * fire);
  ctx.fillStyle = '#1c1410'; ctx.fillRect(196, 386, 108, 88); // firebox door
  ctx.fillStyle = `rgba(255,${140 + Math.floor(fire * 40)},60,0.95)`;
  ctx.fillRect(208, 398, 84, 64);
  ctx.fillStyle = '#7a2e14';
  for (let i = 0; i < 4; i++) ctx.fillRect(214 + i * 20, 428 - (i % 2) * 12, 13, 34);
  ctx.strokeStyle = '#39434c'; ctx.lineWidth = 5; ctx.strokeRect(196, 386, 108, 88);
  signBoard(ctx, 158, 282, 184, 'PUMP HOUSE', 'No 2 · mind the steam');
  // pressure gauge on the wall
  glow(ctx, 493, 291, 58, '255,214,130', 0.32);
  ctx.fillStyle = '#f0e2c0';
  ctx.beginPath(); ctx.arc(493, 291, 46, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 6; ctx.stroke();
  ctx.strokeStyle = '#c94a38'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(493, 291, 37, -0.5, 0.35); ctx.stroke();
  const needle = flags.valveTurned ? 0.5 : 2.25 + Math.sin(t * 9) * 0.06;
  ctx.strokeStyle = '#33241a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(493, 291);
  ctx.lineTo(493 + Math.cos(needle - Math.PI / 2) * 34, 291 + Math.sin(needle - Math.PI / 2) * 34);
  ctx.stroke();
  ctx.fillStyle = '#33241a'; ctx.font = 'bold 12px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(flags.valveTurned ? 'EASY' : 'ENOUGH', 493, 322);
  ctx.textAlign = 'left';
  // chalk diagram board: VALVE -> SUMP -> PIN -> POINTS
  ctx.fillStyle = '#20363a'; ctx.fillRect(560, 250, 210, 140);
  ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 5; ctx.strokeRect(560, 250, 210, 140);
  ctx.fillStyle = '#f6ecd4'; ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('VALVE → SUMP', 665, 292);
  ctx.fillText('PIN → POINTS', 665, 322);
  ctx.font = 'italic 13.5px Georgia, serif'; ctx.fillStyle = 'rgba(246,236,212,0.85)';
  ctx.fillText('she comes home this way', 665, 352);
  ctx.strokeStyle = 'rgba(246,236,212,0.8)'; ctx.lineWidth = 2.4; // chalk tram
  ctx.strokeRect(622, 356, 86, 22);
  ctx.beginPath(); ctx.arc(642, 382, 6, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(688, 382, 6, 0, Math.PI * 2); ctx.stroke();
  ctx.textAlign = 'left';
  // steam valve wheel, right: hiss and steam until turned
  ctx.fillStyle = '#39434c'; ctx.fillRect(856, 420, 50, 82); // valve body
  ctx.fillStyle = '#57636e'; ctx.fillRect(868, 372, 26, 54);
  const wheelA = flags.valveTurned ? 0.9 : Math.sin(t * 1.8) * 0.03;
  glow(ctx, 881, 362, 84, '255,190,110', 0.34);
  ctx.strokeStyle = '#c94a38'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.arc(881, 362, 56, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 8; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const a = wheelA + i * Math.PI / 2 + 0.4;
    ctx.beginPath(); ctx.moveTo(881, 362);
    ctx.lineTo(881 + Math.cos(a) * 54, 362 + Math.sin(a) * 54); ctx.stroke();
  }
  ctx.fillStyle = '#8a2e20';
  ctx.beginPath(); ctx.arc(881, 362, 13, 0, Math.PI * 2); ctx.fill();
  if (!flags.valveTurned) { // escaping steam, animated puffs
    for (let i = 0; i < 7; i++) {
      const u = (t * 0.55 + i / 7) % 1;
      ctx.fillStyle = `rgba(230,242,245,${0.4 * (1 - u)})`;
      ctx.beginPath();
      ctx.ellipse(920 + u * 90, 420 - u * 130, 12 + u * 30, 9 + u * 20, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  signBoard(ctx, 792, 244, 178, 'STEAM VALVE', flags.valveTurned ? 'turned · sump draining' : 'gloves on, conductor');
  // stone floor, puddles, and the sump grate
  floodedGround(ctx, 500, t, '#1a323e');
  ctx.strokeStyle = 'rgba(140,190,200,0.16)'; ctx.lineWidth = 2;
  for (let x = 60; x < VIEW_W; x += 120) {
    ctx.beginPath(); ctx.moveTo(x, 502); ctx.lineTo(x - 30, 592); ctx.stroke();
  }
  ctx.fillStyle = '#101e26';
  ctx.beginPath(); ctx.ellipse(620, 530, 158, 36, 0, 0, Math.PI * 2); ctx.fill();
  if (!flags.sumpDrained) {
    ctx.fillStyle = '#1d4a5c';
    ctx.beginPath(); ctx.ellipse(620, 526, 146, 30, 0, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = `rgba(190,230,240,${0.12 + (i % 3) * 0.05})`;
      ctx.fillRect(520 + i * 36 + Math.sin(t * 2 + i) * 5, 518 + (i % 3) * 9, 30, 2.6);
    }
  } else {
    ctx.fillStyle = '#3a2f24'; // drained silt
    ctx.beginPath(); ctx.ellipse(620, 528, 146, 30, 0, 0, Math.PI * 2); ctx.fill();
    if (!flags.pinTaken) {
      const glint = 0.6 + Math.sin(t * 4.4) * 0.4;
      glow(ctx, 648, 528, 40, '255,224,150', 0.65 * glint);
      ctx.strokeStyle = '#c8ccd2'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(622, 536); ctx.lineTo(674, 520); ctx.stroke();
      ctx.fillStyle = '#9aa4a8';
      ctx.beginPath(); ctx.arc(620, 537, 9, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.strokeStyle = '#39434c'; ctx.lineWidth = 6; // grate bars
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath(); ctx.moveTo(620 + i * 42, 498); ctx.lineTo(620 + i * 42, 560); ctx.stroke();
  }
  ctx.beginPath(); ctx.ellipse(620, 530, 158, 36, 0, 0, Math.PI * 2); ctx.stroke();
  // pump-keeper toolbox and spare gear
  ctx.fillStyle = '#a83a2c'; ctx.fillRect(1016, 470, 150, 58);
  ctx.fillStyle = '#c94a38'; ctx.fillRect(1016, 470, 150, 14);
  ctx.strokeStyle = '#5c241c'; ctx.lineWidth = 4; ctx.strokeRect(1016, 470, 150, 58);
  ctx.strokeStyle = '#39434c'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(1091, 470, 26, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#f3e3bc'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('DIPLOMACY', 1091, 506); ctx.textAlign = 'left';
  ctx.strokeStyle = '#57636e'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(1186, 520, 30, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    ctx.beginPath(); ctx.moveTo(1186, 520);
    ctx.lineTo(1186 + Math.cos(a) * 28, 520 + Math.sin(a) * 28); ctx.stroke();
  }
  // hanging lamp and exit sign
  const sway = Math.sin(t * 0.9) * 10;
  ctx.strokeStyle = '#1c2126'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(430, SCENE_TOP); ctx.lineTo(430 + sway, 150); ctx.stroke();
  lantern(ctx, 430 + sway, 168, 16, '#ffd98a', t, 7);
  crate(ctx, 836, 512, 60, 46, 'COAL'); barrel(ctx, 80, 534);
  ctx.fillStyle = '#f3e3bc'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('← PLATFORM', 66, 366);
  ctx.textAlign = 'left';
  rain(ctx, t, 0.18);
  vignette(ctx);
}

function paintYard(ctx, t, flags) {
  // Noor's bellfounder's yard: forge glow, the silent dawn bell in its
  // timber frame, a steaming quench trough, and the floodgate to the east.
  sky(ctx, '#0a2436', '#14404e', '#2a5a52', 0.18);
  moonAndStars(ctx, t, 41);
  rooftopRow(ctx, 322, '#0d2c3c', 43, 100, 200);
  litWindows(ctx, 53, 180, 300, 32, '255,176,102');
  floodedGround(ctx, 472, t, '#17323a');
  // foundry shed, left: open front, forge fire breathing inside
  ctx.fillStyle = '#33231a'; ctx.fillRect(44, 300, 276, 180);
  for (let i = 0; i < 7; i++) { // pitched tile roof
    ctx.fillStyle = i % 2 ? '#8c3b2e' : '#a84a38';
    ctx.beginPath();
    ctx.moveTo(28 + i * 44, 302); ctx.lineTo(72 + i * 44, 302);
    ctx.lineTo(58 + i * 44, 258); ctx.lineTo(44 + i * 44, 258); ctx.closePath(); ctx.fill();
  }
  const fire = 0.82 + Math.sin(t * 5.7) * 0.18;
  glow(ctx, 182, 392, 190, '255,150,70', 0.5 * fire);
  ctx.fillStyle = '#f7c873'; ctx.fillRect(68, 330, 228, 118); // lit foundry mouth
  ctx.fillStyle = '#1c1410'; ctx.fillRect(116, 372, 132, 76); // forge hearth
  ctx.fillStyle = `rgba(255,${138 + Math.floor(fire * 44)},58,0.96)`;
  ctx.fillRect(128, 384, 108, 54);
  ctx.fillStyle = '#7a2e14';
  for (let i = 0; i < 5; i++) ctx.fillRect(136 + i * 20, 412 - (i % 2) * 14, 13, 26);
  // sparks rising from the hearth
  for (let i = 0; i < 12; i++) {
    const u = (t * 0.34 + i / 12) % 1;
    ctx.fillStyle = `rgba(255,196,110,${0.85 * (1 - u)})`;
    ctx.fillRect(140 + ((i * 37) % 90) + Math.sin(t * 3 + i) * 6, 384 - u * 96, 3, 3);
  }
  // chimney with drifting smoke
  ctx.fillStyle = '#4a3220'; ctx.fillRect(252, 176, 34, 96);
  for (let i = 0; i < 5; i++) {
    const u = (t * 0.16 + i / 5) % 1;
    ctx.fillStyle = `rgba(200,214,218,${0.20 * (1 - u)})`;
    ctx.beginPath();
    ctx.ellipse(269 + u * 60, 168 - u * 74, 14 + u * 30, 9 + u * 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  signBoard(ctx, 66, 206, 232, 'NOOR & DAUGHTER', 'bells cast · mended · rung');
  // bell moulds and clay cores, centre-left
  for (const [mx, s, col] of [[368, 1, '#a87e52'], [436, 0.8, '#966e42'], [492, 0.62, '#b07a4a']]) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(mx - 34 * s, 448); ctx.quadraticCurveTo(mx - 30 * s, 372 * s + 76, mx, 356 * s + 92);
    ctx.quadraticCurveTo(mx + 30 * s, 372 * s + 76, mx + 34 * s, 448);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(40,24,12,0.7)'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = '#f0e2c0'; ctx.font = 'bold 11px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(s === 1 ? 'HARBOUR·9' : s > 0.7 ? 'MARKET' : 'FOR WREN', mx, 428);
    ctx.textAlign = 'left';
  }
  // quench trough, steaming, clapper glinting until fished out
  ctx.fillStyle = '#39434c'; ctx.fillRect(392, 492, 232, 44);
  ctx.fillStyle = '#57636e'; ctx.fillRect(392, 492, 232, 10);
  ctx.fillStyle = '#1d4a5c'; ctx.fillRect(402, 496, 212, 8);
  for (let i = 0; i < 8; i++) {
    const u = (t * 0.42 + i / 8) % 1;
    ctx.fillStyle = `rgba(230,242,245,${0.34 * (1 - u)})`;
    ctx.beginPath();
    ctx.ellipse(430 + i * 24 + Math.sin(t * 2 + i * 1.6) * 7, 492 - u * 66, 11 + u * 17, 8 + u * 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (!flags.clapperTaken) {
    const glint = 0.6 + Math.sin(t * 4.2) * 0.4;
    glow(ctx, 508, 500, 42, '255,214,120', 0.65 * glint);
    ctx.fillStyle = '#c9862e';
    ctx.beginPath(); ctx.ellipse(508, 500, 13, 6, 0.3, 0, Math.PI * 2); ctx.fill();
  }
  // the great dawn bell in its timber A-frame, centre-right
  ctx.strokeStyle = '#2b1d12'; ctx.lineWidth = 16; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(748, 478); ctx.lineTo(812, 212); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(984, 478); ctx.lineTo(920, 212); ctx.stroke();
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(768, 218); ctx.lineTo(964, 218); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(760, 392); ctx.lineTo(972, 392); ctx.stroke();
  const sway = flags.bellHung ? Math.sin(t * 1.1) * 0.018 : 0;
  ctx.save(); ctx.translate(866, 224); ctx.rotate(sway);
  if (flags.bellHung) glow(ctx, 0, 118, 170, '255,205,120', 0.42);
  const bellGrad = ctx.createLinearGradient(-96, 0, 96, 0);
  bellGrad.addColorStop(0, '#6e5a26'); bellGrad.addColorStop(0.38, flags.bellHung ? '#e8b64c' : '#b8923e');
  bellGrad.addColorStop(0.62, '#8a6f30'); bellGrad.addColorStop(1, '#57451e');
  ctx.fillStyle = bellGrad;
  ctx.beginPath();
  ctx.moveTo(-34, 6); ctx.quadraticCurveTo(-58, 66, -66, 148);
  ctx.quadraticCurveTo(-70, 188, -96, 206); ctx.lineTo(96, 206);
  ctx.quadraticCurveTo(70, 188, 66, 148);
  ctx.quadraticCurveTo(58, 66, 34, 6); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(60,42,14,0.8)'; ctx.lineWidth = 3.4; ctx.stroke();
  ctx.fillStyle = 'rgba(255,240,200,0.35)'; ctx.fillRect(-52, 40, 13, 140); // sheen
  ctx.strokeStyle = 'rgba(90,64,20,0.75)'; ctx.lineWidth = 4;
  for (const ry of [74, 128, 182]) {
    ctx.beginPath(); ctx.moveTo(-64 + (ry - 74) * 0.16, ry);
    ctx.quadraticCurveTo(0, ry + 13, 64 - (ry - 74) * 0.16, ry); ctx.stroke();
  }
  ctx.fillStyle = '#4a3410'; ctx.font = 'bold 19px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('DAWN · No 9', 0, 112); ctx.textAlign = 'left';
  if (flags.bellHung) { // the brass clapper, home again
    ctx.strokeStyle = '#39434c'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(0, 150); ctx.lineTo(0, 216); ctx.stroke();
    ctx.fillStyle = '#c9862e';
    ctx.beginPath(); ctx.arc(0, 226, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath(); ctx.arc(-5, 220, 6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // bell-rope from the frame, coiled at its foot
  ctx.strokeStyle = '#c8a878'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(940, 224); ctx.quadraticCurveTo(954, 360, 706, 498); ctx.stroke();
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.ellipse(708, 516 - i * 9, 44 - i * 9, 11, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // floodgate and channel, east: stone gate, great wheel, waiting water
  ctx.fillStyle = '#22404e'; ctx.fillRect(1006, 452, 274, 114); // channel bed
  if (flags.floodgateFree) { // water shouldering through
    const wg = ctx.createLinearGradient(0, 470, 0, 566);
    wg.addColorStop(0, '#25606a'); wg.addColorStop(1, '#123a4a');
    ctx.fillStyle = wg; ctx.fillRect(1006, 472, 274, 94);
    for (let i = 0; i < 16; i++) {
      const x = 1014 + ((i * 53 + t * 130) % 252), y = 484 + (i % 5) * 17;
      ctx.fillStyle = `rgba(220,242,248,${0.35 + (i % 3) * 0.14})`;
      ctx.fillRect(x, y, 30, 3.4);
    }
  } else {
    ctx.fillStyle = 'rgba(140,190,200,0.16)';
    for (let i = 0; i < 8; i++) ctx.fillRect(1024 + i * 30, 528 + (i % 3) * 12, 20, 2.6);
  }
  ctx.fillStyle = '#2c4a56'; ctx.fillRect(1036, 300, 188, 176); // gate housing
  ctx.strokeStyle = 'rgba(10,26,34,0.6)'; ctx.lineWidth = 2;
  for (let y = 330; y < 476; y += 30) {
    ctx.beginPath(); ctx.moveTo(1036, y); ctx.lineTo(1224, y); ctx.stroke();
  }
  ctx.fillStyle = flags.floodgateFree ? '#3d6474' : '#4a3220'; // gate leaf, raised when free
  ctx.fillRect(1064, flags.floodgateFree ? 318 : 392, 132, 84);
  ctx.strokeStyle = '#2b1d12'; ctx.lineWidth = 4;
  ctx.strokeRect(1064, flags.floodgateFree ? 318 : 392, 132, 84);
  const wheelA = flags.floodgateFree ? 0.8 : flags.floodgateOiled ? 0.24 : 0;
  glow(ctx, 1130, 402, 84, '255,190,110', flags.floodgateFree ? 0.42 : 0.24);
  ctx.strokeStyle = flags.floodgateFree ? '#3d9a6e' : '#8c4a34'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.arc(1130, 402, 54, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 8; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const a = wheelA + i * Math.PI / 2 + 0.4;
    ctx.beginPath(); ctx.moveTo(1130, 402);
    ctx.lineTo(1130 + Math.cos(a) * 52, 402 + Math.sin(a) * 52); ctx.stroke();
  }
  ctx.fillStyle = '#39434c';
  ctx.beginPath(); ctx.arc(1130, 402, 13, 0, Math.PI * 2); ctx.fill();
  signBoard(ctx, 1032, 228, 196, 'FLOODGATE', flags.floodgateFree ? 'free · river, take the road' : 'oil, then wrench');
  signBoard(ctx, 492, 214, 252, 'BELLFOUNDER YARD', 'the dawn bell sleeps here');
  lanternString(ctx, 330, 150, 760, 116, 52, 6, t, 107);
  lantern(ctx, 700, 330, 15, '#ffd98a', t, 8);
  crate(ctx, 648, 506, 58, 46, 'BRONZE'); barrel(ctx, 352, 534);
  ctx.fillStyle = '#f3e3bc'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('← CANAL STEPS', 74, 366); ctx.textAlign = 'left';
  rain(ctx, t, 0.75);
  vignette(ctx);
}

const PAINTERS = {
  market: paintMarket,
  depot: paintDepot,
  cart: paintCart,
  canal: paintCanal,
  tower: paintTower,
  tram: paintTramInterior,
  harbour: paintHarbour,
  pump: paintPump,
  yard: paintYard,
};

export function paintScene(ctx, sceneId, t, flags) {
  PAINTERS[sceneId](ctx, t, flags);
}

export { paintTramSide, lantern, glow as paintGlow, rain as paintRain, sky as paintSky };
