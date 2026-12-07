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
  if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.key)) e.preventDefault();
  if (!e.repeat) game.onKey(e.key, true);
});
window.addEventListener('keyup', e => game.onKey(e.key, false));

// Screenshot poses: the same states reached by playing, set up directly.
// Cover: the dawn bell with its heart back, Noor's dialogue, a full
// inventory and the five smart labels nearest Wren — no clutter.
function applyShotPose(name) {
  game.mode = 'play';
  if (name === 'cover') {
    game.scene = 'yard';
    game.flags = { sawMotor: true, lanternClean: true, ragTaken: true, bunGot: true,
      fuseGot: true, keyGot: true, towerLoot: true, stubGot: true, crankGot: true,
      glovesTaken: true, valveTurned: true, sumpDrained: true, pinTaken: true,
      pointsSet: true, flagGot: true, flagHung: true, fuseIn: true, leverOiled: true,
      couplingTight: true, lanternHung: true, crankIn: true,
      tramReady: true, tramLit: true, noorMet: true, bellPromise: true,
      clapperTaken: true, bellHung: true, floodgateOiled: true, floodgateFree: true,
      bellReady: true, tideglassTaken: true, tideglassClean: true };
    game.inventory = ['whistle', 'notebook', 'rag', 'wrench', 'gloves', 'tideglass', 'song'];
    game.visited = ['market', 'depot', 'cart', 'canal', 'tower', 'tram', 'harbour', 'pump', 'yard'];
    game.player.x = 688; game.player.y = 556; game.player.facing = 1;
    game.showLabels = true;
    game.dialogue = {
      lines: [['noor', 'Hear that, conductor? The great dawn bell has its heart back, the floodgate stands free, and the song is yours. At dawn, we ring them home.']],
      choices: null, index: 0, chars: 999,
    };
  } else if (name === 'market') {
    game.scene = 'market';
    game.flags = { sawMotor: true, lanternClean: true, ragTaken: true, bunGot: true };
    game.inventory = ['whistle', 'notebook', 'rag', 'bun', 'token'];
    game.player.x = 452; game.player.y = 556; game.player.facing = -1;
    game.showLabels = true;
    game.dialogue = {
      lines: [['mama', 'Look at that light! Gold, Wren, pure gold. Here — a spiced bun, still warm. Pip would trade a fuse coil for this.']],
      choices: null, index: 0, chars: 999,
    };
  } else if (name === 'map') {
    game.scene = 'harbour';
    game.flags = { sawMotor: true, lanternClean: true, ragTaken: true, bunGot: true,
      fuseGot: true, tokenTaken: true, keyGot: true, towerLoot: true, stubGot: true,
      crankGot: true, glovesTaken: true, valveTurned: true, sumpDrained: true,
      pinTaken: true, pointsSet: true, flagGot: true, flagHung: true, fuseIn: true,
      leverOiled: true, couplingTight: true, lanternHung: true, crankIn: true,
      tramReady: true, tramLit: true, tideglassTaken: true,
      tideglassClean: true, tideglassRead: true };
    game.inventory = ['whistle', 'notebook', 'rag', 'wrench', 'key', 'gloves', 'tideglass'];
    game.visited = ['market', 'depot', 'cart', 'canal', 'tower', 'tram', 'harbour', 'pump', 'yard'];
    game.player.x = 640; game.player.y = 552; game.player.facing = 1;
    game.mapOpen = true;
  } else if (name === 'ending') {
    game.mode = 'ending';
    game.ending = 'floodgate';
    game.flags = { sawMotor: true, bunGot: true, fuseGot: true, keyGot: true,
      towerLoot: true, stubGot: true, crankGot: true, pointsSet: true,
      tramReady: true, tramLit: true, bellPromise: true, bellHung: true,
      floodgateFree: true, bellReady: true, tideglassRead: true,
      ended: true, endedFlood: true, visitedAll: true };
    game.inventory = ['whistle', 'notebook', 'rag', 'wrench', 'key', 'oil', 'stub', 'gloves', 'tideglass', 'song'];
    game.visited = ['market', 'depot', 'cart', 'canal', 'tower', 'tram', 'harbour', 'pump', 'yard'];
    game.achievements = ['firstSteps', 'goldenLight', 'bunRun', 'keyToCity', 'paperTrail',
      'pointsGreen', 'tramAwake', 'bellPromise', 'bellHeart', 'gateFree', 'songLearned',
      'explorer', 'floodEnding', 'weatherReader'];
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
