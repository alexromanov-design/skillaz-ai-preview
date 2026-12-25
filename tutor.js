import { answers } from './tutor-content.js?v=tutor-2';
import { exampleReply, materials, unavailableContent } from './model.js?v=tutor-2';
export { examples } from './tutor-content.js?v=tutor-2';

const source = id => ({ ids: [id], citations: [] });
const money = amount => amount.toLocaleString('ru-RU') + ' ₽';
const clarify = (waiting, content) => ({ ...content, waiting, immediate: true });

function purchase(choice, prices, discount = 0) {
  const mug = choice === 'mug';
  const amount = choice === 'both' ? prices.mug + prices.kettle : prices[choice];
  const total = money(amount * (100 - discount) / 100);
  const items = mug ? 'только кружку' : choice === 'both' ? 'оба товара' : 'только чайник';
  const check = mug ? 'ценой кружки' : choice === 'both' ? 'общей суммой' : 'ценой чайника';
  const note = choice === 'both' || discount ? '' :
    '\n\nЕсли на экране ' + money(prices.mug + prices.kettle) + ', проверьте, не отметили ли вы заодно и ' + (mug ? 'чайник.' : 'кружку.');
  return {
    exampleTopic: 'returns', choice, prices,
    text: (discount ? 'Скидка составила ' + money(amount * discount / 100) + '.\n\n' : '') +
      'Выберите в чеке ' + items + '. Сверьте сумму возврата на экране с ' + check +
      ' в чеке. Они должны совпадать — ' + total + '.' + note
  };
}

function example(text, material, previous) {
  if (/удачн|неудачн|правильно и неправильно|плохой и хороший/.test(text) && /отч[её]т|ошибк|коллег/.test(text)) {
    return { ...answers.compare, exampleTopic: 'feedback' };
  }
  if (/встреч/.test(text) && /поддерж|впервые/.test(text)) return { ...answers.meeting, exampleTopic: 'feedback' };
  if (/преми/.test(text) || previous?.waiting === 'bonus' && /оклад|%/.test(text)) {
    const rate = Number(text.match(/(\d+(?:[.,]\d+)?)\s*%/)?.[1]?.replace(',', '.'));
    if (!rate || !/оклад/.test(text)) return { ...answers.bonus, waiting: 'bonus' };
    const salary = Number(text.replace(/\s/g, '').match(/оклад(?:е|а)?(?:—|=)?(\d{4,})/)?.[1]) || 80000;
    const bonus = money(salary * rate / 100);
    return { text: 'Допустим, вы выполнили план, а ваш оклад — ' + money(salary) +
      '. По указанному вами правилу премия за месяц составит ' + bonus + '.\n\n' + money(salary) + ' × ' + rate + '% = ' + bonus };
  }
  const basket = text.replace(/\s/g, '').match(/кружк[ау]за(\d+).*чайникза(\d+)/);
  if (basket || previous?.prices && /кружк|чайник|оба|скидк/.test(text)) {
    const prices = basket ? { mug: Number(basket[1]), kettle: Number(basket[2]) } : previous.prices;
    const choice = /оба|вс[её] товары/.test(text) ? 'both' : /только чайник/.test(text) ? 'kettle' :
      /только кружку/.test(text) ? 'mug' : basket ? null : previous.choice;
    const discount = Number(text.match(/(\d+)\s*%/)?.[1] || 0);
    if (!choice || discount > 100) return clarify('items', { ...answers.items, prices });
    return purchase(choice, prices, discount);
  }
  if (/пример из жизни|можешь привести пример/.test(text) && previous?.focus === 'amount') {
    return exampleReply('Покажи пример возврата', material);
  }
  const reply = exampleReply(text.replace(/^а можешь привести пример/, 'приведи пример'), material, previous);
  return reply.exampleTopic === 'unknown' && !unavailableContent(material) ? clarify('example', reply) : reply;
}

function lookupReason(text, previous) {
  const consent = previous?.waiting === 'scope';
  if (consent && /^(нет|не |остав)/.test(text)) {
    return { text: 'Хорошо, останемся в пределах статьи. В ней не объясняется, почему нужны именно эти данные.', restricted: true };
  }
  if (consent && !/^(да|ищи|поищи|хорошо|можно)/.test(text) && !/дат|сумм/.test(text)) return;
  if (!consent && !/дат.*сумм|сумм.*дат/.test(text)) return;
  if (previous?.restricted) return { text: answers.scope.text.split('\n')[0], restricted: true };
  if (/только|не ищи|исключительно/.test(text)) return { ...answers.scope, waiting: 'scope' };
  return { kind: 'answer', text: 'Дата сужает поиск до одного дня, а сумма помогает отличить покупку от других операций за этот день. Если совпало несколько чеков, сверьте товары.', ...source('lesson') };
}

