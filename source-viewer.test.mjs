import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { panel, shell } from './views.js';
import { answerSources, materials } from './model.js';
import { documents, sourceUrl, sourceBody } from './source-viewer.js';

function reply(scenario) {
  return panel({ messages: [{ role: 'assistant', steps: ['1','2','3'], ...answerSources(scenario) }] }, { draft: '' });
}

test('Общий источник ведёт к статье', () => {
  assert.ok(reply('answer-single').includes(sourceUrl('lesson')));
});

test('Ссылки, +3 и общий список ведут к соответствующим фрагментам', () => {
  const html = reply('answer');
  for (const id of answerSources('answer').ids) {
    assert.ok(html.includes(sourceUrl(id)));
    assert.match(sourceBody(id), /<mark>/);
  }
  assert.ok(html.includes(sourceUrl('lesson', 2)));
  assert.notEqual(sourceUrl('lesson'), sourceUrl('lesson', 2));
  assert.match(sourceBody('lesson', 2), /<mark>Если покупку найти не удалось/);
  assert.match(sourceBody('lesson'), /<mark>Откройте журнал/);
  const links = html.match(/<a class="(?:source-row|citation)"[^>]*>/g);
  assert.equal(links.filter(tag => tag.includes('class="source-row"')).length, 11);
  for (const tag of links) {
    if (/material\.html\?id=(kbfile|pdf)#fragment/.test(tag)) {
      assert.match(tag, /data-material-preview/);
    } else {
      assert.match(tag, /index\.html\?screen=(lesson|coursefile|article)#(source-fragment|source-missing)/);
      assert.match(tag, /target="_blank" rel="noopener"/);
      assert.doesNotMatch(tag, /data-material-preview/);
    }
  }
});

test('Страница PDF и ссылка на скачивание соответствуют материалу', () => {
  for (const id of ['kbfile', 'pdf', 'coursefile']) {
    const { page, pages } = documents[id];
    const buffer = readFileSync(new URL('./assets/' + id + '.pdf', import.meta.url));
    assert.equal(buffer.toString('ascii', 0, 5), '%PDF-');
    assert.equal((buffer.toString('latin1').match(/\/Type \/Page\b/g) || []).length, pages.length);
    assert.ok(sourceBody(id).split('</article>')[page - 1].includes('<mark>'));
  }
});
test('Просмотр из выдачи начинается сверху, у источника остаётся выделенный фрагмент', () => {
  assert.doesNotMatch(sourceBody('coursefile', null), /<mark>/);
  assert.match(sourceBody('coursefile'), /<mark>/);
  assert.match(sourceBody('inventory', null), /инвентаризац/i);
  assert.match(sourceBody('course', null), /Возвраты в магазине/);
});

test('Только два файла базы знаний открываются в диалоге из карточки', () => {
  for (const id of Object.keys(materials)) {
    const html = panel({ messages: [{ role: 'assistant', ids: [id] }] }, { draft: '' });
    const card = html.match(/<a class="material-card [^>]+>/)?.[0];
    assert.ok(card, id);
    if (['kbfile', 'pdf'].includes(id)) {
      assert.ok(card.includes('data-material-preview="' + id + '"'));
      assert.ok(card.includes('href="material.html?id=' + id + '"'));
    } else {
      assert.ok(card.includes('href="index.html?screen=' + id + '" target="_blank" rel="noopener"'), id);
      assert.doesNotMatch(card, /data-material-preview/);
    }
  }
});

test('На странице из источника подсвечен нужный фрагмент, из выдачи выделения нет', () => {
  for (const id of ['article','rules','lesson','feedback','longArticle','inventory','coursefile','returnsMemo']) {
    const view = source => shell(id,{query:'',source});
    assert.doesNotMatch(view(false), /<mark>/);
    assert.match(view('source-fragment'), /<mark>/, id);
    assert.match(view('source-fragment'), /<h1>/);
  }
  assert.match(shell('lesson', {source:'source-missing'}), /<mark>Если покупку найти не удалось/);
  assert.match(shell('lesson', {source:'source-fragment'}), /<mark>Откройте журнал/);
  assert.match(shell('coursefile', {source:'source-fragment'}), /стр. 4 из 6[^]*<mark>Перед оформлением/);
});
