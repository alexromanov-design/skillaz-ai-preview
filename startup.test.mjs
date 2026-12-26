import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
test('Каждый модуль главной страницы загружается по одному URL', () => {
  const html = read('index.html');
  const urls = new Map();
  function visit(url) {
    const file = url.split('?')[0];
    if (urls.has(file)) return assert.equal(url, urls.get(file), file);
    urls.set(file, url);
    for (const [, dependency] of read(file).matchAll(/from ['"]\.\/([^'"]+\.js[^'"]*)['"]/g)) visit(dependency);
  }
  visit(html.match(/type="module" src="([^"]+)"/)[1]);
  for (const [, preload] of html.matchAll(/rel="modulepreload" href="([^"]+)"/g)) {
    assert.equal(urls.get(preload.split('?')[0]), preload);
  }
});

test('Шрифты и обложки первого экрана укладываются в бюджет загрузки', () => {
  const fonts = [...read('styles.css').matchAll(/url\("(assets\/Inter-[^"]+)"\)/g)];
  assert.equal(fonts.length, 3);
  const bytes = url => statSync(new URL(url, import.meta.url)).size;
  assert.ok(fonts.reduce((sum, [, url]) => sum + bytes(url), 0) < 200 * 1024);
  const covers = [...read('pages.js').matchAll(/'(negotiation[^']*|track-[01]\.[a-z]+)'/g)];
  for (const [, name] of covers.filter(([, name]) => name.includes('.'))) {
    assert.ok(bytes('assets/' + name) < 200 * 1024, name);
  }
});
