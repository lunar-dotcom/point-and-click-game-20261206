// engine.js — the game itself: walking, smart-cursor interaction, the
// dialogue player, inventory use/combine logic, the chained puzzle arcs
// (lantern -> bun -> fuse; token -> key -> tower; stub -> crank; gloves ->
// steam valve -> sump pin -> harbour points -> green flag; wake the tram;
// secret: promise Noor -> clapper -> dawn bell + floodgate -> song), the
// journal objectives, the hint system (X), the fast-travel map (N), the
// achievements tracker (T), and the three endings. Side chain (v4):
// search the drained sump again for Pip's lost tide-glass, polish it with
// the dry rag, and let Yara read the easing flood.

import { HOTSPOTS, NPCS, ITEMS, EXAMINE, dialogueFor, FOLLOWUPS, ACHIEVEMENTS, hintFor } from './story.js';
import { paintScene, SCENE_TOP, SCENE_BOTTOM } from './paint.js';
import { drawWren, drawNpc } from './actors.js';
import {
  drawTopBar, drawInventory, drawDialogue, drawJournal, drawHotspotHints,
  drawToast, drawCursor, drawTitle, drawEnding, inventorySlotAt, dialogueBox,
  drawMap, drawAchievements, drawAchToast, topButtonAt, mapNodeAt,
} from './ui.js';
import { AmbientAudio } from './audio.js';

const EXITS = {
  toDepot:   ['depot', 150, 552], toCart: ['cart', 1140, 552], toCanal: ['canal', 150, 552],
  toMarket:  ['market', 640, 552], toMarket2: ['market', 150, 552], toMarket3: ['market', 1140, 552],
  toDepot2:  ['depot', 1080, 552], toDepot3: ['depot', 620, 556],
  toHarbour: ['harbour', 150, 552], toCanal2: ['canal', 1140, 552],
  toPump:    ['pump', 150, 552], toHarbour2: ['harbour', 1140, 552],
  toYard:    ['yard', 150, 552], toCanalYard: ['canal', 640, 552],
};

