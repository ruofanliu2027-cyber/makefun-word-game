// Boot and the one loop: the clock advances in real time, the view repaints what
// the game holds, and the best score is kept across rounds.
//
// ?seed=N fixes the dealing. ?shot=start|play|end (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { createRandom } from './random.js';
import { createGame, tick } from './loom.js';
import { createView, readBest, saveBest } from './render.js';
import { bindInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const game = createGame(createRandom(seed));
game.best = readBest();
const view = createView(document.getElementById('app'), game);
bindInput(game, view);

function runShot(name) {
  stageShot(name, game);
  let painted = 0;
  function paint() {
    view.update();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const seconds = Math.min((now - last) / 1000, 0.25);
    last = now;
    const wasPlaying = game.screen === 'play';
    tick(game, seconds);
    if (wasPlaying && game.screen === 'over') {
      if (game.score > game.best) {
        game.best = game.score;
        saveBest(game.best);
      }
      view.announce(`Time's up. Score ${game.score}. Best ${game.best}.`);
    }
    view.update();
  }
  view.announce('Last-Letter Loom. Press Space or click to start.');
  view.update();
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
