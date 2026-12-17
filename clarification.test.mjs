import { test } from 'node:test';
import assert from 'node:assert/strict';
import { demoGroups } from './demo-scenarios.js';

test('Раздел уточнений отсутствует в общем прототипе', () => {
  assert.ok(!demoGroups.some(group => group.id === 'clarify'));
});

import { answer } from './clarification-answer.js';
for (const [text, ids] of [
  ['Покупатель потерял чек', ['lesson', 'coursefile']],
  ['Хочу видео, где показывают возврат на кассе', ['video']],
  ['Найди обучение по переговорам с клиентами', ['negotiation', 'negotiationProgram']],
  ['Заказ через интернет', ['webinar']]
]) {
  test(text, () => assert.deepEqual(answer(text).ids, ids));
}