// Where fast travel drops Wren in each scene.
const TRAVEL_SPOTS = {
  market: [640, 552], depot: [620, 556], cart: [640, 552], canal: [640, 552],
  tower: [640, 556], tram: [400, 556], harbour: [640, 552], pump: [620, 556],
  yard: [560, 556],
};

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.audio = new AmbientAudio();
    this.mouse = { x: -100, y: -100 };
    this.time = 0;
    this.reset();
    this.mode = 'title'; // title | play | ending
  }

  reset() {
    this.scene = 'market';
    this.flags = {};
    this.inventory = ['whistle', 'notebook'];
    this.selected = null;
    this.player = { x: 640, y: 548, tx: 640, ty: 548, facing: 1, phase: 0, moving: false };
    this.pending = null;      // hotspot to use once Wren arrives
    this.dialogue = null;
    this.journalOpen = false;
    this.mapOpen = false;
    this.achOpen = false;
    this.showLabels = false;
    this.hover = null;
    this.toast = null;
    this.achToast = null;
    this.achievements = [];
    this.visited = ['market'];
    this.hintKey = null;
    this.hintLevel = 0;
    this.ending = null;
    this.keys = new Set();
  }

  has(id) { return this.inventory.includes(id); }
  give(id) { if (!this.has(id)) this.inventory.push(id); }
  take(id) { this.inventory = this.inventory.filter(i => i !== id); if (this.selected === id) this.selected = null; }
  hotspots() { return HOTSPOTS[this.scene]; }
  solvedCount() {
    return ['sawMotor','bunGot','fuseGot','keyGot','towerLoot','stubGot','crankGot','pointsSet','tramReady','tideglassRead','bellReady','ended']
      .filter(f => this.flags[f]).length;
  }

  say(text, seconds = 4.2) { this.toast = { text, until: this.time + seconds }; }

  // Record the current scene as found (for the map + explorer achievement).
  // Called on every scene change, not just per frame, so fast travel never
  // refuses a place Wren has literally just walked into.
  markVisited() {
    if (!this.visited.includes(this.scene)) {
      this.visited.push(this.scene);
      this.checkAchievements();
    }
  }

  // Unlock any achievement whose flag now holds; banner + chime on unlock.
  checkAchievements() {
    if (this.visited.length >= 9) this.flags.visitedAll = true;
    for (const a of ACHIEVEMENTS) {
      if (this.flags[a.flag] && !this.achievements.includes(a.id)) {
        this.achievements.push(a.id);
        this.achToast = { title: a.title, until: this.time + 4.5 };
        this.audio.tone(1046.5, 0.35, 'triangle', 0.06);
        this.audio.tone(1568, 0.45, 'triangle', 0.05, 0.12);
      }
    }
  }

  // Contextual hint (X / 💡 button): nudge first, exact step when re-asked.
  showHint() {
    const h = hintFor(this.flags, id => this.has(id));
    this.hintLevel = h.key === this.hintKey ? Math.min(this.hintLevel + 1, 1) : 0;
    this.hintKey = h.key;
    this.audio.click();
    this.say('💡 Hint: ' + (this.hintLevel === 0 ? h.vague : h.specific) +
      (this.hintLevel === 0 ? ' (press X again for the exact step)' : ''), 6.5);
  }

  // Fast travel from the map: only to places already found on foot.
  travelTo(scene) {
    if (!this.visited.includes(scene)) return false;
    this.mapOpen = false;
    if (scene === this.scene) return true;
    const [x, y] = TRAVEL_SPOTS[scene];
    this.scene = scene;
    this.player.x = x; this.player.y = y; this.player.tx = x; this.player.ty = y;
    this.pending = null;
    this.audio.splash();
    const names = {
      market:'the night market', depot:'the tram depot', cart:"Pip's repair cart",
      canal:'the canal steps', tower:'the signal tower', tram:'tram No.9',
      harbour:'the harbour platform', pump:'Pump House No.2', yard:"the bellfounder's yard",
    };
    this.say('You hurry through the flooded lanes to ' + names[scene] + '.');
    return true;
  }

  // The secret arc completes the moment promise + bell + gate all hold:
  // Noor teaches the floodgate song on the spot.
  checkBellReady() {
    const f = this.flags;
    if (f.bellReady || !f.bellPromise || !f.bellHung || !f.floodgateFree) return;
    f.bellReady = true;
    this.give('song');
    this.audio.bell();
    this.startDialogue([
      ['noor', "Bell hung, gate free, promise kept. Come here, conductor — the floodgate song, as my mother taught me. Sing it at the DAWN lever and the water listens."],
      ['wren', "'Open slow, open true, river take the road for you.' Got it, Noor. At dawn, we ring them home."],
    ], [{ id: 'bye', text: 'Take the floodgate song sheet. 🔔' }]);
    this.checkAchievements();
  }

  startDialogue(lines, choices = [{ id: 'bye', text: 'Continue.' }]) {
    this.dialogue = { lines, choices, index: 0, chars: 0 };
  }

  talkTo(npc) {
    const tree = dialogueFor(npc, this.flags, id => this.has(id));
    if (npc === 'yara') this.flags.yaraMet = true;
    if (npc === 'noor') this.flags.noorMet = true;
    this.startDialogue(tree.lines, tree.choices);
  }

  // ------------------------------------------------------------ update
  update(dt) {
    this.time += dt;
    if (this.dialogue) {
      const line = this.dialogue.lines[this.dialogue.index];
      if (line) this.dialogue.chars = Math.min(line[1].length, this.dialogue.chars + dt * 55);
    }
    if (this.mode === 'play') this.markVisited();
    if (this.mode !== 'play' || this.dialogue || this.journalOpen || this.mapOpen || this.achOpen) return;
    const p = this.player;
    // keyboard walking overrides click-to-walk
    let kx = 0, ky = 0;
    if (this.keys.has('arrowleft') || this.keys.has('a')) kx -= 1;
    if (this.keys.has('arrowright') || this.keys.has('d')) kx += 1;
    if (this.keys.has('arrowup') || this.keys.has('w')) ky -= 1;
    if (this.keys.has('arrowdown') || this.keys.has('s')) ky += 1;
    if (kx || ky) {
      p.tx = p.x + kx * 60; p.ty = p.y + ky * 34;
      this.pending = null;
    }
    const dx = p.tx - p.x, dy = p.ty - p.y;
    const dist = Math.hypot(dx, dy);
    p.moving = dist > 4;
    if (p.moving) {
      const speed = 265 * dt;
      p.x += (dx / dist) * Math.min(speed, dist);
      p.y += (dy / dist) * Math.min(speed, dist);
      if (Math.abs(dx) > 6) p.facing = dx > 0 ? 1 : -1;
      p.phase = (p.phase + dt * 1.9) % 1;
      if (Math.floor(p.phase * 4) !== this.lastStep) {
        this.lastStep = Math.floor(p.phase * 4);
        this.audio.step();
      }
    } else if (this.pending) {
      const action = this.pending;
      this.pending = null;
      this.interact(action.hotspot, action.item);
    }
    p.x = Math.max(50, Math.min(1230, p.x));
    p.y = Math.max(452, Math.min(578, p.y));
    p.tx = Math.max(50, Math.min(1230, p.tx));
    p.ty = Math.max(452, Math.min(578, p.ty));
  }

  // ------------------------------------------------------------ drawing
  draw() {
    const ctx = this.ctx;
    if (this.mode === 'title') { drawTitle(ctx, this, this.time); drawCursor(ctx, this); return; }
    if (this.mode === 'ending') { drawEnding(ctx, this, this.time); drawCursor(ctx, this); return; }
    paintScene(ctx, this.scene, this.time, this.flags);
    // NPCs and Wren, sorted by feet so nearer figures overlap farther ones
    const figures = (NPCS[this.scene] || []).map(n => ({ ...n, npc: true }));
    figures.push({ kind: 'wren', x: this.player.x, y: this.player.y, npc: false });
    figures.sort((a, b) => a.y - b.y);
    for (const f of figures) {
      // Characters read large by silhouette, nearer ones larger still.
      const scale = 0.92 + (f.y - 452) / 126 * 0.38;
      if (f.npc) drawNpc(ctx, f.kind, f.x, f.y, scale, f.facing, this.time);
      else drawWren(ctx, f.x, f.y, scale, this.player.facing, this.player.phase, this.player.moving, this.time);
    }
    drawHotspotHints(ctx, this);
    drawTopBar(ctx, this);
    drawInventory(ctx, this);
    drawToast(ctx, this);
    drawDialogue(ctx, this);
    drawJournal(ctx, this);
    drawMap(ctx, this);
    drawAchievements(ctx, this);
    drawAchToast(ctx, this);
    drawCursor(ctx, this);
  }

  // ------------------------------------------------------------ input
  hotspotAt(x, y) {
    // Smallest matching rect wins, so NPCs beat the scenery behind them.
    let best = null, bestArea = Infinity;
    for (const h of this.hotspots()) {
      const [hx, hy, hw, hh] = h.rect;
      if (x >= hx && x <= hx + hw && y >= hy && y <= hy + hh && hw * hh < bestArea) {
        best = h; bestArea = hw * hh;
      }
    }
    return best;
  }

  onMouseMove(x, y) {
    this.mouse = { x, y };
    this.hover = (this.mode === 'play' && !this.dialogue) ? this.hotspotAt(x, y) : null;
  }

  onClick(x, y, button = 0) {
    this.audio.ensureStarted();
    if (this.mode === 'title') { this.mode = 'play'; this.audio.bell(); this.say('Night Market Row. Mama Ilo is waving you over — click her to talk.'); return; }
    if (this.mode === 'ending') { this.reset(); this.mode = 'title'; return; }
    if (this.mapOpen) {
      const node = mapNodeAt(x, y);
      if (node && this.visited.includes(node.scene)) this.travelTo(node.scene);
      else if (node) { this.audio.refusal(); this.say('You have not found that place yet — walk there first, then the map remembers it.'); }
      else this.mapOpen = false;
      return;
    }
    if (this.achOpen) { this.achOpen = false; return; }
    if (this.journalOpen) { this.journalOpen = false; return; }
    if (this.dialogue) { this.advanceDialogue(x, y); return; }
    const topBtn = topButtonAt(x, y);
    if (topBtn) {
      if (topBtn.id === 'map') { this.mapOpen = true; this.audio.click(); }
      else if (topBtn.id === 'hint') this.showHint();
      else if (topBtn.id === 'ach') { this.achOpen = true; this.audio.click(); }
      else if (topBtn.id === 'journal') { this.journalOpen = true; this.audio.click(); }
      return;
    }

    const slot = inventorySlotAt(x, y);
    if (slot >= 0 && this.inventory[slot]) {
      const id = this.inventory[slot];
      if (button === 2) { this.say(ITEMS[id].examine, 5); return; }
      if (this.selected && this.selected !== id) { this.combine(this.selected, id); return; }
      if (id === 'notebook') { this.journalOpen = true; this.audio.click(); return; }
      if (id === 'whistle' && this.selected !== 'whistle') {
        this.audio.whistle();
        this.say(this.scene === 'depot'
          ? 'You blow the whistle. Inspector Vale winces in regulation time.'
          : 'The whistle rings across the water. Somewhere, a gull salutes.');
        return;
      }
      this.selected = this.selected === id ? null : id;
      this.audio.click();
      return;
    }
    if (y >= SCENE_BOTTOM || y < SCENE_TOP) return;

    const spot = this.hotspotAt(x, y);
    if (button === 2) { // right-click examines, no walking needed
      if (spot) this.examine(spot);
      return;
    }
    if (spot) {
      const [wx, wy] = spot.walk;
      this.player.tx = wx; this.player.ty = wy;
      this.pending = { hotspot: spot, item: this.selected };
      this.selected = null;
    } else {
      this.player.tx = x; this.player.ty = Math.max(452, Math.min(578, y));
      this.pending = null;
    }
  }

  onKey(key, down) {
    const k = key.toLowerCase();
    if (down) this.audio.ensureStarted();
    if (this.mode === 'title' && down && (k === 'enter' || k === ' ')) {
      this.mode = 'play'; this.audio.bell(); return;
    }
    if (this.mode === 'ending' && down && (k === 'r' || k === 'enter')) {
      this.reset(); this.mode = 'title'; return;
    }
    if (down && k === 'm') { this.say(this.audio.toggleMute() ? 'Sound off.' : 'Sound on.'); return; }
    if (this.mode !== 'play') return;
    if (down && (k === 'j' || k === 'i')) { this.journalOpen = !this.journalOpen; this.mapOpen = false; this.achOpen = false; return; }
    if (down && (k === 'n' || k === 'tab')) { this.mapOpen = !this.mapOpen; this.journalOpen = false; this.achOpen = false; this.audio.click(); return; }
    if (down && k === 't') { this.achOpen = !this.achOpen; this.journalOpen = false; this.mapOpen = false; this.audio.click(); return; }
    if (down && (k === 'x' || k === '?')) { if (!this.dialogue) this.showHint(); return; }
    if (down && k === 'h') { this.showLabels = !this.showLabels; return; }
    if (down && k === 'escape') {
      this.journalOpen = false; this.mapOpen = false; this.achOpen = false;
      this.selected = null; this.dialogue = null; return;
    }
    if (this.dialogue && down) {
      if (k === ' ' || k === 'enter') this.advanceDialogue(-1, -1);
      const n = parseInt(k, 10);
      if (n >= 1 && n <= 4) this.chooseDialogue(n - 1);
      return;
    }
    if (['arrowleft','arrowright','arrowup','arrowdown','a','d','w','s'].includes(k)) {
      if (down) this.keys.add(k); else this.keys.delete(k);
    }
    if (down && k === 'e') { // interact with the nearest hotspot
      let best = null, bestDist = 260;
      for (const h of this.hotspots()) {
        const d = Math.hypot(h.walk[0] - this.player.x, h.walk[1] - this.player.y);
        if (d < bestDist) { best = h; bestDist = d; }
      }
      if (best) this.interact(best, this.selected), this.selected = null;
    }
  }

  advanceDialogue(x, y) {
    const d = this.dialogue;
    const line = d.lines[d.index];
    if (line && d.chars < line[1].length) { d.chars = line[1].length; return; }
    if (d.index < d.lines.length - 1) { d.index++; d.chars = 0; this.audio.click(); return; }
    // last line: a click on a choice row picks it
    if (d.choices && y > 0) {
      const { boxY, boxH } = dialogueBox(d);
      for (let i = 0; i < d.choices.length; i++) {
        const cy = boxY + boxH - 8 - (d.choices.length - i) * 34;
        if (y >= cy - 25 && y <= cy + 6 && x > 196) { this.chooseDialogue(i); return; }
      }
    }
    if (!d.choices || d.choices.length === 0) this.dialogue = null;
  }

  chooseDialogue(i) {
    const d = this.dialogue;
    if (!d || !d.choices || !d.choices[i]) return;
    const id = d.choices[i].id;
    this.audio.click();
    if (FOLLOWUPS[id]) {
      const npc = d.lines[0][0] === 'wren' ? 'mama' : d.lines[0][0];
      const tree = dialogueFor(npc, this.flags, x => this.has(x));
      this.startDialogue(FOLLOWUPS[id], tree.choices.filter(c => c.id !== id));
      if (id === 'valeWhistle') this.audio.whistle();
      return;
    }
    this.dialogue = null;
    this.applyChoice(id);
  }

  applyChoice(id) {
    if (id === 'pipTrade') {
      this.take('bun'); this.give('fuse'); this.give('wrench');
      this.flags.fuseGot = true; this.flags.fuseGiven = true;
      this.audio.success();
      this.say('Got the fuse coil and the heavy wrench! Pip is already eating the bun. (+2 items)');
    } else if (id === 'sefTrade') {
      this.take('token'); this.give('key');
      this.flags.keyGot = true;
      this.audio.success();
      this.say('Got the copper key! The signal tower door is in the depot, on the right.');
    } else if (id === 'valeTrade') {
      this.give('crank'); this.flags.crankGot = true;
      this.audio.success();
      this.say('Got the starting crank back! Fit it in the driver\u2019s cab inside No.9.');
    } else if (id === 'yaraFlag') {
      this.give('flag'); this.flags.flagGot = true;
      this.audio.success();
      this.say('Got the green signal flag! Hang it on tram No.9 in the depot.');
    } else if (id === 'pipGlass') {
      this.flags.tideglassAsked = true;
      this.startDialogue([
        ['pip', "Lost? Me? …My tide-glass. Brass storm-glass, crystals in a tube, tells the weather before the harbourmaster's knees do. I was fixing the pump-house gauge and — plop. Straight into the sump."],
        ['wren', "The sump Yara wants drained for her points pin."],
        ['pip', "The very same. Drain it, fish her out, polish the silt off with that dry rag, and Yara will read you the dawn. She's the only one who reads crystals properly. Bring me the forecast, conductor."],
      ], [{ id: 'bye', text:'"Sump, polish, Yara. A side promise, Pip."' }]);
    } else if (id === 'yaraGlass') {
      this.flags.tideglassRead = true;
      this.audio.success(); this.audio.bell();
      this.say('☀ Yara read the tide-glass: crystals sinking, flood easing by dawn. Weather is on No.9\u2019s side now.', 6);
      this.checkAchievements();
    } else if (id === 'noorPromise') {
      this.flags.bellPromise = true;
      this.audio.success();
      this.startDialogue([
        ['noor', "A promise, then. Gloves for the quench trough, clapper into the bell, oil and wrench for the gate wheel. Do all three and the song is yours, conductor."],
        ['wren', "Gloves, clapper, bell, oil, wrench, gate. I\u2019ll ring them home, Noor."],
      ], [{ id: 'bye', text: 'To work, then. 🔔' }]);
      this.checkAchievements();
      this.checkBellReady();
    } else if (id === 'endingDawn') {
      this.finishEnding('dawn');
    } else if (id === 'endingFerry') {
      this.finishEnding('ferry');
    } else if (id === 'endingFlood') {
      this.finishEnding('floodgate');
    }
  }

  finishEnding(which) {
    this.ending = which;
    this.flags.ended = true;
    if (which === 'dawn') this.flags.endedDawn = true;
    if (which === 'ferry') this.flags.endedFerry = true;
    if (which === 'floodgate') this.flags.endedFlood = true;
    this.mode = 'ending';
    if (which === 'dawn') this.audio.bell();
    else if (which === 'floodgate') { this.audio.bell(); this.audio.splash(); }
    else this.audio.splash();
    this.checkAchievements();
  }

  examine(spot) {
    const f = this.flags;
    const key = spot.id === 'sooty' && f.lanternClean ? 'sootyClean'
      : spot.id === 'laundry' && f.ragTaken ? 'laundryDone'
      : spot.id === 'fountain' && f.tokenTaken ? 'fountainDone'
      : spot.id === 'tram' && f.tramLit ? 'tramLit'
      : spot.id === 'motor' && f.fuseIn ? 'motorFuse'
      : spot.id === 'board' && f.tramLit ? 'boardLit'
      : spot.id === 'levers' && f.leverOiled ? 'leversOiled'
      : spot.id === 'seats' && f.stubTaken ? 'seatsDone'
      : spot.id === 'cab' && f.crankIn ? 'cabCrank'
      : spot.id === 'pointsLever' && f.pointsSet ? 'pointsDone'
      : spot.id === 'signalDisc' && f.pointsSet ? 'discGreen'
      : spot.id === 'lostProperty' && f.glovesTaken ? 'lostDone'
      : spot.id === 'valve' && f.valveTurned ? 'valveDone'
      : spot.id === 'sump' && f.tideglassTaken ? 'sumpDone'
      : spot.id === 'sump' && f.pinTaken ? 'sumpGlass'
      : spot.id === 'sump' && f.sumpDrained ? 'sumpDrained'
      : spot.id === 'dawnBell' && f.bellHung ? 'bellHung'
      : spot.id === 'trough' && f.clapperTaken ? 'troughDone'
      : spot.id === 'floodgate' && f.floodgateFree ? 'floodgateFree'
      : spot.id === 'floodgate' && f.floodgateOiled ? 'floodgateOiled'
      : spot.id === 'channel' && f.floodgateFree ? 'channelOpen'
      : spot.id;
    this.say(EXAMINE[key] || spot.label + '.', 5);
  }

  combine(a, b) {
    const pair = [a, b].sort().join('+');
    if (pair === 'rag+tideglass' && !this.flags.tideglassClean) {
      // Polish Pip's tide-glass: silt off, crystals visible, Yara can read it.
      this.flags.tideglassClean = true;
      this.selected = null;
      this.audio.success();
      this.say('You polish the tide-glass with the dry rag until the brass shines and the crystals stand clear in their tube. Now Yara can read the weather.', 6);
      return;
    }
    const lines = {
      'bun+rag': 'Wrap the bun in the rag? Mama would know. Mama always knows.',
      'fuse+oil': 'Oiling the fuse coil would make it slippery, not stronger. Pip would faint.',
      'key+token': 'Token and key: the two currencies of Brinewick — crossings and doors.',
      'lantern+rag': 'The signal lantern is already clean. Save the rag for sootier work.',
      'stub+whistle': 'You could whistle the charter aloud. Inspector Vale prefers reading.',
      'gloves+pin': 'You wipe the silt off the pin with a glove. It gleams, briefly, like it matters. It does.',
      'flag+whistle': 'Flag in one hand, whistle in the other: the full conductor. Yara would approve. Vale would file it.',
      'gloves+rag': 'Gloves and rag: the complete Brinewick cleaning kit. Mama and Yara, united at last.',
      'clapper+gloves': 'You polish the clapper with a gloved thumb. Forty years of dawns shine back.',
      'clapper+song': 'Clapper and song: the bell\u2019s heart and the river\u2019s instructions. Noor would nod, once.',
      'song+whistle': 'You whistle the floodgate song, softly. Somewhere, water changes its mind.',
      'clapper+whistle': 'Whistle for the tram, clapper for the bell. Brinewick runs on things that sing.',
      'rag+tideglass': 'The tide-glass already shines. Any more polishing and Pip will charge you rent.',
      'song+tideglass': 'Song for the river, crystals for the sky. Noor and Pip, agreeing about dawn.',
      'tideglass+whistle': 'You whistle at the tide-glass. The crystals sink a little lower, unimpressed but polite.',
    };
    this.say(lines[pair] || `The ${ITEMS[a].name.toLowerCase()} and the ${ITEMS[b].name.toLowerCase()} have nothing to say to each other.`);
    this.selected = null;
    this.audio.refusal();
  }

  // ------------------------------------------------------------ puzzles
  interact(spot, item) {
    const f = this.flags;
    const id = spot.id;
    if (item && !this.has(item)) item = null; // only carried items count
    if (EXITS[id] && !item) {
      const [scene, x, y] = EXITS[id];
      this.scene = scene; this.player.x = x; this.player.y = y;
      this.player.tx = x; this.player.ty = y;
      this.markVisited();
      this.audio.splash();
      return;
    }
    // --- using an item on a hotspot
    if (item) {
      if (this.useItem(item, spot)) { this.checkAchievements(); return; }
      this.say(`Using the ${ITEMS[item].name.toLowerCase()} on the ${spot.label.toLowerCase()} achieves nothing but confidence.`);
      this.audio.refusal();
      return;
    }
    // --- plain clicks
    switch (id) {
      case 'mama': this.talkTo('mama'); break;
      case 'pip': this.talkTo('pip'); break;
      case 'sef': this.talkTo('sef'); break;
      case 'vale': this.talkTo('vale'); break;
      case 'yara': this.talkTo('yara'); break;
      case 'noor': this.talkTo('noor'); break;
      case 'sooty':
        if (f.lanternClean) this.examine(spot);
        else if (this.has('rag')) this.useItem('rag', spot);
        else this.say(EXAMINE.sooty + ' (Find something dry — check the laundry line.)', 5);
        break;
      case 'laundry':
        if (!f.ragTaken) {
          f.ragTaken = true; this.give('rag'); this.audio.pickup();
          this.say('Took the dry rag. One tea towel, sacrificed for the greater good.');
        } else this.examine(spot);
        break;
      case 'fountain':
        if (!f.tokenTaken) {
          f.tokenTaken = true; this.give('token'); this.audio.splash(); this.audio.pickup();
          this.say('Fished out a brass ferry token! Old Sef at the canal collects these.');
        } else this.examine(spot);
        break;
      case 'motor':
        f.sawMotor = true;
        if (f.fuseIn) this.examine(spot);
        else if (this.has('fuse')) this.useItem('fuse', spot);
        else this.say(EXAMINE.motor + ' Pip at the repair cart could wind a new fuse.', 5);
        break;
      case 'tram':
        if (f.tramLit) this.examine(spot);
        else if (this.has('flag') && !f.flagHung) this.useItem('flag', spot);
        else if (this.has('lantern') && !f.lanternHung) this.useItem('lantern', spot);
        else {
          this.scene = 'tram'; this.player.x = 150; this.player.y = 556;
          this.player.tx = 150; this.player.ty = 556;
          this.audio.creak();
          this.say('You climb aboard No.9. She smells of varnish, rain and other people\u2019s journeys.');
        }
        break;
      case 'towerDoor':
        if (f.towerOpen) {
          this.scene = 'tower'; this.player.x = 150; this.player.y = 556;
          this.player.tx = 150; this.player.ty = 556;
          this.audio.creak();
        } else if (this.has('key')) this.useItem('key', spot);
        else this.say('Locked. A copper keyhole, green with canal water. Old Sef fishes this canal — ask him.', 5);
        break;
      case 'cabinet': {
        let got = [];
        if (!f.oilTaken) { f.oilTaken = true; this.give('oil'); got.push('oil can'); }
        if (!f.lanternTaken) { f.lanternTaken = true; this.give('lantern'); got.push('signal lantern'); }
        if (got.length) {
          if (f.oilTaken && f.lanternTaken) f.towerLoot = true;
          this.audio.pickup();
          this.say('Took the ' + got.join(' and the ') + ' from the tower cabinet.');
        } else this.examine(spot);
        break;
      }
      case 'seats':
        if (!f.stubTaken) {
          f.stubTaken = true; f.stubGot = true; this.give('stub'); this.audio.pickup();
          this.say('Found the charter ticket stub! Signed by the harbourmaster. Inspector Vale needs to see this.', 5.5);
        } else this.examine(spot);
        break;
      case 'cab':
        if (f.crankIn) this.examine(spot);
        else if (this.has('crank')) this.useItem('crank', spot);
        else this.say(EXAMINE.cab + ' Inspector Vale has the crank — proof of charter will move him.', 5);
        break;
      case 'levers': this.pullLevers(); break;
      case 'lostProperty':
        if (!f.glovesTaken) {
          f.glovesTaken = true; this.give('gloves'); this.audio.pickup();
          this.say('Took the oilskin gloves from lost property. Steam valves, beware.');
        } else this.examine(spot);
        break;
      case 'valve':
        if (f.valveTurned) this.examine(spot);
        else if (this.has('gloves')) this.useItem('gloves', spot);
        else {
          this.say(EXAMINE.valve + ' (Yara mentioned gloves in the harbour lost-property crate.)', 5.5);
          this.audio.refusal();
        }
        break;
      case 'sump':
        if (f.pinTaken && !f.tideglassTaken) {
          // Side chain: Pip's lost tide-glass glints where the pin lay.
          f.tideglassTaken = true; this.give('tideglass'); this.audio.pickup();
          this.say('Under the silt: Pip\u2019s lost tide-glass, brass and crystal, filmed with mud. Polish it with the dry rag, then let Yara read the weather.', 6);
        } else if (f.pinTaken) this.examine(spot);
        else if (f.sumpDrained) {
          f.pinTaken = true; this.give('pin'); this.audio.pickup();
          this.say('Fished the iron points pin out of the silt! Lock it into Yara\u2019s points lever on the harbour platform.', 5.5);
        } else {
          this.say(EXAMINE.sump + ' Drain it first: the steam valve, with gloves on.', 5.5);
          this.audio.refusal();
        }
        break;
      case 'pointsLever':
        if (f.pointsSet) this.examine(spot);
        else if (this.has('pin')) this.useItem('pin', spot);
        else {
          this.say(EXAMINE.pointsLever + ' Yara, just there, knows where the pin went.', 5.5);
          this.audio.refusal();
        }
        break;
      case 'passengers':
        this.startDialogue([
          ['wren', 'Hold on, everyone. No.9 is coming — charter signed, and I\u2019m setting the points myself.'],
          ['yara', 'You heard the conductor! Thermoses up. Dawn bell, and we all go home.'],
        ], [{ id: 'bye', text: 'Back to work, conductor.' }]);
        break;
      case 'trough':
        if (f.clapperTaken) this.examine(spot);
        else if (this.has('gloves')) this.useItem('gloves', spot);
        else {
          this.say(EXAMINE.trough + ' (Oilskin gloves — Yara\u2019s lost-property crate, harbour platform.)', 5.5);
          this.audio.refusal();
        }
        break;
      case 'dawnBell':
        if (f.bellHung) {
          this.audio.bell();
          this.say('You pull the rope once, gently. The dawn bell speaks — deep, gold, enormous. Noor closes her eyes and smiles. Save the rest for dawn, conductor.', 6);
        } else if (this.has('clapper')) this.useItem('clapper', spot);
        else this.say(EXAMINE.dawnBell + ' Noor, just there, knows where it fell.', 5.5);
        break;
      case 'floodgate':
        if (f.floodgateFree) this.examine(spot);
        else if (f.floodgateOiled && this.has('wrench')) this.useItem('wrench', spot);
        else if (!f.floodgateOiled && this.has('oil')) this.useItem('oil', spot);
        else {
          this.say(EXAMINE.floodgate, 5.5);
          this.audio.refusal();
        }
        break;
      case 'bell':
        this.audio.bell();
        this.say('You ring the ferry bell. Sef, three paces away, applauds politely.');
        break;
      case 'cat':
        this.say(EXAMINE.cat, 5);
        this.audio.tone(880, 0.3, 'sine', 0.03, 0, 660);
        break;
      default: this.examine(spot);
    }
    this.markVisited(); // tram / tower entries change scene inside the switch
    this.checkTramReady();
    this.checkAchievements();
  }

  useItem(item, spot) {
    const f = this.flags;
    const id = spot.id;
    if (item === 'rag' && (id === 'sooty' || id === 'mama') && !f.lanternClean) {
      f.lanternClean = true;
      this.audio.success();
      this.startDialogue([
        ['wren', 'There. One wipe, two wipes — look at that, Mama. Gold.'],
        ['mama', 'My lantern! And here is your reward: a spiced bun, still warm. Pip would trade a fuse coil for this, mark me.'],
      ], [{ id: 'bye', text: 'Take the spiced bun.' }]);
      this.give('bun'); f.bunGot = true;
      return true;
    }
    if (item === 'bun' && id === 'pip' && !f.fuseGot) { this.talkTo('pip'); return true; }
    if (item === 'token' && id === 'sef' && !f.keyGot) { this.talkTo('sef'); return true; }
    if (item === 'stub' && id === 'vale' && !f.crankGot) { this.talkTo('vale'); return true; }
    if (item === 'key' && id === 'towerDoor' && !f.towerOpen) {
      f.towerOpen = true; this.audio.success(); this.audio.creak();
      this.say('The copper key turns like it remembers you. The signal tower is open — click the door to climb.');
      return true;
    }
    if (item === 'fuse' && id === 'motor' && !f.fuseIn) {
      f.fuseIn = true; f.sawMotor = true; this.take('fuse');
      this.audio.success();
      this.say('The fuse coil clicks home and glows green. No.9 hums in her sleep. Still needs: oil, wrench, lantern, crank, harbour points and flag.', 5.5);
      this.checkTramReady();
      return true;
    }
    if (item === 'oil' && id === 'levers' && !f.leverOiled) {
      f.leverOiled = true; this.audio.success();
      this.say('Oil on the DAWN lever\u2019s seized joint. It moves now — smooth as a sigh. Pull it when No.9 is ready.', 5);
      this.checkTramReady();
      return true;
    }
    if (item === 'oil' && (id === 'motor' || id === 'tram') && !f.couplingOiled) {
      f.couplingOiled = true; this.audio.click();
      this.say('You oil the coupling. Now the heavy wrench can argue with the rust — and win.');
      return true;
    }
    if (item === 'wrench' && (id === 'motor' || id === 'tram') && !f.couplingTight) {
      if (!f.couplingOiled) {
        this.say('The coupling is rusted solid. Oil first, then wrench — Pip\u2019s first rule.');
        this.audio.refusal();
        return true;
      }
      f.couplingTight = true; this.audio.success();
      this.say('The coupling tightens with a deep, satisfied clunk. No.9 is nearly awake.');
      this.checkTramReady();
      return true;
    }
    if (item === 'lantern' && id === 'tram' && !f.lanternHung) {
      f.lanternHung = true; this.take('lantern'); this.audio.success();
      this.say('The signal lantern hangs on No.9\u2019s nose, burning gold against the flood-dark.');
      this.checkTramReady();
      return true;
    }
    if (item === 'crank' && (id === 'cab' || id === 'tram') && !f.crankIn) {
      f.crankIn = true; this.take('crank'); this.audio.success();
      this.say('The crank fits its socket like it never left. One good turn, when everything else is ready.');
      this.checkTramReady();
      return true;
    }
    if (item === 'gloves' && id === 'valve' && !f.valveTurned) {
      f.valveTurned = true; f.sumpDrained = true;
      this.audio.success(); this.audio.creak();
      this.say('Gloves on, shoulder in — the steam valve turns with a shriek, then a sigh. Below, the sump gurgles itself empty. Search the grate!', 6);
      return true;
    }
    if (item === 'pin' && id === 'pointsLever' && !f.pointsSet) {
      f.pointsSet = true; this.take('pin');
      this.audio.success(); this.audio.bell();
      this.say('The pin locks home and the lever throws with a clang. The signal disc turns GREEN — road set! Yara is waving you over.', 6);
      this.checkTramReady();
      return true;
    }
    if (item === 'pin' && id === 'yara' && !f.pointsSet) { this.talkTo('yara'); return true; }
    if (item === 'flag' && id === 'tram' && !f.flagHung) {
      f.flagHung = true; this.take('flag'); this.audio.success();
      this.say('The green signal flag flies from No.9\u2019s nose. Every signal-keeper on the line knows: road clear, let her through.');
      this.checkTramReady();
      return true;
    }
    if (item === 'gloves' && id === 'trough' && !f.clapperTaken) {
      f.clapperTaken = true; this.give('clapper');
      this.audio.splash(); this.audio.pickup();
      this.say('Gloves on, arm in — steam, black water, and then brass. The dawn bell\u2019s clapper, heavy as a promise. Hang it in the great bell!', 6);
      return true;
    }
    if (item === 'clapper' && (id === 'dawnBell' || id === 'noor') && !f.bellHung) {
      if (id === 'noor') { this.talkTo('noor'); return true; }
      f.bellHung = true; this.take('clapper');
      this.audio.success(); this.audio.bell();
      this.say('Up the frame steps, strap buckled, clapper hung. The great dawn bell has its heart back. One gentle pull — oh. Oh, that sound.', 6);
      this.checkBellReady();
      return true;
    }
    if (item === 'oil' && id === 'floodgate' && !f.floodgateOiled) {
      f.floodgateOiled = true; this.audio.click();
      this.say('Oil into the floodgate wheel\u2019s rusted hub. It sighs, but hands alone won\u2019t turn it — the heavy wrench now.');
      return true;
    }
    if (item === 'wrench' && id === 'floodgate' && !f.floodgateFree) {
      if (!f.floodgateOiled) {
        this.say('The floodgate wheel is rusted solid. Oil first, then wrench — Noor\u2019s rule, Pip\u2019s rule, Brinewick\u2019s rule.');
        this.audio.refusal();
        return true;
      }
      f.floodgateFree = true;
      this.audio.success(); this.audio.creak(); this.audio.splash();
      this.say('The wrench bites, the wheel turns, and the floodgate groans open a hand\u2019s breadth. Water shoulders through the channel. At dawn, the river takes the road.', 6.5);
      this.checkBellReady();
      return true;
    }
    if (item === 'tideglass' && (id === 'yara' || id === 'pip')) { this.talkTo(id); return true; }
    if (item === 'rag' && id === 'yara' && this.has('tideglass') && !f.tideglassClean) {
      this.say('Polish the tide-glass itself, conductor — click the rag, then the glass in your inventory. Then Yara reads it.');
      return true;
    }
    if (item === 'song' && (id === 'dawnBell' || id === 'noor')) {
      this.say('Not yet. The song is for the DAWN lever, with No.9 awake and the whole line listening.');
      return true;
    }
    if (item === 'whistle') {
      this.audio.whistle();
      this.say('You blow the whistle at the ' + spot.label.toLowerCase() + '. It remains unmoved, but impressed.');
      return true;
    }
    return false;
  }

  missingSteps() {
    const f = this.flags;
    const missing = [];
    if (!f.fuseIn) missing.push('a fuse coil in the motor cabinet');
    if (!f.couplingTight) missing.push('the coupling oiled and wrenched tight');
    if (!f.lanternHung) missing.push('the signal lantern hung on No.9');
    if (!f.crankIn) missing.push('the crank fitted in the cab');
    if (!f.pointsSet) missing.push('the harbour points set (Yara, gloves, pump-house valve, iron pin)');
    else if (!f.flagHung) missing.push('Yara\u2019s green signal flag hung on No.9');
    if (!f.leverOiled) missing.push('this DAWN lever oiled');
    return missing;
  }

  checkTramReady() {
    const f = this.flags;
    if (!f.tramReady && this.missingSteps().length === 0) {
      f.tramReady = true; f.tramLit = true;
      this.audio.bell();
      this.say('☀ Tram No.9 is AWAKE — windows gold, lantern and green flag high, points set. Pull the DAWN lever in the signal tower!', 6);
    }
  }

  pullLevers() {
    const f = this.flags;
    if (!f.leverOiled) {
      this.audio.creak(); this.audio.refusal();
      this.say('The DAWN lever will not budge — seized solid. It wants oil from the tower cabinet first.', 5);
      return;
    }
    if (!f.tramReady) {
      this.say('The lever moves, but No.9 is not ready. Still missing: ' + this.missingSteps().join('; ') + '.', 6);
      this.audio.refusal();
      return;
    }
    f.leverPulled = true;
    const lines = [
      ['wren', 'Fuse humming. Lantern high. Charter in my pocket, crank in its socket, harbour folk waiting in the rain.'],
      ['wren', 'One pull, and the night route lives. Or… I hand Vale the fuse, keep every rule, and let Sef row me home.'],
    ];
    const choices = [
      { id: 'endingDawn', text: '☀ Pull the DAWN lever. Ring the bell. Drive No.9 through the flood.' },
      { id: 'endingFerry', text: '🌙 Hand the fuse to Vale. Keep the rules. Take Sef\u2019s ferry home.' },
    ];
    if (f.bellReady) {
      lines.push(['wren', 'And in my other pocket: Noor\u2019s song. The great bell has its heart back, the floodgate stands ready, and I made a promise. Open slow, open true…']);
      choices.push({ id: 'endingFlood', text: '🔔 Sing the floodgate song. Ring the dawn bell, open the gate, ride the flood home.' });
    }
    lines.push(['wren', 'Grandmother rang this bell for forty years. I know what she\u2019d do. But it\u2019s my hand on the lever now.']);
    this.startDialogue(lines, choices);
  }
}
