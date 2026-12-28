import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game.js';

// A deterministic clock keeps the game-state tests independent of animation time.
test('each bus must open its doors before the decision or forced boarding', (t) => {
  const originalSetTimeout = globalThis.setTimeout;
  const originalClearTimeout = globalThis.clearTimeout;
  const timers = new Map();
  let now = 0;
  let id = 0;
  globalThis.setTimeout = (fn, delay) => { const timer = ++id; timers.set(timer, { fn, at: now + delay }); return timer; };
  globalThis.clearTimeout = (timer) => timers.delete(timer);
  t.after(() => { globalThis.setTimeout = originalSetTimeout; globalThis.clearTimeout = originalClearTimeout; });
  const advance = (ms) => {
    const end = now + ms;
    while (true) {
      const next = [...timers].filter(([, timer]) => timer.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
      if (!next) break;
      now = next[1].at;
      timers.delete(next[0]);
      next[1].fn();
    }
    now = end;
  };
  const game = new Game(() => {}, { firstBusMs: 10, nextPersonMs: 20, forcedBoardMs: 5 });
  game.start();
  advance(10);
  assert.equal(game.state.phase, 'arriving');
  game.board();
  advance(100);
  assert.equal(game.state.phase, 'arriving');
  game.busReady();
  assert.equal(game.state.phase, 'bus');
  game.stay();
  assert.equal(game.state.phase, 'departing');
  advance(100);
  assert.equal(game.state.phase, 'departing');
  assert.equal(game.state.people, 2);
  game.busDeparted();
  assert.equal(game.state.phase, 'waiting');
  game.busDeparted();
  advance(40);
  assert.equal(game.state.phase, 'forced-arriving');
  advance(100);
  assert.equal(game.state.phase, 'forced-arriving');
  game.busReady();
  assert.equal(game.state.phase, 'forced');
  advance(4);
  assert.equal(game.state.phase, 'forced');
  advance(1);
  assert.equal(game.state.phase, 'ending');
  game.start();
  game.busReady();
  assert.equal(game.state.phase, 'waiting');
});
