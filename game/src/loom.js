// Last-Letter Loom: the rules and the round, with no DOM in it, so the same code
// runs the live game and stages the screenshot scenes.
import { BAG, LETTER_VALUES, WORD_SET, findWord, wordsStartingWith } from './words.js';
import { randomPick, shuffled } from './random.js';

export const ROUND_SECONDS = 90;
export const HAND_SIZE = 6;
export const MIN_WORD = 3;
export const MAX_WORD = 7;
export const REWEAVES = 3;
export const REWEAVE_COST = 5;
export const CHAIN_BONUS = 2;

/** A fresh game: title screen, no round running yet. */
export function createGame(rng) {
  return {
    rng,
    screen: 'title',
    score: 0,
    chain: 0,
    bestChain: 0,
    words: [],
    hand: [],
    loom: '',
    picked: [],
    message: '',
    messageKind: 'info',
    timeLeft: ROUND_SECONDS,
    reweaves: REWEAVES,
    best: 0,
    over: null,
  };
}

/** One letter drawn from the bag. */
function drawLetter(rng) {
  return BAG[Math.floor(rng() * BAG.length)];
}

/**
 * Deal a hand that can always spell at least one word: take a word the loom
 * letter opens, keep its tail in the hand, and fill the rest from the bag.
 */
export function dealHand(game) {
  const openers = wordsStartingWith(game.loom).filter(
    (word) => word.length >= MIN_WORD && word.length <= MAX_WORD,
  );
  const seedWord = openers.length > 0 ? randomPick(game.rng, openers) : null;
  const hand = seedWord === null ? [] : seedWord.slice(1).toUpperCase().split('');
  while (hand.length < HAND_SIZE) hand.push(drawLetter(game.rng));
  game.hand = shuffled(game.rng, hand);
  game.picked = [];
}

/** Start a round: a fresh loom letter, a fresh hand, 90 seconds on the clock. */
export function startRound(game) {
  const opener = randomPick(game.rng, ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'L', 'M', 'N', 'O', 'P', 'R', 'S', 'T', 'W']);
  game.loom = opener;
  game.score = 0;
  game.chain = 0;
  game.bestChain = 0;
  game.words = [];
  game.timeLeft = ROUND_SECONDS;
  game.reweaves = REWEAVES;
  game.over = null;
  game.message = `The loom opens with ${opener}. Spell a word starting with ${opener}!`;
  game.messageKind = 'info';
  dealHand(game);
  game.screen = 'play';
}

/** The word the player has built so far: the loom letter plus the picked tiles. */
export function currentWord(game) {
  return game.loom + game.picked.map((index) => game.hand[index]).join('');
}

/** Toggle one hand tile in or out of the word being built. */
export function togglePick(game, index) {
  const at = game.picked.indexOf(index);
  if (at === -1) game.picked.push(index);
  else game.picked.splice(at, 1);
}

/** Pick the first unpicked tile holding `letter` (keyboard play, autopilot). */
export function pickLetter(game, letter) {
  const want = letter.toUpperCase();
  for (let index = 0; index < game.hand.length; index += 1) {
    if (game.hand[index] === want && !game.picked.includes(index)) {
      game.picked.push(index);
      return true;
    }
  }
  return false;
}

/** Drop the last picked tile (Backspace). */
export function unpickLast(game) {
  game.picked.pop();
}

/** Clear the word being built, keeping the hand. */
export function clearPick(game) {
  game.picked = [];
}

/** Points for a word: its letters' values, plus the chain bonus for the streak. */
export function wordPoints(word, chain) {
  let sum = 0;
  for (const letter of word) sum += LETTER_VALUES[letter] ?? 1;
  return sum + CHAIN_BONUS * chain;
}

/** Submit the word being built: the heart of the game. */
export function submitWord(game) {
  const word = currentWord(game);
  if (word.length < MIN_WORD) {
    game.message = `Too short — words need at least ${MIN_WORD} letters.`;
    game.messageKind = 'bad';
    return false;
  }
  if (!WORD_SET.has(word.toLowerCase())) {
    game.message = `${word} is not in the Loom's book — try another word.`;
    game.messageKind = 'bad';
    return false;
  }
  game.chain += 1;
  game.bestChain = Math.max(game.bestChain, game.chain);
  const points = wordPoints(word, game.chain);
  game.score += points;
  game.words.push({ word, points, chain: game.chain });
  game.message = `${word} woven for ${points} points! Chain ${game.chain} — next word starts with ${word[word.length - 1]}.`;
  game.messageKind = 'good';
  // The twist: the word's last letter becomes the new loom letter.
  game.loom = word[word.length - 1];
  dealHand(game);
  return true;
}

/** Draw a fresh hand for the same loom letter, at a cost, a few times a round. */
export function reweave(game) {
  if (game.reweaves <= 0) {
    game.message = 'No re-weaves left this round.';
    game.messageKind = 'bad';
    return false;
  }
  game.reweaves -= 1;
  game.score = Math.max(0, game.score - REWEAVE_COST);
  dealHand(game);
  game.message = `Fresh hand for ${REWEAVE_COST} points. ${game.reweaves} re-weave${game.reweaves === 1 ? '' : 's'} left.`;
  game.messageKind = 'info';
  return true;
}

/** Advance the clock; the round ends at zero. */
export function tick(game, seconds) {
  if (game.screen !== 'play') return;
  game.timeLeft = Math.max(0, game.timeLeft - seconds);
  if (game.timeLeft === 0) endRound(game);
}

/** Close the round and tally the results. */
export function endRound(game) {
  game.screen = 'over';
  const bestWord = game.words.reduce(
    (best, entry) => (best === null || entry.points > best.points ? entry : best),
    null,
  );
  game.over = {
    score: game.score,
    words: game.words.length,
    bestChain: game.bestChain,
    bestWord,
  };
}

/** A word the autopilot can play from the current hand, or null when stuck. */
export function autopilotWord(game) {
  return findWord(game.hand, game.loom, game.rng);
}
