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

test('Явная тема и обсуждаемая часть важнее фонового курса', () => {
  const part = tutorReply('Перескажи кратко инструкцию по возвратам', 'feedbackCourse');
  assert.match(part.steps[0], /покупку/);
  const fragment = tutorReply('Коротко расскажи про второй раздел', 'article');
  const short = tutorReply('А теперь ещё короче', 'article', fragment);
  assert.match(short.text, /товар/);
  assert.doesNotMatch(short.text, /сумм|покупк/);
  const lookup = tutorReply('Как найти покупку', 'course', tutorReply('Объясни проще весь курс', 'course'));
  assert.match(tutorReply('А можешь ещё проще?', 'course', lookup).text, /дат/);
});

test('Пересказ сохраняет ограничения и сокращает текст из сообщения', () => {
  const request = 'Сократи этот текст до трёх предложений';
  const compact = tutorReply(request, 'article');
  assert.equal(compact.text.split('. ').length, 3);
  assert.match(compact.text, /скид/);
  const input = request + '. Сначала найдите чек. Выберите товары для возврата. Проверьте сумму с учётом скидок. Отдайте чек.';
  const sent = tutorReply(input, null, tutorReply('Оставь только главное', null));
  assert.equal(sent.text.split('. ').length, 3);
  assert.match(sent.text, /скидок/);
  assert.match(sent.text, /отдайте чек/i);
  assert.equal(sent.ids, undefined);
});

test('Свободное уточнение товара, скидка и упрощение примера', () => {
  const items = tutorReply(examples.example.items[2], 'article');
  for (const [q, amount] of [['чайник', /2.000/], ['кружку', /300/], ['оба', /2.300/]]) {
    assert.match(tutorReply(q, 'article', items).text, amount);
  }
  const first = tutorReply('Покажи на рабочем примере возвратам', 'feedbackCourse');
  const discount = tutorReply('А если скидка 20%?', 'feedbackCourse', first);
  const simple = tutorReply('Объясни ещё проще', 'feedbackCourse', discount);
  assert.match(simple.text, /240/);
  assert.doesNotMatch(simple.text, /обратной связи/);
});

test('Пример развивает присланный фрагмент или статью по ссылке', () => {
  const quote = tutorReply(examples.explain.fragment[2], null);
  const example = tutorReply('Приведи пример из жизни', null, quote);
  assert.match(example.text, /опоздал|встреч/i);
  assert.equal(example.ids, undefined);
  const linked = tutorReply(examples.explain.link[2], 'negotiation', null, 'feedback');
  const detail = tutorReply('Расскажи подробнее про развивающую обратную связь', 'negotiation', linked);
  assert.match(tutorReply('Приведи пример из жизни', 'negotiation', detail).text, /следующ|попробовать/);
});

test('Отказ от расширения поиска переживает промежуточный вопрос', () => {
  const q = examples.understand.expand[2];
  const prompt = tutorReply(examples.understand.scope[2], 'article');
  const no = tutorReply('Нет, не надо', 'article', prompt);
  const detail = tutorReply('Зачем проверять сумму возврата?', 'article', no);
  const same = tutorReply(q, 'article', detail);
  assert.equal(same.ids, undefined);
  assert.equal(same.options, undefined);
  assert.match(same.text, /не сказано/);
  assert.deepEqual(tutorReply(q, 'article').ids, ['lesson']);
});

test('Упрощение не подменяет сумму возврата ценой оставшегося товара и не приписывает расчёт статье', () => {
  const first = tutorReply('Покажи пример возврата', 'feedbackCourse');
  const repeated = tutorReply('Покажи пример возврата', 'feedbackCourse', first);
  const simpler = tutorReply('Объясни ещё проще', 'feedbackCourse', repeated);
  assert.match(simpler.text, /300/);
  assert.equal(simpler.ids, undefined);
});

test('Пересказ по присланной расшифровке сохраняет цель, бюджет и договорённость', () => {
  const video = tutorReply(examples.tutor.video[2], 'talkVideo');
  const text = 'На встрече спросите о цели клиента. Уточните бюджет. В конце согласуйте время следующей встречи.';
  const reply = tutorReply(text, 'talkVideo', video);
  assert.ok(reply.text.length < text.length);
  assert.match(reply.text, /цел.*бюджет.*встреч/);
  assert.equal(reply.ids, undefined);
});

test('Двоеточие в адресе материала не начинает присланный текст', () => {
  const reply = tutorReply('Перескажи статью https://example.com/feedback', 'negotiation', null, 'feedback');
  assert.equal(reply.tutorMaterial, 'feedback');
  assert.deepEqual(reply.ids, ['feedback']);
});
