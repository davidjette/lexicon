// Runs the same fight many times off the main thread.

import { Encounter } from '../engine/combat.js?v=myethrk1';
import { setupFromState } from '../data/build.js?v=myethrk1';
import { tally } from '../engine/stats.js?v=myethrk1';
import { installTexts } from '../dm-loader.js?v=myethrk1';

self.onmessage = async (e) => {
  const { state, n, seed0, dmTexts, library } = e.data;
  const runs = [];
  try {
    // the library first: a pack's fights may name its characters, and are left out if they are not there
    if (library) await import('../library/index.js?v=myethrk1');
    if (dmTexts) await installTexts(dmTexts);
    for (let i = 0; i < n; i++) {
      runs.push(new Encounter(setupFromState(state, seed0 + i, true)).start().runToEnd());
      if (i % 20 === 0) self.postMessage({ progress: i / n });
    }
    self.postMessage({ progress: 1, done: tally(runs) });
  } catch (err) {
    self.postMessage({ error: String(err && err.stack ? err.stack : err) });
  }
};
