import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { panel } from './views.js';
import { answerSources } from './model.js';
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
  assert.equal((html.match(/class="source-row" href="material.html/g) || []).length, 11);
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
