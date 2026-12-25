import test from 'node:test';
import assert from 'node:assert/strict';
import * as navigation from './demo-scenarios.js';
import * as pages from './pages.js';
import { intentFor } from './model.js';
import { shell } from './views.js';

test('Переключатель ограничен задачей, стрелки останавливаются на границах', () => {
  const { scenarioPages, adjacentPage, entryPage } = navigation;
  assert.deepEqual(scenarioPages('home-icon'), ['home','track','catalog','library','course','program']);
  assert.deepEqual(scenarioPages('entry-search'), ['track','catalog','library']);
  for (const id of ['entry-player','entry-article','entry-empty','general','understand','materials']) {
    assert.deepEqual(scenarioPages(id), []);
  }
  assert.equal(entryPage('entry-player','home'), 'feedback');
  assert.equal(entryPage('entry-empty','catalog'), 'track');
  assert.equal(entryPage('entry-search','course'), 'track');
  assert.equal(adjacentPage('entry-search','track',-1), undefined);
  assert.equal(adjacentPage('entry-search','track',1), 'catalog');
  assert.equal(adjacentPage('entry-search','library',1), undefined);
  assert.equal(adjacentPage('entry-player','feedback',1), undefined);
  assert.ok(scenarioPages('context-search').includes('coursefile'));
  assert.ok(scenarioPages('context-switch').includes('article'));
});

test('Запрос поиска становится фразой, фильтр учитывается при пустой строке', () => {
  assert.equal(pages.searchDraft(' возврат без чека '), 'Найди материалы по теме «возврат без чека»');
  assert.equal(pages.searchDraft(' '), 'Найди обязательное обучение');
});

test('Файлы открываются в просмотрщике, статьи остаются страницами базы знаний', () => {
  const list = pages.knowledge('library', { query:'' });
  for (const id of ['pdf','kbfile']) {
    assert.ok(list.includes('data-material-preview="'+id+'"'));
    assert.ok(!list.includes('page:'+id+'"'));
  }
  assert.match(list,/page:article/);
});

test('В каталоге свои фильтры, отдельные списки программ и курсов', () => {
  const view = catalog => shell('catalog',{query:'',catalog});
  const html = view({});
  assert.match(html,/Форматы/);
  assert.match(html,/Категории/);
  assert.match(html,/Программы<.*Курсы</s);
  assert.doesNotMatch(html,/Тип назначения|data-action="layout"/);
  assert.equal(view({kind:['Программа курсов']}).match(/class="learning-card"/g).length,3);
  assert.match(view({category:['Продажи'],kind:['Программа курсов']}),/page:negotiationProgram/);
  assert.match(view({category:['Управление'],kind:['Программа курсов']}),/entry:query/);
  assert.doesNotMatch(view({category:['Управление']}),/class="learning-card" data-action="page:program"/);
});

test('Из карточки курса можно вернуться в исходный каталог', () => {
  for (const id of ['course','feedbackCourse','negotiation','negotiationProgram']) {
    assert.match(shell(id,{fromList:'catalog'}), /<main[^>]*>[^]*?class="page-content detail">\s*<div><button[^>]*data-action="page:catalog"/);
  }
  assert.equal(navigation.entryPage('home-icon','article'), 'article');
});

test('Тьютор открывает курс, четыре разбора статьи и подбор обучения', () => {
  const group = navigation.getDemoGroup('tutor-start');
  assert.equal(group.label, 'Тьютор');
  assert.deepEqual(group.scenarios.map(([,label]) => label), [
    'Старт с контекстом', 'Пересказать кратко', 'Объяснить проще',
    'Разобраться в материале', 'Привести пример', 'Подбор обучения'
  ]);
  assert.deepEqual(navigation.demos['tutor-start'].slice(1,3), ['', 'feedbackCourse']);
  const intents = group.scenarios.slice(1,5).map(([id,,mode,prompt,context]) => {
    assert.equal(context, 'feedback');
    assert.equal(navigation.getDemoGroup(id), group);
    return intentFor(prompt, mode, null, context);
  });
  assert.deepEqual(intents, ['summary','explain','understand','example']);
  assert.equal(navigation.adjacentDemo('example', 1), 'recommendations');
});
