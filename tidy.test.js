// node --test: keeps the GitHub page tidy. quotes.test.js checks the README's line count,
// and CI checks its file links.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const read = file => fs.readFileSync(`${__dirname}/${file}`, 'utf8');

test('the README stays short', () => {
  assert.ok(read('README.md').split('\n').length <= 60, 'move the detail into docs/');
});

test('the pages visitors read have no long dashes', () => {
  const docs = fs.readdirSync(`${__dirname}/docs`).filter(f => f.endsWith('.md')).map(f => `docs/${f}`);
  for (const file of ['README.md', 'CONTRIBUTING.md', 'SECURITY.md', 'WHITEPAPER.md', ...docs]) {
    assert.ok(!/[\u2013\u2014]/.test(read(file)), `${file} has a long dash`);
  }
});

test('release run logs stay out of git', () => {
  assert.ok(read('.gitignore').split('\n').includes('.asc/runs/'));
});
