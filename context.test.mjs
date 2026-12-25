import test from 'node:test';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { panel } from './views.js';
import { materials, intentFor, searchReply } from './model.js';
import { adjacentDemo, getDemoGroup, demos } from './demo-scenarios.js';
import { contextIcons, enterPage, removeContext, userTurn, resolveLink, contextExamples } from './context.js';

const session = () => ({ messages: [], context: null, hasAdaptation: false });
const html = chat => panel(chat, { draft: '' });
test('Удаление меняет чип, но не старт и не порядок групп', () => {
  const chat = session();
  enterPage(chat, 'course');
  const before = html(chat);
  assert.match(before, /context-chip/);
  assert.doesNotMatch(before, /Сменить|context-picker|class="context"/);
  assert.ok(before.indexOf('Помочь с обучением') < before.indexOf('Найти материалы'));
  removeContext(chat);
  assert.equal(html(chat).split('<footer')[0], before.split('<footer')[0]);
  enterPage(chat, 'home');
  enterPage(chat, 'course');
  assert.equal(chat.context, null);
  enterPage(chat, 'lesson');
  assert.equal(chat.context, 'lesson');
  enterPage(chat, 'course');
  assert.equal(chat.context, 'course');
  enterPage(chat, 'home');
  assert.equal(chat.context, 'course');
  assert.doesNotMatch(html(chat), /name="skillaz-welcome-groups" open/);
});
test('В истории сохраняется каждый выбор, подпись только при смене', () => {
  const chat = session();
  for (const id of ['course','course','article',null,'article']) {
    chat.context = id;
    chat.messages.push(userTurn(chat, '<текст>'));
    chat.messages.push({ role: 'assistant', text: 'ответ' });
  }
  assert.deepEqual(chat.messages.filter(m => m.role === 'user').map(m => m.context), ['course','course','article',null,'article']);
  const output = html(chat);
  assert.equal(output.match(/class="context-reference"/g).length, 3);
  assert.match(output, /href="index\.html\?screen=course" target="_blank" rel="noopener"/);
  assert.ok(output.includes('&lt;текст&gt;'));
});
test('Недоступная подпись сохраняет иконку, без названия и перехода', () => {
  const chat = session();
  contextExamples['context-unavailable'](chat);
  assert.match(html(chat), /context-course.svg.*Материал недоступен/);
  assert.doesNotMatch(html(chat), /Возвраты в магазине|href="index\.html\?screen=course"/);
});
test('Локальные ссылки на материалы проверяются по адресу и каталогу', () => {
  const base = 'https://example.org/skillaz-ai-preview/';
  assert.equal(resolveLink('Упражнение по ' + base + '?screen=negotiation', base), 'negotiation');
  assert.equal(resolveLink(base + 'material.html?id=lesson#fragment', base), 'lesson');
  assert.equal(resolveLink('https://outside.test/?screen=course', base), false);
  assert.equal(resolveLink(base + '?screen=constructor', base), false);
  assert.equal(resolveLink('Дай упражнение', base), undefined);
});
test('Все типы имеют локальные иконки, сценарии доступны из панели', () => {
  assert.equal(getDemoGroup('context-article').label, 'Контекст');
  assert.equal(adjacentDemo('context-article', 1), 'context-none');
  assert.equal(getDemoGroup('context-history').scenarios.length, 10);
  for (const id of ['context','context-long','context-sources','context-scroll','context-remove']) {
    assert.equal(demos[id], undefined);
  }
  for (const [id, glyph] of Object.entries(contextIcons)) {
    assert.ok(materials[id]);
    assert.ok(statSync(new URL('./assets/context-' + glyph + '.svg', import.meta.url)).size);
  }
  for (const id of Object.keys(contextExamples)) assert.equal(getDemoGroup(id).id, 'context');
});
test('Запросы на другую тему прерывают упражнение, подсказка и попытка остаются в нём', () => {
  const route = text => intentFor(text, 'general', 'exercise');
  assert.equal(route('Найди инструкцию по инвентаризации'), 'results');
  assert.deepEqual(searchReply('Найди инструкцию по инвентаризации').ids, ['inventory']);
  assert.equal(route('Что у меня сегодня по адаптации?'), 'adaptation');
  assert.equal(route('Объясни первый пункт'), 'explain');
  assert.equal(route('Дай подсказку'), 'hint');
  assert.equal(route('Сначала я найду покупку на кассе'), 'feedback');
});
test('Чип и подпись в истории открывают страницу или файл базы знаний', () => {
  for (const id of Object.keys(contextIcons)) {
    const chat = session();
    enterPage(chat, id);
    chat.messages.push(userTurn(chat, 'Вопрос'));
    const output = html(chat);
    for (const cls of ['context-reference', 'open-context']) {
      const link = output.match(new RegExp('<a class="' + cls + '"[^>]*>'))?.[0];
      assert.ok(link, id + ' ' + cls);
      if (['kbfile', 'pdf'].includes(id)) {
        assert.ok(link.includes('data-material-preview="' + id + '"'));
      } else {
        assert.ok(link.includes('href="index.html?screen=' + id + '" target="_blank" rel="noopener"'), id);
        assert.doesNotMatch(link, /data-material-preview/);
      }
    }
    assert.match(output, /<button type="button" class="remove-context"/);
    assert.doesNotMatch(html({ ...chat, pending: 'exercise' }), /composer-actions/);
  }
});
test('Карточки короткой выдачи ведут на страницы с начала материала', () => {
  const chat = session();
  contextExamples['context-search'](chat);
  assert.equal(html(chat).match(/class="material-card /g)?.length, 3);
  assert.doesNotMatch(html(chat), /data-material-preview|#fragment|#source-fragment/);
});