function question(text, material, previous) {
  if (previous?.waiting === 'scope' || /почему|зачем|для чего/.test(text)) {
    const lookup = lookupReason(text, previous);
    if (lookup) return lookup;
  }
  if (/почему автор|зачем так/.test(text) && previous?.focus === 'amount') return answers.amount;
  if (/почему автор/.test(text) && material === 'feedback') {
    return { text: 'Когда вы описываете конкретное действие, коллега понимает, что можно повторить или изменить. Оценка личности этого не объясняет.' };
  }
  if (/следующ.*шаг/.test(text)) return answers.next;
  if (/развивающ/.test(text)) return { text: 'Развивающая обратная связь помогает выбрать, что попробовать в следующий раз. Обсудите с коллегой один конкретный шаг и договоритесь, когда вернётесь к результату.' };
  if (/тип.*связ|чем отлич|разниц/.test(text) && (material === 'feedback' || /фидбек|связ/.test(text))) return answers.types;
  if (/выбор товар|выбирать товар|второй шаг/.test(text)) return { text: 'Покупатель может вернуть только часть покупки. Отметьте нужные товары и количество, чтобы в сумму не попали остальные позиции чека.' };
  if (/скидк/.test(text)) return { text: 'Покупатель заплатил цену со скидкой. Если взять цену с ценника, сумма возврата окажется выше уплаченной.' };
  if (/сумм|третий шаг/.test(text)) return answers.amount;
  if (/провер/.test(text) && /возврат/.test(text)) return clarify('step', answers.chooseStep);
  return clarify('step', answers.whichStep);
}

function summary(text, material, previous, link, input) {
  if (!link && previous?.waiting === 'summary' && !/^(перескаж|выдели|сократи|оставь)/.test(text)) {
    if (/перед встречей с коллегой/i.test(text)) return answers.fragment;
    const sentences = input.split(/(?<=[.!?])\s+/);
    return { text: sentences.slice(0, 3).join(' '), tutorMaterial: null };
  }
  if (material === 'strategy') return { ...answers.file, waiting: 'summary' };
  if (materials[material]?.type === 'Видео') return { ...answers.video, waiting: 'summary' };
  if (material === 'negotiation') return answers.partial;
  if (/перед встречей с коллегой/i.test(text)) return answers.fragment;
  if (['article','course','program'].includes(material)) {
    if (/второй раздел|второй шаг/.test(text)) return { text: answers.steps.steps[1] };
    if (/скидк|сумм/.test(text)) return answers.sum;
    if (/короче|фразой|проще/.test(text)) return { text: 'Найдите покупку, выберите товары, сверьте сумму с учётом скидок и предыдущих возвратов, подтвердите возврат и отдайте чек.' };
    return answers.steps;
  }
  if (material === 'feedback' || material === 'feedbackCourse' || /фидбек|обратн.*связ/.test(text)) {
    if (/короче|фразой|предложением/.test(text)) return answers.short;
    if (/раздел|подготов/.test(text)) return answers.fragment;
    if (/проще|тр[её]х предложений|3 предложений/.test(text)) return { text: 'Выберите цель разговора. Опишите поступок коллеги и его последствия. Выслушайте коллегу и договоритесь о следующем шаге.' };
    return answers.summary;
  }
  if (!material) return clarify('summary', answers.whichText);
}

