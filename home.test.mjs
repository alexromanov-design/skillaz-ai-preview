import test from 'node:test';
import assert from 'node:assert/strict';
import { adjacentDemo, getDemoGroup } from './demo-scenarios.js';
import { shell } from './views.js';

test('На главной вход в Skillaz AI остаётся только в шапке', () => {
  assert.deepEqual(getDemoGroup('home-icon').scenarios, [['home-icon', 'Вход из шапки', 'home']]);
  assert.equal(adjacentDemo('home-icon', 1), 'general');
  assert.equal(adjacentDemo('general', -1), 'home-icon');
  const html = shell('home', { panel: '', query: '' });
  assert.match(html, /ai-trigger/);
  assert.doesNotMatch(html, /Найти материал|Спросить AI/);
});
