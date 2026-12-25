import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { panel, shell } from './views.js';
import { answerSources, materials, returnsSearchReply, searchReply } from './model.js';
import { documents, sourceUrl, sourceBody, fileHeader } from './source-viewer.js';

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
test('Материал без привязки начинается сверху, у источника выделен фрагмент', () => {
  assert.doesNotMatch(sourceBody('coursefile', null), /<mark>/);
  assert.match(sourceBody('coursefile'), /<mark>/);
  assert.match(sourceBody('inventory', null), /инвентаризац/i);
  assert.match(sourceBody('course', null), /Возвраты в магазине/);
});

test('Только два файла базы знаний открываются в диалоге из карточки', () => {
  for (const id of Object.keys(materials)) {
    const html = panel({ messages: [{ role: 'assistant', ids: [id], materialExample: true }] }, { draft: '' });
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

test('Страница подсвечивает фрагмент только при наличии привязки', () => {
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

function resultCards(message) {
  return panel({ messages: [{ role: 'assistant', ...message, expanded: true }] }, { draft: '' })
    .match(/<a class="material-card [^]*?<\/a>/g);
}

test('В большой выдаче и при поиске файлов чек-лист открывается на странице из подсказки', () => {
  for (const reply of [returnsSearchReply(), searchReply('найди файл')]) {
    const card = resultCards(reply).find(html => html.includes('Чек-лист кассира'));
    assert.match(card, /На стр. 2 — что проверить перед оформлением возврата/);
    assert.match(card, /href="material.html\?id=kbfile#fragment" data-material-preview="kbfile"/);
    assert.match(sourceBody('kbfile').split('</article>')[1], /<mark>Уточните дату покупки/);
  }
});

test('Уточнение меняет переход по той же памятке курса только для карточки с номером страницы', () => {
  const ordinary = resultCards(returnsSearchReply('short'))[1];
  const specific = resultCards(returnsSearchReply('receipt'))[1];
  assert.match(ordinary, /href="index.html\?screen=coursefile" target="_blank"/);
  assert.match(specific, /На стр. 4/);
  assert.match(specific, /href="index.html\?screen=coursefile#source-fragment" target="_blank"/);
  assert.doesNotMatch(specific, /data-material-preview/);
});

test('Цитата в карточке ведёт к тексту статьи, общее описание не задаёт фрагмент', () => {
  const cards = resultCards(returnsSearchReply());
  const lesson = cards.find(html => html.includes('screen=lesson'));
  assert.ok(lesson.includes(documents.lesson.quote));
  assert.ok(lesson.includes(sourceUrl('lesson')));
  assert.match(cards.find(html => html.includes('screen=video')), /href="index.html\?screen=video"/);
  assert.match(cards[0], /href="index.html\?screen=article"/);
});

test('В меню PDF три быстрых действия и отдельный вход без отправки', () => {
  const header = fileHeader('kbfile', true);
  assert.doesNotMatch(header, /target="_blank"|Открыть в новой вкладке/);
  assert.match(header, /Скачать файл/);
  assert.match(header, /Закрыть предпросмотр/);
  assert.match(header, /Skillaz AI/);
  assert.deepEqual([...header.matchAll(/data-file-action="(\w+)">([^<]+)</g)].map(m => m.slice(1)), [
    ['explain','Объясни проще'], ['example','Приведи пример'],
    ['practice','Потренируй меня'], ['ask','Спросить в чате']
  ]);
});

test('В чате файла можно свернуть панель и продолжить тот же диалог', () => {
  const chat = { context: 'kbfile', messages: [{ role:'user', text:'Мой вопрос' }] };
  const output = panel(chat, { draft:'Черновик', inFile:true });
  assert.match(output, /Мой вопрос/);
  assert.match(output, /Черновик/);
  assert.match(output, /Чек-лист кассира/);
  assert.match(output, /aria-label="Свернуть чат"/);
  assert.doesNotMatch(output, /entry:new|Закрыть панель/);
});

test('Вход из файла доступен из выдачи без подсказки о странице', () => {
  const result = searchReply('Найди чек-лист кассира');
  assert.deepEqual(result.ids, ['kbfile']);
  assert.match(resultCards(result)[0], /href="material.html\?id=kbfile"/);
});

test('Быстрое действие показывает файл в отправленном вопросе без повторного чипа', () => {
  const turn = { role:'user', text:'Объясни проще', context:'kbfile', showContext:true };
  const chat = { context:'kbfile', messages:[turn] };
  const html = panel(chat, { draft:'', inFile:true, quickFileAction:true });
  assert.match(html, /context-reference/);
  assert.doesNotMatch(html, /class="open-context"/);
});