function explain(text, material, previous, link) {
  if (/ещ[её] проще|без терминов/.test(text)) {
    if (previous?.focus === 'amount') return { focus: 'amount', text: 'Верните ровно столько, сколько покупатель заплатил за выбранный товар после скидки.' };
    if (previous?.focus === 'observation') return { focus: 'observation', text: 'Скажите, что произошло. «Коллега опоздал на 15 минут» — факт. «Он безответственный» — мнение.' };
  }
  if (/наблюдени|отдел.*оценк/.test(text)) {
    if (/что это значит/.test(text)) return answers.meaning;
    return { ...(/отделяйте|из инструкции/.test(text) ? answers.quote : answers.observe), focus: 'observation' };
  }
  if (link === 'feedback') return answers.linked;
  if (/подготовь разговор/.test(text)) return answers.prepare;
  if (/третий|3[- ]?(й|шаг)|проверить сумму/.test(text) && (/возврат/.test(text) || ['course','article','program'].includes(material))) {
    return { ...answers.third, focus: 'amount', tutorMaterial: /возврат/.test(text) ? 'article' : material };
  }
  if (/второй (пункт|шаг)/.test(text) && material === 'article') return { text: 'В чеке отметьте только те товары, которые покупатель возвращает. Проверьте количество каждого товара.' };
  if (/как найти покупку/.test(text)) return answers.lookup;
  if (/тип.*связ/.test(text)) return answers.types;
  if (/возврат/.test(text) && !['course','program'].includes(material)) return { ...answers.instruction, tutorMaterial: 'article' };
  if (/ещ[её] проще|без терминов/.test(text) && previous?.tutorMaterial === 'feedback') return answers.simpler;
  if (material === 'feedback' || material === 'feedbackCourse' || /фидбек|обратн.*связ/.test(text)) return answers.overview;
  if (material === 'article') return answers.instruction;
  if (material === 'course') return { ...answers.course, waiting: 'course' };
  if (material === 'program') return answers.program;
  if (!material) return clarify('explain', answers.whichPhrase);
}

// Решение зависит от сообщения и диалога, а не от выбранного в панели примера.
function task(text, previous) {
  if (/^(найди|собери|подбери|посоветуй|дай упражнение|потренир|давай я попробую)/.test(text)) return;
  if (/^(что делать|как оформить|объясни,? как оформить).*возврат.*без чека/.test(text)) return;
  if (previous?.exampleTopic === 'returns' && /скидк/.test(text) && /^(а если|если|со скидк)/.test(text)) return 'example';
  // Просьба показать пример и описание собственной ситуации могут идти в любом порядке.
  if (/на (?:мо[её]м |рабочем )?пример|приве(ди|сти) пример|покажи .*пример|покажи пример|покажи два способа|неудачн|как дать коллеге|преми/.test(text)) return 'example';
  if (/перескаж|выдели главное|оставь только|короче|кратко|коротко|сократи|одной фразой|о ч[её]м тут/.test(text)) return 'summary';
  if (/зачем|почему|что значит|чем отлич|разниц|разобраться|расскажи подробнее про развивающ/.test(text)) return 'understand';
  if (/объясни(?!ть)|упрости|попроще|проще|без терминов/.test(text)) return 'explain';
  if (previous?.waiting === 'course' && /покупк|сумм/.test(text)) return 'explain';
  if (previous?.waiting === 'scope' && /^(да|нет|не |ищи|поищи|хорошо|можно)/.test(text)) return 'understand';
  if (previous?.waiting === 'step' && /товар|сумм|шаг|скидк/.test(text)) return 'understand';
  if (previous?.prices && /кружк|чайник|оба|скидк/.test(text)) return 'example';
  if (['example','bonus'].includes(previous?.waiting)) return 'example';
  if (['summary','explain'].includes(previous?.waiting)) return previous.waiting;
}

export function tutorReply(input, context, previous, link, forced) {
  if (link === false || forced && !['summary','explain','example','understand'].includes(forced)) return;
  const text = input.trim().toLowerCase();
  if (!forced && /^что делать.*скидк/.test(text)) {
    return { kind: 'answer', text: answers.third.text, fragment: 'amount', ...source('article') };
  }
  if (!forced && /порядок возврата.*действует|^как оформить возврат[?.!]*$/.test(text)) {
    return { kind: 'answer', ...answers.steps, ...source('article') };
  }
  const kind = forced || task(text, previous);
  if (!kind) return;
  const continues = /^(а |теперь|ещ[её]|одной фразой|приведи пример из жизни)/.test(text);
  const material = link || (continues && previous?.tutorMaterial) || context;
  if (unavailableContent(material) && !(kind === 'summary' && materials[material]?.type === 'Видео') &&
      !/наблюдени|про возврат/.test(text)) {
    return { kind, text: unavailableContent(material), immediate: true };
  }
  const handlers = { summary, explain, understand: question, example };
  const result = handlers[kind](text, material, previous, link, input);
  if (!result) return;
  const supplied = /из инструкции «|перед встречей с коллегой|в инструкции написано/.test(text);
  const reply = { kind, tutorMaterial: supplied ? null : material, ...result };
  const target = reply.tutorMaterial;
  if (!supplied && target && target !== context && !reply.ids && !reply.immediate && ['feedback','article','lesson'].includes(target)) {
    Object.assign(reply, source(target));
    if (reply.focus === 'amount') reply.fragment = 'amount';
  }
  return reply;
}
