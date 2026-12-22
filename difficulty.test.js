const assert = require('assert');
const { qid, level, ramp } = require('./difficulty');
assert.equal(qid(''), '811c9dc5');
assert.equal(qid('a'), 'e40c292c');            // FNV-1a reference vector
assert.equal(qid('Héllo'), qid('Héllo'));
const q = { quote: 'Here is looking at you, kid.' };
assert.equal(level(q, {}), 'easy');
assert.equal(level({ ...q, source: 'x' }, {}), 'medium');
assert.equal(level(q, { [qid(q.quote)]: { plays: 20, correct: 5 } }), 'hard');
assert.equal(level({ ...q, source: 'x' }, { [qid(q.quote)]: { plays: 20, correct: 18 } }), 'easy');
assert.equal(level(q, { [qid(q.quote)]: { plays: 9, correct: 0 } }), 'easy');  // too few plays to judge
// ramp: hardest first (game.js pops from the end, so the easiest line is dealt first), shuffle kept within a level.
const stats = { [qid('A')]: { plays: 20, correct: 5 } };
const line = (quote, source) => (source ? { quote, source } : { quote });
assert.deepEqual(ramp([line('C'), line('A', 'x'), line('B', 'x'), line('D')], stats).map(x => x.quote), ['A', 'B', 'C', 'D']);
console.log('difficulty ok');
