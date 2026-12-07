// actors.js — every person in Brinewick, drawn from shapes so each reads
// by silhouette: Wren's coral scarf, Mama Ilo's apron, Pip's goggles,
// Old Sef's oilskin and beard, Inspector Vale's grey uniform and clipboard,
// Yara's orange headscarf, braids and signal flag, Noor's copper headwrap,
// leather founder's apron and hammer.

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function shadow(ctx, x, y, w) {
  ctx.save();
  ctx.fillStyle = 'rgba(2,10,16,0.42)';
  ctx.beginPath(); ctx.ellipse(x, y + 4, w, w * 0.22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Wren, apprentice conductor. walkPhase 0..1 drives legs, bob and scarf.
export function drawWren(ctx, x, y, scale, facing, walkPhase, moving, t) {
  const s = scale;
  const bob = moving ? Math.abs(Math.sin(walkPhase * Math.PI * 2)) * 4 * s : Math.sin(t * 1.6) * 1.2 * s;
  const swing = moving ? Math.sin(walkPhase * Math.PI * 2) * 13 * s : 0;
  shadow(ctx, x, y, 30 * s);
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing * s, s);
  // legs and boots
  ctx.strokeStyle = '#24303e'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -52); ctx.lineTo(-4 + swing, -6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -52); ctx.lineTo(6 - swing, -6); ctx.stroke();
  ctx.fillStyle = '#17120e';
  ctx.fillRect(-11 + swing, -9, 15, 7); ctx.fillRect(-1 - swing, -9, 15, 7);
  // teal conductor coat with brass buttons
  const coat = ctx.createLinearGradient(0, -118, 0, -44);
  coat.addColorStop(0, '#1f6f74'); coat.addColorStop(1, '#123f4a');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-17, -116); ctx.lineTo(17, -116); ctx.lineTo(21, -46);
  ctx.quadraticCurveTo(0, -38, -21, -46); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8b64c';
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(6, -102 + i * 17, 2.6, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,214,140,0.20)'; ctx.fillRect(-17, -116, 5, 68);
  // satchel
  ctx.fillStyle = '#7a4a2b'; roundedRect(ctx, -27, -82, 19, 24, 4); ctx.fill();
  ctx.fillStyle = '#96603a'; roundedRect(ctx, -27, -82, 19, 9, 4); ctx.fill();
  ctx.strokeStyle = '#5c3620'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-16, -80); ctx.lineTo(12, -112); ctx.stroke();
  // arms
  ctx.strokeStyle = '#17555e'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(-14, -108); ctx.lineTo(-20 - swing * 0.6, -66); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(15, -108); ctx.lineTo(21 + swing * 0.6, -66); ctx.stroke();
  ctx.fillStyle = '#e8b08a';
  ctx.beginPath(); ctx.arc(-20 - swing * 0.6, -63, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(21 + swing * 0.6, -63, 5, 0, Math.PI * 2); ctx.fill();
  // coral scarf, fluttering behind
  const flutter = Math.sin(t * 5 + walkPhase * 9) * (moving ? 5 : 2);
  ctx.fillStyle = '#e4573d';
  ctx.beginPath();
  ctx.moveTo(-4, -122); ctx.quadraticCurveTo(-30, -116 + flutter, -40, -96 + flutter);
  ctx.quadraticCurveTo(-24, -92, -10, -104); ctx.closePath(); ctx.fill();
  roundedRect(ctx, -13, -128, 27, 11, 5); ctx.fill();
  ctx.fillStyle = '#c7432d'; roundedRect(ctx, 4, -120, 9, 24, 4); ctx.fill();
  // head, hair, conductor cap
  ctx.fillStyle = '#e8b08a';
  ctx.beginPath(); ctx.arc(1, -140, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2418';
  ctx.beginPath(); ctx.arc(-4, -144, 14, Math.PI * 0.7, Math.PI * 1.85); ctx.fill();
  ctx.fillRect(-17, -146, 8, 30);
  ctx.fillStyle = '#123f4a';
  ctx.beginPath(); ctx.ellipse(1, -153, 17, 8, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(-16, -155, 34, 5);
  ctx.fillStyle = '#0c2a33'; ctx.beginPath(); ctx.ellipse(15, -149, 10, 3.4, 0.12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8b64c'; ctx.beginPath(); ctx.arc(1, -156, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#221610';
  ctx.beginPath(); ctx.arc(8, -140, 2.1, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#a86a4a'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(9, -133, 4.5, 0.25, 1.5); ctx.stroke();
  ctx.restore();
}

const NPC_LOOKS = {
  mama:  { skin:'#a96a42', hair:'#241611', body:'#8c3b54', apron:'#f0dfC2', h:1.0 },
  pip:   { skin:'#e8b08a', hair:'#5a3418', body:'#c96a2e', apron:null, h:0.72 },
  sef:   { skin:'#c98d5f', hair:'#cfd4d2', body:'#b98a1e', apron:null, h:1.06 },
  vale:  { skin:'#e3c39c', hair:'#4a4a52', body:'#4c5563', apron:null, h:1.04 },
  yara:  { skin:'#7a4a2e', hair:'#1c120c', body:'#5e3a6e', apron:null, h:1.02 },
  noor:  { skin:'#6e3f24', hair:'#160d08', body:'#7a3b2e', apron:'#5c4028', h:1.05 },
};

export function drawNpc(ctx, kind, x, y, scale, facing, t) {
  const look = NPC_LOOKS[kind];
  const s = scale * look.h;
  const breathe = Math.sin(t * 1.4 + x * 0.01) * 1.4 * s;
  shadow(ctx, x, y, 30 * s);
  ctx.save();
  ctx.translate(x, y - breathe);
  ctx.scale(facing * s, s);
  ctx.strokeStyle = '#222a33'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-5, -50); ctx.lineTo(-6, -6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(7, -50); ctx.lineTo(8, -6); ctx.stroke();
  ctx.fillStyle = '#14100c'; ctx.fillRect(-13, -9, 15, 7); ctx.fillRect(1, -9, 15, 7);
  const wide = kind === 'mama' ? 25 : 18;
  const bodyGrad = ctx.createLinearGradient(0, -118, 0, -42);
  bodyGrad.addColorStop(0, look.body); bodyGrad.addColorStop(1, '#101c26');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-wide + 4, -114); ctx.lineTo(wide - 4, -114); ctx.lineTo(wide, -44);
  ctx.quadraticCurveTo(0, -36, -wide, -44); ctx.closePath(); ctx.fill();
  if (look.apron) {
    ctx.fillStyle = look.apron;
    ctx.beginPath(); ctx.moveTo(-13, -104); ctx.lineTo(13, -104); ctx.lineTo(17, -46);
    ctx.quadraticCurveTo(0, -40, -17, -46); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(140,59,84,0.35)'; ctx.fillRect(-13, -78, 26, 4);
  }
  ctx.strokeStyle = look.body; ctx.lineWidth = 10;
  const armSwing = kind === 'mama' ? Math.sin(t * 2.2) * 4 : 0;
  ctx.beginPath(); ctx.moveTo(-wide + 6, -106); ctx.lineTo(-wide - 3, -64 + armSwing); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(wide - 6, -106); ctx.lineTo(wide + 3, -64 - armSwing); ctx.stroke();
  ctx.fillStyle = look.skin;
  ctx.beginPath(); ctx.arc(-wide - 3, -61 + armSwing, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(wide + 3, -61 - armSwing, 5, 0, Math.PI * 2); ctx.fill();
  if (kind === 'vale') { // clipboard held like a shield
    ctx.fillStyle = '#8a6a44'; roundedRect(ctx, 8, -96, 24, 32, 3); ctx.fill();
    ctx.fillStyle = '#efe6d0'; roundedRect(ctx, 11, -93, 18, 26, 2); ctx.fill();
    ctx.strokeStyle = '#7a7466'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(14, -86 + i * 6); ctx.lineTo(26, -86 + i * 6); ctx.stroke(); }
  }
  if (kind === 'sef') { // boat hook staff
    ctx.strokeStyle = '#6b4a2c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(26, -150); ctx.lineTo(30, 0); ctx.stroke();
    ctx.strokeStyle = '#9aa4a8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(26, -152, 7, Math.PI * 0.9, Math.PI * 2.1); ctx.stroke();
  }
  if (kind === 'noor') { // founder's hammer, held easy in one hand
    ctx.strokeStyle = '#6b4a2c'; ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.moveTo(wide + 3, -62); ctx.lineTo(wide + 13, -96); ctx.stroke();
    ctx.fillStyle = '#39434c'; roundedRect(ctx, wide + 2, -108, 24, 14, 3); ctx.fill();
    ctx.fillStyle = '#57636e'; roundedRect(ctx, wide + 2, -108, 24, 5, 2); ctx.fill();
    ctx.fillStyle = '#e8b64c'; // brass bangle on the other wrist
    ctx.beginPath(); ctx.arc(-wide - 3, -66, 4.6, 0, Math.PI * 2); ctx.fill();
  }
  if (kind === 'yara') { // signal flag on a short pole, white scarf
    const wave = Math.sin(t * 3.1) * 3;
    ctx.strokeStyle = '#6b4a2c'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(24, -64); ctx.lineTo(30, -118); ctx.stroke();
    ctx.fillStyle = '#3d9a6e';
    ctx.beginPath(); ctx.moveTo(30, -118);
    ctx.quadraticCurveTo(48, -124 + wave, 58, -112 + wave);
    ctx.quadraticCurveTo(44, -104 + wave, 31, -102); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8dcc0'; roundedRect(ctx, -11, -122, 24, 8, 4); ctx.fill();
    ctx.fillRect(3, -115, 7, 13);
  }
  // head
  ctx.fillStyle = look.skin;
  ctx.beginPath(); ctx.arc(1, -138, kind === 'mama' ? 16 : 14.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = look.hair;
  if (kind === 'mama') {
    ctx.beginPath(); ctx.arc(-2, -148, 14, Math.PI * 0.8, Math.PI * 2.05); ctx.fill();
    ctx.beginPath(); ctx.arc(-13, -156, 8, 0, Math.PI * 2); ctx.fill(); // bun
    ctx.fillStyle = '#e8b64c'; ctx.beginPath(); ctx.arc(-13, -156, 3, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'pip') {
    ctx.beginPath(); ctx.arc(0, -146, 13, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2e5e63'; ctx.fillRect(-15, -150, 30, 6);            // cap
    ctx.beginPath(); ctx.ellipse(14, -145, 9, 3, 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 3;                        // goggles pushed up
    ctx.beginPath(); ctx.arc(-6, -152, 6, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(8, -152, 6, 0, Math.PI * 2); ctx.stroke();
  } else if (kind === 'sef') {
    ctx.fillStyle = '#b98a1e';                                             // sou'wester hat
    ctx.beginPath(); ctx.ellipse(0, -150, 21, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -153, 13, 8, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#cfd4d2';                                             // beard
    ctx.beginPath(); ctx.moveTo(-11, -134); ctx.quadraticCurveTo(0, -104, 12, -134);
    ctx.quadraticCurveTo(4, -126, -4, -126); ctx.closePath(); ctx.fill();
  } else if (kind === 'yara') {
    ctx.fillStyle = look.hair;                                             // braids
    ctx.fillRect(-17, -142, 7, 34); ctx.fillRect(11, -142, 7, 30);
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath(); ctx.arc(-13.5, -106, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(14.5, -110, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e07b39';                                             // orange headscarf
    ctx.beginPath(); ctx.arc(0, -146, 15.5, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    ctx.fillRect(-15.5, -150, 31, 7);
    ctx.beginPath(); ctx.moveTo(-14, -148); ctx.lineTo(-22, -128); ctx.lineTo(-9, -140); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f6d186'; ctx.beginPath(); ctx.arc(6, -154, 2.6, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'noor') {
    ctx.fillStyle = look.hair;                                             // hair under the wrap
    ctx.fillRect(-16, -140, 6, 26); ctx.fillRect(11, -140, 6, 22);
    ctx.fillStyle = '#c96a2e';                                             // copper headwrap
    ctx.beginPath(); ctx.arc(0, -147, 16, Math.PI * 0.92, Math.PI * 2.08); ctx.fill();
    ctx.fillRect(-16, -152, 32, 8);
    ctx.beginPath(); ctx.arc(11, -158, 7, 0, Math.PI * 2); ctx.fill();     // wrap knot
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath(); ctx.arc(11, -158, 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(-13, -128, 2.6, 0, Math.PI * 2); ctx.fill();   // earring
  } else if (kind === 'vale') {
    ctx.fillStyle = '#39414d';
    ctx.beginPath(); ctx.ellipse(0, -151, 16, 8, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillRect(-16, -153, 32, 5);
    ctx.beginPath(); ctx.ellipse(14, -148, 10, 3.2, 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c8ccd2'; ctx.beginPath(); ctx.arc(0, -155, 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#1d130c';
  ctx.beginPath(); ctx.arc(7.5, -138, 2, 0, Math.PI * 2); ctx.fill();
  if (kind !== 'sef') {
    ctx.strokeStyle = 'rgba(90,50,30,0.8)'; ctx.lineWidth = 1.8;
    ctx.beginPath();
    if (kind === 'vale') { ctx.moveTo(5, -128); ctx.lineTo(12, -128); }
    else ctx.arc(8, -131, 4.5, 0.25, 1.5);
    ctx.stroke();
  }
  ctx.restore();
}

// Dialogue portrait: a larger bust of the speaker inside a round frame.
export function drawPortrait(ctx, who, cx, cy, r) {
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  const bg = ctx.createRadialGradient(cx, cy - r * 0.4, 6, cx, cy, r * 1.4);
  bg.addColorStop(0, '#2c5a66'); bg.addColorStop(1, '#0d2733');
  ctx.fillStyle = bg; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.translate(cx, cy + r * 1.42);
  const s = (r / 82) * (who === 'pip' ? 1.38 : 1);
  if (who === 'wren') drawWren(ctx, 0, 0, s, 1, 0, false, 1.2);
  else drawNpc(ctx, who, 0, 0, s, 1, 1.2);
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}
