import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { showSearchWhenReady, SEARCH_SHIMMER_MS } from './search-wait.js';

for (const [latency, expected] of [[250, 250], [720, 1200], [750, 1200], [1300, 1300], [2500, 2500]]) {
  test(`ответ за ${latency} мс появляется через ${expected} мс`, async t => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    let visible = false;
    let done = false;
    const result = new Promise(resolve => setTimeout(resolve, latency));
    const reply = showSearchWhenReady(result, () => { visible = true; }).then(() => { done = true; });
    const advance = async ms => {
      t.mock.timers.tick(ms);
      await new Promise(resolve => setImmediate(resolve));
    };
    if (latency > 400) {
      await advance(399);
      assert.equal(visible, false);
      await advance(1);
      assert.equal(visible, true);
    }
    await advance(expected - (visible ? 400 : 0) - 1);
    assert.equal(done, false);
    await advance(1);
    await reply;
    assert.equal(visible, latency > 400);
  });
}

test('белый блик проходит за 800 мс и замирает на 500 мс', () => {
  const css = readFileSync(new URL('./styles.css', import.meta.url), 'utf8');
  assert.equal(SEARCH_SHIMMER_MS, 800);
  assert.match(css, /rgb\(175, 182, 187\) 50%/);
  assert.match(css, /search-shimmer 1300ms linear infinite/);
  assert.match(css, /61\.53846%, 100%/);
});
