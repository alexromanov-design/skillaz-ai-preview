import test from 'node:test';
import assert from 'node:assert/strict';
import { demoGroups } from './demo-scenarios.js';
import { clarificationChoice, returnsSearchReply } from './model.js';

test('Шесть примеров уточнения доступны через панель', () => {
  const group = demoGroups.find(g => g.id === 'clarify');
  assert.equal(new Set(group.scenarios.map(([key]) => key)).size, 6);
});

const choices = returnsSearchReply().clarification;
for (const [text, expected] of [
  ['нет чека', 'receipt'], ['покупатель потерял чек', 'receipt'],
  ['заказ через интернет', 'online'], ['Общие правила', 'general'],
  ['Обучение по теме', 'learning'], ['Найди курс по переговорам', undefined],
  ['Хочу видео', undefined], ['Как оформить возврат без чека?', undefined]
]) {
  test(text, () => assert.equal(clarificationChoice(choices, text), expected));
}
