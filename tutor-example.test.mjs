import test from 'node:test';
import assert from 'node:assert/strict';
import * as model from './model.js';
import { normalizeSearchQuery } from './search-query.js';

function ask(input, previous, context = 'feedbackCourse') {
  const text = normalizeSearchQuery(input);
  const kind = model.intentFor(text, 'general', null, context, previous);
  assert.equal(kind, 'example');
  const reply = model.exampleReply(text, context, previous);
  assert.equal(model.loadingStatus(kind, { context, example: reply }).text,
    reply.exampleTopic === 'unknown' ? 'Думаю' : 'Подбираю пример');
  return reply;
}

test('Просьба о примере имеет приоритет над поиском и темой открытого курса', () => {
  for (const prompt of ['Покажи пример по возвратам', 'Покажи на рабочем примере возвратам', 'Приведи пример возврата товара']) {
    const reply = ask(prompt);
    assert.match(reply.text, /кружку/);
    assert.doesNotMatch(reply.text, /обратная связь/);
    assert.equal(reply.ids, undefined);
  }
  assert.match(ask('Покажи пример по инвентаризации').text, /коробок/);
  assert.match(ask('Покажи пример', undefined, 'inventory').text, /коробок/);
});

test('Поправка меняет тему примера, явная просьба найти материалы запускает поиск', () => {
  const first = ask('Покажи на рабочем примере как дать обратную связь');
  assert.match(first.text, /поддерживающая/);
  const corrected = ask('я же тебя про возвраты спрашиваю', first);
  assert.match(corrected.text, /кружку/);
  const followUp = ask('А если на кружку была скидка 20%?', corrected);
  assert.match(followUp.text, /240/);
  for (const command of ['Найди материалы про возвраты', 'Покажи курсы по возвратам']) {
    assert.equal(model.intentFor(command, 'general', null, 'feedbackCourse', followUp), 'results');
  }
  assert.equal(model.intentFor('Как вернуть товар без чека?', 'general', null, 'feedbackCourse', followUp), 'answer');
});

test('Уточняем недостающую тему и продолжаем пример без материала', () => {
  const question = ask('Приведи пример', undefined, null);
  assert.match(question.text, /По какой теме привести пример/);
  assert.match(ask('возвраты', question, null).text, /кружку/);
  assert.match(ask('Приведи пример про переговоры', undefined, null).text, /клиент/);
});

test('Новая задача прерывает пример, а просьба продолжить сохраняет тему', () => {
  const first = ask('Покажи пример возврата товара');
  assert.match(ask('Покажи ещё пример', first).text, /возврат/);
  assert.match(ask('Приведи пример по этой статье', first, 'inventory').text, /коробок/);
  assert.equal(model.intentFor('Я хочу найти материалы про возвраты', 'general', null, null, first), 'results');
  assert.match(ask('Приведи пример про логистику').text, /По какой теме/);
  assert.match(ask('Покажи на рабочем примере логистику').text, /По какой теме/);
  assert.match(ask('Приведи пример', undefined, 'video').text, /недоступно/);
  assert.match(ask('Приведи пример из практики по этой статье', undefined, 'kbfile').text, /субботу/);
});
