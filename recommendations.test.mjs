import test from 'node:test';
import assert from 'node:assert/strict';
import { recommend, cases } from './recommendations.js';
import { panel, shell } from './views.js';
import { materials, searchReply } from './model.js';
import { contextIcons } from './context.js';

const ask = (text, previous, context) => recommend(text, { messages: previous ? [previous] : [], context });
const render = message => panel({ messages: [{ role: 'assistant', ...message }] }, { draft: '' });

test('Три рекомендации, ещё две и конец списка без повторений', () => {
  const first = ask(cases.start);
  assert.deepEqual(first.ids, ['course','article','lesson']);
  assert.match(first.after, /Показать другие/);
  assert.equal(render(first).match(/class="material-note"/g).length, 3);
  const next = ask('Да, покажи ещё', first);
  assert.deepEqual(next.ids, ['video','scorm']);
  assert.ok(!next.after);
  assert.equal(ask('Покажи ещё', next).ids, undefined);
  const short = ask('Мне бы что-нибудь покороче, чтобы свериться перед сменой.', next);
  assert.deepEqual(short.ids, ['kbfile']);
  assert.match(render(short), /data-material-preview="kbfile"[^]*перед сменой/);
});

test('Одно обучение, смена формата с согласия, повтор курса', () => {
  const single = ask(cases.one);
  assert.deepEqual(single.ids, ['course']);
  assert.doesNotMatch(render(single), /material-note/);
  assert.match(render(single), /Возвраты в магазине[^]*весь процесс/);
  const more = ask('А есть ещё курсы по этой теме?', single);
  assert.ok(!more.ids);
  assert.match(more.text, /Показать статью/);
  assert.deepEqual(ask('Да', more).ids, ['article']);
  assert.match(render(ask(cases.review)), /уже проходили[^]*<strong>«Как найти покупку по дате и сумме»/);
});

test('Цель, узкое место и ссылка из LMS', () => {
  const question = ask('Подбери мне обучение');
  assert.match(question.text, /^Чему вы хотите научиться/);
  assert.deepEqual(ask('Хочу научиться давать обратную связь команде. Я недавно стал руководителем.', question).ids, ['feedbackGuide']);
  const stage = ask(cases.task);
  assert.match(stage.text, /На каком этапе/);
  assert.deepEqual(ask('Долго ищу покупку, когда у клиента нет чека.', stage).ids, ['lesson']);
  assert.deepEqual(ask(cases.goal).ids, ['course']);
  const closed = ask(cases.closed);
  assert.match(closed.text, /Не удалось открыть цель/);
  assert.ok(!closed.ids);
  assert.deepEqual(ask('Самостоятельно оформлять возвраты', closed).ids, ['course','article','lesson']);
});

test('Не заменяем ограничения молча, все предлагаемые альтернативы доступны', () => {
  for (const prompt of [cases.language, cases.conflict]) {
    const reply = ask(prompt);
    assert.match(reply.text, /^Не нашёл подходящего обучения/);
    assert.equal(reply.options.length, 2);
    for (const choice of reply.options) {
      const result = ask(choice, reply);
      assert.ok(result.ids?.length);
      for (const id of result.ids) {
        assert.ok(contextIcons[id]);
        assert.ok(shell(id, {}).includes(materials[id].title));
      }
    }
  }
});

test('Учитываем контекст и смену задачи, отличаем поиск и подготовку', () => {
  const first = ask(cases.start);
  assert.deepEqual(ask('Хочу научиться проводить собеседования. Что посоветуешь пройти?',first).ids, ['interview']);
  assert.deepEqual(ask('Что мне пройти, чтобы лучше в этом разобраться?', null, 'feedbackCourse').ids, ['feedbackGuide']);
  for (const query of ['Найди курсы по проведению собеседований','Что у нас есть почитать про собеседования?','Приведи пример возврата','Как оформить возврат без чека?', 'Дай упражнение на возвраты']) {
    assert.equal(ask(query, first), undefined);
  }
  assert.deepEqual(searchReply('Найди курсы по проведению собеседований').ids, ['interview']);
  assert.match(ask('Завтра провожу первое собеседование. Помоги подготовиться',first).steps[0], /кандидат/);
});

test('Сложность и продолжительность уточняют подбор, новая цель снимает прошлые ограничения', () => {
  const first = ask(cases.start);
  assert.deepEqual(ask('Хочу что-нибудь посложнее', first).ids, ['scorm']);
  assert.deepEqual(ask('Только до 5 минут', first).ids, ['kbfile']);
  assert.deepEqual(ask('А теперь хочу научиться работать с возражениями', ask(cases.one)).ids, ['negotiation','negotiationProgram','followup']);
  assert.equal(ask('Покажи ещё пример', first), undefined);
  assert.deepEqual(ask('Посоветуй что-нибудь похожее на этот курс', null, 'course').ids, ['article','lesson','video']);
  assert.deepEqual(ask('Посоветуй обучение по управлению конфликтами до 5 минут').ids, ['conflictGuide']);
  assert.ok(ask('Хочу научиться давать обратную связь. Хочу начать с курса').after);
});

test('Скрытые материалы не появляются в карточках и альтернативах', () => {
  const hidden = recommend(cases.language, { messages: [] }, id => id !== 'chinese');
  assert.doesNotMatch(hidden.text, /изучению китайского/);
  const none = recommend(cases.start, { messages: [] }, () => false);
  assert.ok(!none.ids);
  assert.match(none.text, /^Не нашёл подходящего обучения/);
});

test('После уточнения задачи берём тему из переписки', () => {
  assert.deepEqual(ask('Что мне пройти, чтобы лучше в этом разобраться?', {exampleTopic:'returns'}, 'feedbackCourse').ids, ['course','article','lesson']);
  assert.equal(ask('Покажи ещё', { selection: { topic: 'feedback', seen: ['feedbackGuide'] } }).ids, undefined);
  const waiting = ask('Хочу сократить число повторных обращений. Чему мне стоит научиться?');
  assert.deepEqual(ask('Клиенты не понимают, как оформить возврат', waiting).ids, ['course','article','lesson']);
});

test('Отличаем просьбу подобрать под задачу от поиска и сохраняем фильтр после короткого ответа', () => {
  assert.deepEqual(ask('Найди мне обучение, чтобы научиться проводить собеседования').ids, ['interview']);
  const start = ask(cases.start);
  assert.deepEqual(ask('Посоветуй что-нибудь покороче', start).ids, ['kbfile']);
  assert.deepEqual(ask('Хочу только видео', start).ids, ['video']);
  assert.equal(ask('Покажи чек-лист кассира', start), undefined);
  assert.equal(ask('Покажи два способа попросить коллегу прислать отчёт', start), undefined);
  assert.deepEqual(ask('Покажи еще',start).ids, ['video','scorm']);
  assert.match(ask('Нет, спасибо', start).text, /Хорошо/);
});

test('Если тема предыдущего примера неизвестна, тьютор уточняет цель', () => {
  const request = ask('Что мне пройти, чтобы лучше в этом разобраться?', {exampleTopic:'unknown'});
  assert.match(request.text, /Чему вы хотите научиться/);
});

test('Другие формулировки продолжения сохраняют тему до конца выдачи', () => {
  const first = ask(cases.start);
  const next = ask('Что есть ещё?', first);
  assert.deepEqual(next.ids, ['video','scorm']);
  assert.match(ask('А что ещё есть?', next).text, /Других/);
  assert.equal(ask('А можешь ещё проще?', first), undefined);
});
