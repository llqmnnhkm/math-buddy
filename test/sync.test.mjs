// Cloud sync merge rules. Run with: node test/sync.test.mjs
import assert from 'node:assert/strict';
import { mergeStates } from '../src/db.js';

const P = (id, updated, stars = 0) => ({ id, name: id, stars, updated });

// The newer copy of each player wins, from either side.
let m = mergeStates({ profiles: [P('a', 10, 1), P('b', 50, 2)], deleted: {} }, { profiles: [P('a', 20, 9), P('b', 40, 8)], deleted: {} });
assert.deepEqual(m.profiles.map(p => [p.id, p.stars]), [['a', 9], ['b', 2]]);

// Players that exist on only one side are kept, local order first.
m = mergeStates({ profiles: [P('a', 1)], deleted: {} }, { profiles: [P('c', 1), P('a', 1)], deleted: {} });
assert.deepEqual(m.profiles.map(p => p.id), ['a', 'c']);

// A deletion removes the player on the other device too...
m = mergeStates({ profiles: [P('a', 5)], deleted: {} }, { profiles: [], deleted: { a: 9 } });
assert.deepEqual(m.profiles, []);
assert.equal(m.deleted.a, 9);

// ...unless the player was played again after it was deleted elsewhere.
m = mergeStates({ profiles: [P('a', 12)], deleted: {} }, { profiles: [], deleted: { a: 9 } });
assert.deepEqual(m.profiles.map(p => p.id), ['a']);

// Deleted lists from both sides are combined, keeping the latest time.
m = mergeStates({ profiles: [], deleted: { x: 3, y: 7 } }, { profiles: [], deleted: { x: 5 } });
assert.deepEqual(m.deleted, { x: 5, y: 7 });

// Old players saved before sync existed (no time) lose to any changed copy, but survive alone.
m = mergeStates({ profiles: [{ id: 'old', name: 'Old', stars: 3 }], deleted: {} }, { profiles: [P('old', 4, 7)], deleted: {} });
assert.equal(m.profiles[0].stars, 7);
m = mergeStates({ profiles: [{ id: 'old', name: 'Old', stars: 3 }], deleted: {} }, { profiles: [], deleted: {} });
assert.equal(m.profiles[0].stars, 3);

console.log('sync tests passed');
