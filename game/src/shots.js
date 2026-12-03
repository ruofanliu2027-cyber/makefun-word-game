// Screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a fresh game with a fixed seed, steered by the same autopilot a
// player could use (find a word the hand can spell, pick its letters, submit),
// so every frame is what a short game really looks like and the same seed
// always gives the same frame.
import { autopilotWord, endRound, pickLetter, startRound, submitWord } from './loom.js';

const PLAY_WORDS = 4;
const END_WORDS = 7;
const PLAY_SECONDS_LEFT = 47;

/** Play one word with the autopilot; false when the hand spells nothing. */
function playWord(game) {
  const word = autopilotWord(game);
  if (word === null) return false;
  for (const letter of word.slice(1)) pickLetter(game, letter);
  return submitWord(game);
}

/**
 * Set `game` to the named scene (start, play or end; any other name is start)
 * and leave it on the screen that scene shows.
 */
export function stageShot(name, game) {
  if (name !== 'play' && name !== 'end') {
    // Title screen with a sample hand dealt, so the how-to-play shows beside it.
    startRound(game);
    game.screen = 'title';
    game.best = 0;
    return;
  }
  startRound(game);
  const target = name === 'end' ? END_WORDS : PLAY_WORDS;
  for (let played = 0; played < target; played += 1) {
    if (!playWord(game)) break;
  }
  if (name === 'end') {
    game.timeLeft = 0;
    endRound(game);
    game.best = game.score;
  } else {
    game.timeLeft = PLAY_SECONDS_LEFT;
  }
}
