import test from 'node:test';
import assert from 'node:assert/strict';
import { shell } from './views.js';
import { scenarioPages, entryPage } from './demo-scenarios.js';
import { enterPage } from './context.js';

const view = page => shell(page, {query:''});
const sidebar = page => view(page).split('</aside>')[0];

test('Моя команда открывается из меню без материала и отдельного пункта в демо', () => {
  assert.match(sidebar('home'), /data-action="page:team"/);
  assert.equal(entryPage('home-icon','team'), 'team');
  assert.ok(!scenarioPages('home-icon').includes('team'));
  const chat = {};
  enterPage(chat, 'team');
  assert.equal(chat.welcomeGroup,'');
  assert.equal(chat.pageMaterial,null);
  assert.match(view('team'), /Поиск по всем сотрудникам/);
  assert.match(view('team'), /class="[^"]*ai-trigger/);
});

test('Вложенные пункты текстовые, активен только текущий пункт', () => {
  for (const [page,key] of [['team','team'],['track','track'],['catalog','catalog'],['library','library'],['rules','library']]) {
    const html = sidebar(page);
    assert.equal(html.match(/aria-current="page"/g)?.length,1);
    assert.ok(html.includes('data-action="page:'+key+'" aria-current="page"'));
    for (const [,body] of html.matchAll(/<div class="menu-items">(.+?)<\/div>/gs)) {
      assert.doesNotMatch(body,/class="icon/);
    }
  }
  assert.doesNotMatch(sidebar('home'),/aria-current/);
  assert.match(sidebar('home'),/aria-label="Свернуть меню"/);
});
