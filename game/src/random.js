// A tiny seeded random source (mulberry32) so a seed always deals the same game.
export function createRandom(seed) {
  let state = seed >>> 0;
  return function random() {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** An integer from 0 up to (but not including) `n`. */
export function randomInt(rng, n) {
  return Math.floor(rng() * n);
}

/** One element of `items`, uniformly. */
export function randomPick(rng, items) {
  return items[randomInt(rng, items.length)];
}

/** A shuffled copy of `items` (Fisher-Yates). */
export function shuffled(rng, items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = randomInt(rng, i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
