import test from 'node:test';
import assert from 'node:assert/strict';
import { adjacentDemo, getDemoGroup } from './demo-scenarios.js';
import { shell, panel } from './views.js';
import { searchReply, intentFor, welcomeDrafts, reportExample } from './model.js';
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
test('В плеере единственный вход в чат через шапку, в базе знаний остаются действия', () => {
  assert.equal(page('article').match(/data-action="ask:/g).length, 4);
  for (const id of ['feedback','lesson','followup','video','scorm','coursefile']) {
    const html = page(id);
    assert.ok(html.includes('class="topbar"'), id);
    assert.equal(html.match(/data-action="entry:general"/g)?.length, 1, id);
    assert.doesNotMatch(html, /article-actions|rail-tab|data-action="ask:/);
  }
  for (const id of ['test','assignment','survey','quiz']) {
    assert.doesNotMatch(page(id,{panel:'assistant-panel'}), /assistant-panel|ai-trigger|data-action="ask:/);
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
test('Чат открывается поверх плеера, переход к следующему занятию остаётся под статьёй', () => {
  const html = page('feedback',{panel:'<aside id="assistant-panel"></aside>'});
  assert.match(html, /class="lesson-copy"[^]*?page:quiz[^]*?<\/main>[^]*?id="assistant-panel"/);
  assert.doesNotMatch(html, /class="rail"|lesson-info|data-action="fold"/);
});

test('Все группы стартового экрана подставляют заготовки, в том числе при выбранном курсе', () => {
  for (const context of [null, 'feedbackCourse', 'feedback', 'kbfile']) {
    const html = panel({messages: [], hasAdaptation: true, context, pageMaterial: context}, {draft: ''});
    const groups = html.split('class="welcome-groups"')[1].split('</section>')[0];
    const actions = [...groups.matchAll(/data-action="([^"]+)"/g)].map(match => match[1]);
    assert.equal(actions.length, 12);
    for (const action of actions) assert.match(action, /^draft:/);
  }
});

test('Заготовки поиска и тьютора совпадают с макетами и оставляют пробел для продолжения', () => {
  const html = panel({messages: []}, {draft: ''});
  const drafts = [...html.matchAll(/data-action="draft:(\w+)"/g)].map(([,id]) => welcomeDrafts[id]);
  assert.deepEqual(drafts, [
    'Найди материал по ', 'Найди инструкцию по ', 'Найди обучение по ', 'Собери материалы по теме ',
    'Объясни проще ', 'Покажи на рабочем примере ', 'Дай упражнение на ',
    'Посоветуй обучение по ', 'Помоги составить план действий для '
  ]);
  assert.equal(intentFor('Покажи на рабочем примере как дать обратную связь', 'general'), 'example');
});

test('Два примера из отчёта сохраняют подзаголовки, курсив и общий вывод при анимации и после неё', () => {
  const reply = {role:'assistant', ...reportExample};
  for (const reveal of [undefined, new Set([reply])]) {
    const html = panel({messages:[reply]}, {draft:'', reveal}).replace(/<\/?span[^>]*>/g, '');
    assert.match(html, /<strong>В рабочем чате<\/strong>/);
    assert.match(html, /<em>«Спасибо за отчёт![^<]+<\/em>/);
    assert.match(html, /<strong>На встрече<\/strong>/);
    assert.match(html, /<em>«Давай посмотрим[^<]+<\/em>/);
    assert.match(html, /<p>В обоих случаях вы называете, чего не хватает в отчёте, и объясняете, зачем вам нужна сумма\.<\/p>/);
  }
});
