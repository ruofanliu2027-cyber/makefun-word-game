// Input: mouse clicks and keyboard, wired to the game's actions. Every handler
// mutates the game and then repaints the view, so the two stay in step.
import {
  clearPick, pickLetter, reweave, startRound, submitWord, togglePick, unpickLast,
} from './loom.js';

/** Wire the view's controls and the keyboard to `game`; repaint after each move. */
export function bindInput(game, view) {
  const { startButton, againButton, submitButton, clearButton, reweaveButton, hand } = view.controls;
  const { update, announce } = view;

  function begin() {
    startRound(game);
    update();
    announce('Playing. Ninety seconds.');
  }

  startButton.addEventListener('click', begin);
  againButton.addEventListener('click', begin);
  submitButton.addEventListener('click', () => {
    if (submitWord(game)) announce(game.message);
    update();
  });
  clearButton.addEventListener('click', () => { clearPick(game); update(); });
  reweaveButton.addEventListener('click', () => { reweave(game); update(); });
  hand.addEventListener('click', (event) => {
    const button = event.target.closest('[data-tile]');
    if (!button) return;
    togglePick(game, Number(button.dataset.tile));
    update();
  });

  document.addEventListener('keydown', (event) => {
    if (game.screen === 'title' || game.screen === 'over') {
      if (event.code === 'Space' || event.code === 'Enter') {
        event.preventDefault();
        begin();
      }
      return;
    }
    if (game.screen !== 'play') return;
    // Shift+R re-weaves: plain R is the letter R, so the shifted key owns the action.
    if (event.shiftKey && (event.key === 'r' || event.key === 'R')) {
      reweave(game);
      update();
      return;
    }
    if (/^[a-zA-Z]$/.test(event.key)) {
      if (pickLetter(game, event.key.toUpperCase())) update();
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      unpickLast(game);
      update();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (submitWord(game)) announce(game.message);
      update();
    }
  });
}
