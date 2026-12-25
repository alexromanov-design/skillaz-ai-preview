import test from 'node:test';
import assert from 'node:assert/strict';
import { adjacentDemo, getDemoGroup } from './demo-scenarios.js';
import { shell, panel } from './views.js';
import { searchReply, intentFor } from './model.js';
import { requests } from './pages.js';
import { enterPage } from './context.js';

const page = (id, options) => shell(id, { panel: '', query: '', ...options });
test('Входы сгруппированы по задачам, выходы встроены', () => {
  const ids = getDemoGroup('home-icon').scenarios.map(([id]) => id);
  assert.deepEqual(ids, ['home-icon','entry-player','entry-article','entry-file','entry-search','entry-empty']);
  assert.equal(adjacentDemo(ids.at(-1), 1), 'general');
  for (const id of ['home','course','program']) {
    assert.equal(page(id).match(/data-action="entry:/g).length, 1);
    assert.match(page(id), /ai-trigger/);
  }
});
test('Старт зависит от страницы', () => {
  for (const id of ['home','catalog','library','track','course','program','article']) {
    const chat = {};
    enterPage(chat, id);
    const material = ['course','program','article'].includes(id);
    assert.equal(chat.welcomeGroup, material ? 'tutor' : id === 'home' ? '' : 'search');
    assert.equal(chat.context, material ? id : undefined);
  }
});
test('В статьях одни и те же действия, у плеера нет общей шапки', () => {
  for (const id of ['article','feedback','lesson']) {
    assert.equal(page(id).match(/data-action="ask:/g).length, 4);
    assert.equal(page(id).includes('ai-trigger'), id === 'article');
  }
  for (const id of ['test','assignment','survey']) {
    assert.doesNotMatch(page(id, { folded: true }), /Чат Skillaz AI|ai-trigger|data-action="ask:/);
  }
});
test('Перенос запроса и подбор обучения — разные входы', () => {
  for (const id of ['track','library','catalog']) {
    assert.match(page(id, { query: '<возврат>' }), /entry:query/);
    assert.doesNotMatch(page(id, { query: '<возврат>' }), /<возврат>/);
    assert.doesNotMatch(page(id), /entry:query/);
  }
  assert.match(page('track', { filtered: true }), /Сбросить/);
  assert.match(page('track', { unassigned: true }), /entry:recommend/);
});

test('Подписи карточек и источников доступны во всех сценариях', () => {
  for (const message of [searchReply('Найди инструкцию по инвентаризации'), {steps:['Итог'],ids:['feedback'],citations:[]}]) {
    const html = panel({messages:[{role:'assistant',...message}]},{draft:''});
    assert.doesNotMatch(html,/undefined/);
  }
});
test('Запросы из статьи распознаются и после ручного ввода', () => {
  for (const [kind,[,text]] of Object.entries(requests)) assert.equal(intentFor(text,'general'),kind);
  assert.equal(intentFor('Подбери мне обучение','general'),'choose');
  assert.equal(intentFor('Найди обязательное обучение','general'),'results');
});
test('В свёрнутом состоянии можно вернуться к чату только из доступного элемента', () => {
  assert.match(page('feedback',{folded:true}),/Чат Skillaz AI/);
  assert.doesNotMatch(page('quiz',{folded:true,panel:'assistant-panel'}),/Чат Skillaz AI|assistant-panel/);
  const expanded=page('feedback',{panel:'assistant-panel'});
  assert.match(expanded,/Содержание<\/button>assistant-panel/);
  assert.doesNotMatch(expanded,/Далее/);
});
