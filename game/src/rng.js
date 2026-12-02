// Seeded random numbers, so a screenshot scene with a fixed seed always
// plays out the same way. A small mulberry32 generator plus a few helpers
// the rest of the game uses instead of Math.random.

export function makeRng(seed) {
  let a = seed >>> 0;
  if (a === 0) a = 0x9e3779b9;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function range(rng, low, high) {
  return low + rng() * (high - low);
}

export function intIn(rng, low, high) {
  return low + Math.floor(rng() * (high - low + 1));
}

export function pickOne(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

// Turn a short seed string (or number) from the URL into a 32-bit seed.
export function seedFromText(text) {
  if (text === null || text === undefined || text === '') return 1;
  const asNumber = Number(text);
  if (Number.isFinite(asNumber) && String(text).trim() !== '') return asNumber >>> 0;
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
