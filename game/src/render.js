// The view: builds the page's DOM once and repaints it from the game state.
// Screens: title (rules, controls, the twist), play (loom, hand, chain), over.
// It owns no input: input.js wires the buttons and keys to the game.
import { CHAIN_BONUS, MIN_WORD, REWEAVE_COST, ROUND_SECONDS } from './loom.js';
import { LETTER_VALUES } from './words.js';

const BEST_KEY = 'last-letter-loom-best';

export function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

export function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off: the best score then lasts this visit only.
  }
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** The word the player has built so far: the loom letter plus the picked tiles. */
function currentWord(game) {
  return game.loom + game.picked.map((index) => game.hand[index]).join('');
}

/** Build the whole page under `root`; returns update(), announce() and the controls. */
export function createView(root, game) {
  const app = el('div');

  // ---- header: title, score, chain, clock ----
  const header = el('header', 'topbar');
  const title = el('h1');
  title.append(document.createTextNode('LAST-LETTER '), el('span', '', 'LOOM'));
  const scoreStat = el('div', 'stat');
  scoreStat.append(el('span', 'lbl', 'SCORE'));
  const scoreValue = el('b', '', '0');
  scoreStat.append(scoreValue);
  const chainStat = el('div', 'stat');
  chainStat.append(el('span', 'lbl', 'CHAIN'));
  const chainValue = el('b', '', '0');
  chainStat.append(chainValue);
  const timer = el('div', 'stat');
  timer.id = 'timer';
  timer.append(el('span', 'lbl', 'TIME LEFT'));
  const timerValue = el('b', '', String(ROUND_SECONDS));
  timer.append(timerValue);
  header.append(title, scoreStat, chainStat, timer);
  app.append(header);

  // ---- title screen ----
  const titleScreen = el('section', 'screen');
  titleScreen.id = 'screen-title';
  const hero = el('div', 'hero');
  hero.append(el('h1', '', 'LAST-LETTER LOOM'));
  const tag = el('p', 'tag');
  tag.append(
    document.createTextNode('A word game where every word hands you '),
    el('b', '', 'its last letter'),
    document.createTextNode(' — keep the chain alive!'),
  );
  hero.append(tag);
  const rules = el('div', 'rules');
  rules.append(el('h2', '', 'HOW TO PLAY'));
  const list = el('ol');
  const ruleTexts = [
    'The loom holds one golden letter. Every word you spell must START with it.',
    'Click tiles — or type letters — to spell a word of 3 to 7 letters, then press SUBMIT.',
    'The word must be a real word from the Loom’s book of everyday words.',
    'Stuck on a letter? RE-WEAVE draws a fresh hand (5 points, 3 per round).',
    'A round lasts 90 seconds. Long words and long chains score the most.',
  ];
  for (const text of ruleTexts) list.append(el('li', '', text));
  rules.append(list);
  const twist = el('p', 'twist');
  twist.append(
    el('b', '', 'THE TWIST: '),
    document.createTextNode(
      `the LAST letter of your word becomes the new loom letter, so each word chooses the next word’s first letter. ` +
      `Every word in a row adds +${CHAIN_BONUS} chain bonus — a long chain is where the points live.`,
    ),
  );
  rules.append(twist);
  const controls = el('p', 'controls');
  controls.append(
    document.createTextNode('CONTROLS  ·  Mouse: click tiles and buttons.  Keyboard: '),
    el('kbd', '', 'A–Z'), document.createTextNode(' pick a letter · '),
    el('kbd', '', 'Backspace'), document.createTextNode(' undo · '),
    el('kbd', '', 'Enter'), document.createTextNode(' submit · '),
    el('kbd', '', 'Shift+R'), document.createTextNode(' re-weave · '),
    el('kbd', '', 'Space'), document.createTextNode(' start'),
  );
  const cta = el('div', 'cta');
  const startButton = el('button', 'start', 'START WEAVING — 90 SECONDS');
  startButton.id = 'btn-start';
  cta.append(startButton);
  const bestLine = el('p', 'best-line', '');
  bestLine.id = 'best-line';
  cta.append(bestLine);
  titleScreen.append(hero, rules, controls, cta);

  // ---- play screen ----
  const playScreen = el('main', 'play');
  playScreen.id = 'screen-play';
  const left = el('div', 'col-left');
  const loomBox = el('div', 'loom-box');
  const loomTile = el('div', 'loom-tile', '?');
  loomTile.id = 'loom-tile';
  const loomNote = el('div', 'loom-note');
  loomNote.append(
    el('b', '', 'Every word starts with this letter.'),
    el('span', 'sub', 'Spell a word, and its last letter becomes the next loom letter.'),
  );
  loomBox.append(loomTile, loomNote);
  left.append(loomBox);
  left.append(el('div', 'hand-label', 'YOUR HAND — CLICK TILES OR TYPE LETTERS'));
  const hand = el('div', 'hand');
  hand.id = 'hand';
  left.append(hand);
  const wordStrip = el('div', 'word-strip');
  wordStrip.id = 'word-strip';
  left.append(wordStrip);
  const actions = el('div', 'actions');
  const submitButton = el('button', 'big', 'SUBMIT  (Enter)');
  submitButton.id = 'btn-submit';
  const clearButton = el('button', 'big', 'CLEAR');
  clearButton.id = 'btn-clear';
  const reweaveButton = el('button', 'big', `RE-WEAVE (−${REWEAVE_COST})  (Shift+R)`);
  reweaveButton.id = 'btn-reweave';
  actions.append(submitButton, clearButton, reweaveButton);
  left.append(actions);
  const keysHint = el('p', 'keys-hint');
  keysHint.append(
    document.createTextNode('Type letters to pick tiles · '),
    el('kbd', '', 'Backspace'), document.createTextNode(' undo a tile · '),
    el('kbd', '', 'Enter'), document.createTextNode(' submit · '),
    el('kbd', '', 'Shift+R'), document.createTextNode(' fresh hand'),
  );
  left.append(keysHint);
  const feedback = el('p', 'info');
  feedback.id = 'feedback';
  left.append(feedback);
  const right = el('div', 'col-right');
  const chainPanel = el('div', 'panel');
  chainPanel.append(el('h2', '', 'WORDS WOVEN'));
  const chainList = el('ol', 'chain-list');
  chainList.id = 'chain-list';
  chainPanel.append(chainList);
  const chainEmpty = el('p', 'chain-empty', 'No words yet — weave your first word to start the chain.');
  chainEmpty.id = 'chain-empty';
  chainPanel.append(chainEmpty);
  const twistPanel = el('div', 'panel twist-reminder');
  twistPanel.append(
    el('b', '', 'Remember the twist: '),
    document.createTextNode('each word’s last letter is the next word’s first letter. Long chains earn +2 per word.'),
  );
  right.append(chainPanel, twistPanel);
  playScreen.append(left, right);

  // ---- end screen ----
  const overScreen = el('section', 'screen');
  overScreen.id = 'screen-over';
  overScreen.append(el('h1', 'end-title', 'TIME’S UP — THE LOOM RESTS'));
  const finalScore = el('p', 'final-score');
  finalScore.append(document.createTextNode('FINAL SCORE'));
  const finalScoreValue = el('b', '', '0');
  finalScoreValue.id = 'final-score';
  finalScore.append(finalScoreValue);
  overScreen.append(finalScore);
  const stats = el('div', 'stats');
  const statWords = el('div', 'stat-card');
  statWords.append(el('div', 'n', '0'), el('div', 'l', 'WORDS WOVEN'));
  statWords.firstChild.id = 'stat-words';
  const statChain = el('div', 'stat-card');
  statChain.append(el('div', 'n', '0'), el('div', 'l', 'LONGEST CHAIN'));
  statChain.firstChild.id = 'stat-chain';
  const statBest = el('div', 'stat-card');
  statBest.append(el('div', 'n', '—'), el('div', 'l', 'BEST WORD'));
  statBest.firstChild.id = 'stat-best';
  stats.append(statWords, statChain, statBest);
  overScreen.append(stats);
  const endWords = el('p', 'end-words');
  endWords.id = 'end-words';
  overScreen.append(endWords);
  const overCta = el('div', 'cta');
  const againButton = el('button', 'start', 'WEAVE AGAIN');
  againButton.id = 'btn-again';
  overCta.append(againButton);
  const overBest = el('p', 'best-line', '');
  overBest.id = 'over-best';
  overCta.append(overBest);
  overScreen.append(overCta);

  app.append(titleScreen, playScreen, overScreen);
  root.append(app);

  // ---- repaint from the game state ----
  function update() {
    scoreValue.textContent = String(game.score);
    chainValue.textContent = String(game.chain);
    timerValue.textContent = String(Math.ceil(game.timeLeft));
    timer.classList.toggle('low', game.screen === 'play' && game.timeLeft <= 15);
    titleScreen.style.display = game.screen === 'title' ? '' : 'none';
    playScreen.style.display = game.screen === 'play' ? '' : 'none';
    overScreen.style.display = game.screen === 'over' ? '' : 'none';
    header.style.display = game.screen === 'title' ? 'none' : '';

    if (game.screen === 'title') {
      bestLine.textContent = game.best > 0 ? `Best score so far: ${game.best}` : 'No rounds woven yet — your best score will live here.';
      return;
    }
    if (game.screen === 'over' && game.over) {
      finalScoreValue.textContent = String(game.over.score);
      statWords.firstChild.textContent = String(game.over.words);
      statChain.firstChild.textContent = String(game.over.bestChain);
      statBest.firstChild.textContent = game.over.bestWord
        ? `${game.over.bestWord.word} +${game.over.bestWord.points}`
        : '—';
      endWords.textContent = game.words.length > 0
        ? `Your chain: ${game.words.map((entry) => entry.word).join('  →  ')}`
        : 'No words woven this round.';
      overBest.textContent = game.best > 0 ? `Best score so far: ${game.best}` : '';
      return;
    }

    // play screen
    loomTile.textContent = game.loom;
    hand.replaceChildren();
    game.hand.forEach((letter, index) => {
      const tile = el('button', 'tile' + (game.picked.includes(index) ? ' picked' : ''), '');
      tile.dataset.tile = String(index);
      tile.append(document.createTextNode(letter));
      tile.append(el('span', 'val', String(LETTER_VALUES[letter] ?? 1)));
      hand.append(tile);
    });
    wordStrip.replaceChildren();
    const word = currentWord(game);
    if (word.length === 1) {
      wordStrip.append(el('span', 'hint', 'Click tiles or type letters to spell a word…'));
    } else {
      wordStrip.append(el('span', 'loom-ch', game.loom));
      for (const letter of word.slice(1)) wordStrip.append(document.createTextNode(letter));
    }
    submitButton.disabled = word.length < MIN_WORD;
    reweaveButton.textContent = `RE-WEAVE (−${REWEAVE_COST})  (Shift+R) · ${game.reweaves} left`;
    reweaveButton.disabled = game.reweaves <= 0;
    feedback.textContent = game.message;
    feedback.className = game.messageKind;
    feedback.id = 'feedback';
    chainList.replaceChildren();
    for (const entry of game.words.slice(-8)) {
      const row = el('li', entry === game.words[game.words.length - 1] ? 'latest' : '', '');
      row.append(el('span', '', `${entry.chain}. ${entry.word}`), el('span', 'pts', `+${entry.points}`));
      chainList.append(row);
    }
    chainEmpty.style.display = game.words.length === 0 ? '' : 'none';
  }

  function announce(message) {
    document.getElementById('status').textContent = message;
  }

  return {
    update,
    announce,
    controls: { startButton, againButton, submitButton, clearButton, reweaveButton, hand },
  };
}
