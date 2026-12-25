import test from 'node:test';
import assert from 'node:assert/strict';
import { tutorReply, examples } from './tutor.js';
import { demos } from './demo-scenarios.js';
import { resolveLink } from './context.js';
import { loadingStatus, intentFor } from './model.js';

test('Все примеры проходят через тот же обработчик, что и ручной запрос', () => {
  for (const [id, variants] of Object.entries(examples)) {
    for (const [key, [, context, prompt, next]] of Object.entries(variants)) {
      const input = prompt || demos[id][1];
      const first = tutorReply(input, context, null, resolveLink(input, 'https://example.org/'));
      assert.ok(first?.text || first?.steps, id + ' ' + key);
      for (const text of next ? [next] : first.options || []) {
        const reply = tutorReply(text, context, first);
        assert.ok(reply?.text && !reply.options, text);
      }
    }
  }
});

test('Пересказ сохраняет структуру и учитывает уточнение', () => {
  const overview = tutorReply('Перескажи статью кратко', 'feedback');
  assert.equal(overview.bullets.length, 3);
  assert.equal(overview.ids, undefined);
  assert.match(tutorReply('А теперь одной фразой', 'feedback', overview).text, /цель разговора/);
  const steps = tutorReply('Сократи инструкцию до четырёх шагов', 'article');
  assert.equal(steps.steps.length, 4);
  assert.match(tutorReply('Оставь только главное из раздела про сумму', 'article', steps).text, /скид/);
  assert.match(tutorReply('О чём тут?', 'negotiation').text, /два из трёх/);
  assert.match(tutorReply('Перескажи видео', 'video').text, /расшифровку/);
});

test('Новая задача сильнее контекста и свободное уточнение продолжает разговор', () => {
  const first = tutorReply('Объясни проще', 'feedback');
  const next = tutorReply('А можно ещё проще, без терминов?', 'feedback', first);
  assert.doesNotMatch(next.text, /Корректирующая/);
  assert.match(next.text, /Если получилось/);
  assert.equal(loadingStatus('explain', { example: next, studied: new Set(['feedback']), context:'feedback' }).text, 'Готовлю объяснение');
  assert.match(tutorReply('Объясни проще третий шаг', 'article').text, /900/);
  assert.equal(tutorReply('Объясни, как оформить возврат без чека', 'feedback'), undefined);
  assert.equal(intentFor('Давай я попробую сам', 'tutor', null, 'feedback', next), 'practice');
  assert.equal(tutorReply('Найди мне статью про проведение собеседований', 'feedback', next), undefined);
  const link = examples.explain.link[2];
  const id = resolveLink(link, 'https://example.org/');
  assert.equal(id, 'feedback');
  assert.deepEqual(tutorReply(link, 'negotiation', null, id).ids, ['feedback']);
});

test('Поиск за пределами статьи учитывает согласие', () => {
  const q = 'Почему для поиска чека нужны именно дата покупки и сумма?';
  const ask = tutorReply(q + ' Ответь только по этой статье.', 'article');
  assert.deepEqual(ask.options, ['Да, поищи', 'Нет, не надо']);
  assert.equal(tutorReply('Нет, не надо', 'article', ask).ids, undefined);
  assert.deepEqual(tutorReply('Да, поищи', 'article', ask).ids, ['lesson']);
  assert.deepEqual(tutorReply(q, 'article').ids, ['lesson']);
});

test('Условия примера сохраняются после выбора и при изменении скидки', () => {
  assert.equal(tutorReply(examples.example.compare[2], 'feedback').comparison.length, 2);
  const items = tutorReply(examples.example.items[2], 'article');
  const kettle = tutorReply('Только чайник', 'article', items);
  assert.match(kettle.text, /2.000/);
  assert.match(tutorReply('А если скидка 20%?', 'article', kettle).text, /1.600/);
  const rule = tutorReply('Покажи на примере, как у нас рассчитывают премию за месяц', null);
  assert.match(tutorReply('Если план выполнен, премия составляет 15% от оклада.', null, rule).text, /12.000/);
});

test('Уточнение относится к последнему фрагменту и теме, даже когда чип другой', () => {
  const part = tutorReply('Объясни проще третий шаг', 'article');
  assert.match(tutorReply('А можешь ещё проще?', 'article', part).text, /заплатил/);
  const quote = tutorReply('Объясни проще фразу из инструкции «Отделяйте наблюдение от оценки».', null);
  assert.match(tutorReply('А теперь ещё проще', null, quote).text, /факт/);
  const named = tutorReply('Объясни проще как проверить сумму возврата', 'feedbackCourse');
  assert.match(named.text, /900/);
  assert.match(tutorReply('Приведи пример из жизни', 'feedbackCourse', named).text, /кружку/);
  const missing = tutorReply('Оставь только главное', null);
  const sent = tutorReply(examples.tutor.fragment[3], null, missing);
  assert.match(sent.text, /Проверьте факты/);
  assert.equal(sent.ids, undefined);
});

test('Запрос правила запускает поиск, а ответ про скидку ведёт к соответствующему шагу', () => {
  assert.equal(tutorReply('Какой порядок возврата сейчас действует?', 'article').kind, 'answer');
  const discount = tutorReply('Что делать, если товар купили со скидкой?', 'article');
  assert.equal(discount.kind, 'answer');
  assert.equal(discount.fragment, 'amount');
  assert.equal(tutorReply('Я прочитал инструкцию, но не понял, почему при возврате учитывается скидка', 'article').kind, 'understand');
});
