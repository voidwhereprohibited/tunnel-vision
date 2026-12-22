import test from 'node:test';
import assert from 'node:assert/strict';
import { readyState, rolesForRound, decideWinner } from '../src/duel.js';

test('both players must be ready to start', () => {
  assert.deepEqual(readyState(false, false), { left: false, right: false, ready: false });
  assert.deepEqual(readyState(true, false), { left: true, right: false, ready: false });
  assert.deepEqual(readyState(false, true), { left: false, right: true, ready: false });
  assert.deepEqual(readyState(true, true), { left: true, right: true, ready: true });
});

test('players swap roles for round two', () => {
  assert.deepEqual(rolesForRound(1), { worker: 'left', hunter: 'right' });
  assert.deepEqual(rolesForRound(2), { worker: 'right', hunter: 'left' });
});

test('higher score wins and equal scores draw', () => {
  assert.equal(decideWinner(12, 8), 'left');
  assert.equal(decideWinner(8, 12), 'right');
  assert.equal(decideWinner(8, 8), 'draw');
});