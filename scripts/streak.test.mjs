import assert from 'node:assert/strict';
import { test } from 'node:test';
import { drawCard, summarize } from './streak.mjs';

const days = (...counts) => counts.map((count, i) => ({ date: `2026-01-${String(i + 1).padStart(2, '0')}`, count }));

test('counts today when it has a contribution', () => {
  const s = summarize(days(0, 1, 2, 3), '2026-01-04');
  assert.deepEqual([s.current, s.longest, s.doneToday], [3, 3, true]);
});
test('keeps the streak alive while today is still open', () => {
  const s = summarize(days(1, 1, 0), '2026-01-03');
  assert.deepEqual([s.current, s.doneToday], [2, false]);
});
test('ends the streak after a missed day', () => {
  assert.equal(summarize(days(1, 1, 0, 0), '2026-01-04').current, 0);
});
test('ignores days after today', () => {
  assert.equal(summarize(days(1, 1, 0, 0), '2026-01-02').current, 2);
});
test('draws every size of streak', () => {
  for (const n of [0, 1, 45, 365]) {
    const s = { ...summarize(days(1, 1), '2026-01-02'), current: n };
    for (const theme of ['dark', 'light']) assert.match(drawCard(s, theme), /^<svg/);
  }
});
