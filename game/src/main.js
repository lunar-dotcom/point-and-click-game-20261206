// main.js — boot, the frame loop, mouse/keyboard wiring, responsive
// scaling, and the ?shot= poses used to take the entry's screenshots
// (real renders of the game in the states a player reaches).

import { Game } from './engine.js';

const canvas = document.getElementById('game');
const game = new Game(canvas);
window.__game = game; // handy for play-testing in the console

function fitCanvas() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  canvas.style.width = Math.floor(1280 * scale) + 'px';
  canvas.style.height = Math.floor(720 * scale) + 'px';
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return [
    (event.clientX - rect.left) * 1280 / rect.width,
    (event.clientY - rect.top) * 720 / rect.height,
  ];
}

canvas.addEventListener('mousemove', e => game.onMouseMove(...toGameCoords(e)));
canvas.addEventListener('mousedown', e => {
  const [x, y] = toGameCoords(e);
  game.onClick(x, y, e.button);
});
canvas.addEventListener('contextmenu', e => e.preventDefault());
window.addEventListener('keydown', e => {
  if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault();
  if (!e.repeat) game.onKey(e.key, true);
});
window.addEventListener('keyup', e => game.onKey(e.key, false));

// Screenshot poses: the same states reached by playing, set up directly so
// the cover can show the market, a dialogue, a full inventory and labels.
function applyShotPose(name) {
  game.mode = 'play';
  if (name === 'cover') {
    game.scene = 'market';
    game.flags = { sawMotor: true, lanternClean: true, ragTaken: true, bunGot: true };
    game.inventory = ['whistle', 'notebook', 'rag', 'bun', 'token'];
    game.player.x = 486; game.player.y = 552; game.player.facing = -1;
    game.showLabels = true;
    game.dialogue = {
      lines: [['mama', 'Look at that light! Gold, Wren, pure gold. Here — a spiced bun, still warm. Pip would trade a fuse coil for this.']],
      choices: null, index: 0, chars: 999,
    };
  } else if (name === 'harbour') {
    game.scene = 'harbour';
    game.flags = { sawMotor: true, lanternClean: true, ragTaken: true, bunGot: true,
      fuseGot: true, tokenTaken: true, keyGot: true, towerLoot: true, stubGot: true,
      crankGot: true, glovesTaken: true, valveTurned: true, sumpDrained: true, pinTaken: true };
    game.inventory = ['whistle', 'notebook', 'rag', 'wrench', 'key', 'gloves', 'pin'];
    game.player.x = 462; game.player.y = 556; game.player.facing = -1;
    game.showLabels = true;
    game.dialogue = {
      lines: [['yara', "That's my pin! Silt and all. Now lock the points lever with it — big lever, red disc, you can't miss it."]],
      choices: null, index: 0, chars: 999,
    };
  } else if (name === 'pump') {
    game.scene = 'pump';
    game.flags = { sawMotor: true, lanternClean: true, ragTaken: true, bunGot: true,
      fuseGot: true, keyGot: true, towerLoot: true, stubGot: true, crankGot: true,
      glovesTaken: true, valveTurned: true, sumpDrained: true };
    game.inventory = ['whistle', 'notebook', 'rag', 'wrench', 'key', 'gloves'];
    game.player.x = 798; game.player.y = 560; game.player.facing = 1;
    game.showLabels = true;
    game.dialogue = {
      lines: [['wren', 'Gloves on, valve turned, sump drained — and there it is in the silt. The iron points pin. Yara, we are nearly home.']],
      choices: null, index: 0, chars: 999,
    };
  } else if (name === 'depot') {
    game.scene = 'depot';
    game.flags = { sawMotor: true, bunGot: true, fuseGot: true, keyGot: true, towerLoot: true,
      towerOpen: true, stubGot: true, crankGot: true, fuseIn: true, leverOiled: true,
      couplingOiled: true, couplingTight: true, lanternHung: true, crankIn: true,
      pointsSet: true, flagGot: true, flagHung: true, tramReady: true, tramLit: true };
    game.inventory = ['whistle', 'notebook', 'rag', 'wrench', 'key', 'oil', 'stub', 'gloves'];
    game.player.x = 560; game.player.y = 556; game.player.facing = 1;
    game.showLabels = true;
    game.dialogue = {
      lines: [['vale', 'Everything by the book, conductor. Fuse, oil, lantern, charter — and Yara\u2019s green flag. I shall pretend I planned it.']],
      choices: null, index: 0, chars: 999,
    };
  }
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShotPose(shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.update(dt);
  game.draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
