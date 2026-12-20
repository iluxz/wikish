// wikish — seeded PRNG + string hashing
// same word => same article, forever
const PRNG = (function () {
  function xmur3(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    return function () {
      h = Math.imul(h ^ (h >>> 16), 2246822507);
      h = Math.imul(h ^ (h >>> 13), 3266489909);
      return (h ^= h >>> 16) >>> 0;
    };
  }

  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeRng(seedStr) {
    const seed = xmur3(seedStr)();
    const rand = mulberry32(seed);
    return {
      float: () => rand(),
      int: (min, max) => Math.floor(rand() * (max - min + 1)) + min,
      chance: (p) => rand() < p,
      pick: (arr) => arr[Math.floor(rand() * arr.length)],
      shuffle: (arr) => {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i--) {
          const j = Math.floor(rand() * (i + 1));
          [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
      },
      sample: (arr, n) => {
        const a = arr.slice();
        const out = [];
        for (let i = 0; i < n && a.length; i++) {
          const j = Math.floor(rand() * a.length);
          out.push(a.splice(j, 1)[0]);
        }
        return out;
      },
      seed,
    };
  }

  return { makeRng };
})();
