import { cases, learningMaterials } from './recommendations.js?v=dialog-3';
import { isReturnsMaterialExample } from './search-query.js';

const returnsPath = ['Возвраты в магазине', 'Оформление возврата'];
const knowledgePath = ['База знаний', 'Продажи и касса'];

const teamCourse = 'Эффективная обратная связь в команде: как давать и принимать фидбек';
const element = (type, title, description, path = [teamCourse]) => ({ type, title, description, path, icon: 'ds-article', open: 'Открыть' });
export const materials = {
  ...Object.fromEntries(Object.entries(learningMaterials).map(([id, item]) => [id, {
    ...item, type: item.lessons ? 'Онлайн-курс' : 'Статья базы знаний',
    icon: item.lessons ? 'ds-course' : 'ds-article', open: 'Открыть'
  }])),
  feedbackCourse: { type:'Онлайн-курс', icon:'ds-course', title:teamCourse, description:'Научись обсуждать результаты работы, давать обратную связь и договариваться с коллегами.', open:'Открыть курс' },
  service: { type:'Программа курсов', icon:'ds-element-book', title:'Работа с клиентами в магазине', description:'Как вести диалог с покупателем и оформлять возвраты.', open:'Открыть программу' },
  overview: element('Видео','Как проходит возврат в магазине','От обращения покупателя до выдачи чека возврата.',returnsPath),
  details: element('Статья курса','Что уточнить у покупателя перед возвратом','Уточните дату покупки, товары в чеке, сумму и способ оплаты. По этим данным найдите операцию в журнале продаж.',returnsPath),
  compareTest: element('Тест','Какие данные сверить перед возвратом','Выберите один вариант ответа.',returnsPath),
  missing: element('Статья курса','Что делать, если покупку найти не удалось','Уточните примерную дату и сумму покупки. Если повторная проверка не дала результата, позовите старшего кассира.',returnsPath),
  explainTask: element('Задание','Объясните покупателю, как вернуть товар без чека','Составьте ответ покупателю.',returnsPath),
  finalTest: element('Тест','Итоговый тест по оформлению возвратов','Выберите один вариант ответа.',returnsPath),
  intro: element('Видео','О курсе','Разберём рабочие ситуации и научимся давать полезную обратную связь.'),
  quiz: element('Тест','Мини-тест по базовым понятиям','Выбери один вариант ответа.'),
  sbi: element('Статья курса','Situation → Behavior → Impact','Опиши ситуацию, конкретное действие и его влияние. Спроси, как коллега видит ситуацию.'),
  task: element('Задание','Практика: сформулировать фидбек','Подготовь обратную связь по итогам встречи с коллегой.'),
  sbiQuiz: element('Тест','Тест: модель SBI','Выбери один вариант ответа.'),
  criticism: element('Видео','Как принимать критику','Попроси привести конкретный пример и уточни, какой результат ожидал собеседник.'),
  mistakes: element('Статья курса','Частые ошибки в фидбеке','Избегай обобщений. Вместо «Ты всегда опаздываешь» укажи время и дату конкретной встречи.'),
  roleplay: element('Задание','Ролевая практика: 1:1','Подготовь план встречи с сотрудником.'),
  recap: element('Статья курса','Памятка для разговора','Подготовь факты, уточни точку зрения коллеги и договорись о следующем шаге.'),
  final: element('Опрос','Итоги курса','Какие приёмы ты будешь использовать на работе?'),
  feedback: { type: 'Статья курса', title: 'Типы фидбека в работе', icon: 'ds-article', path: ['Эффективная обратная связь в команде'], description: 'Как поддержать коллегу, скорректировать действие и договориться о следующем шаге.', open: 'Открыть статью' },
  inventory: { type: 'Статья базы знаний', title: 'Как провести инвентаризацию в магазине', icon: 'ds-article', path: ['Склад', 'Инструкции'], description: 'Создайте ведомость, пересчитайте товары и сверьте фактические остатки с учётными. Передайте список расхождений руководителю смены.' },
  longArticle: { type: 'Статья базы знаний', title: 'Возврат товара без кассового чека при оплате банковской картой', icon: 'context-article', path: knowledgePath },
  training: { type: 'Тренинг', title: 'Оформление возврата', icon: 'context-training', path: returnsPath, description: 'Практическое занятие по работе на кассе.' },
  test: { type: 'Тест', title: 'С чего начать возврат на кассе', icon: 'context-test', path: returnsPath, description: 'Проверка знаний по оформлению возвратов.' },
  survey: { type: 'Опрос', title: 'Какие ситуации на кассе остались непонятными?', icon: 'context-survey', path: returnsPath, description: 'Обратная связь о тренировке.' },
  assignment: { type: 'Задание', title: 'Найдите нужную покупку среди похожих операций', icon: 'context-assignment', path: returnsPath, description: 'Разберите пример возврата покупки без чека.' },
  strategy: { type: 'Документ · PDF', icon: 'ds-element-file', title: 'Стратегия продуктовой команды.pdf',
    description: 'Страница 1. Чтобы выпускать обновления быстрее и повысить их качество, команда сократит число согласований, автоматизирует рутинные задачи и учтёт обратную связь.', path: ['Продуктовая команда'], open: 'Открыть документ' },
  talkVideo: { type: 'Видео', icon: 'ds-play', title: 'Как вести переговоры', description: 'Подготовка к встрече и работа с вопросами клиента.', open: 'Открыть видео' },
  negotiation: { type: 'Онлайн-курс', icon: 'ds-course', title: 'Основы переговоров с клиентами', description: 'Как подготовиться к встрече, узнать потребности клиента и договориться о следующем шаге.', open: 'Открыть курс' },
  negotiationProgram: { type: 'Программа курсов', icon: 'ds-element-book', title: 'Эффективные переговоры и работа с возражениями', description: 'От первого разговора до разбора сомнений клиента и согласования условий.', open: 'Открыть программу' },
  returnsMemo: { type: 'Файл курса', icon: 'ds-element-file', title: 'Памятка по возвратам.pdf', path: returnsPath, open: 'Открыть файл' },
  rules: { type: 'Статья базы знаний', icon: 'ds-article', title: 'Правила возврата товара', path: ['Продажи и касса', 'Возвраты'], description: 'Общий порядок проверки покупки.', open: 'Открыть статью' },
  coursefile: { type: 'Файл курса · PDF', icon: 'ds-element-file', title: 'Памятка по возврату.pdf', path: [...returnsPath, 'Памятка для кассира'], description: 'На странице 4 — поиск покупки по дате и сумме.', fragment: '«Уточните дату покупки и найдите операцию в кассе»', open: 'Открыть файл' },
  kbfile: { type: 'Файл базы знаний · PDF', icon: 'ds-element-file', title: 'Чек-лист кассира.pdf', path: ['Продажи и касса', 'Инструкции'], description: 'Подскажет, какие данные уточнить у покупателя.', fragment: '«Если чека нет, уточните дату покупки»', open: 'Открыть файл' },
  course: { type: 'Курс', icon: 'ds-course', title: 'Возвраты в магазине', description: 'Порядок возврата, в том числе когда у покупателя нет чека.', open: 'Открыть курс' },
  lesson: { type: 'Статья курса', icon: 'ds-article', title: 'Как найти покупку по дате и сумме', path: returnsPath, description: 'Как найти покупку и что делать, если операция не нашлась.', open: 'Открыть статью' },
  article: { type: 'Статья базы знаний', icon: 'ds-article', title: 'Как сделать возврат на кассе', path: ['Продажи и касса', 'Возвраты'], description: 'Какие данные помогут найти операцию, если чека под рукой нет.', open: 'Открыть статью' },
  pdf: { type: 'PDF', icon: 'ds-element-file', title: 'Памятка по возвратам', path: [...knowledgePath, 'Стр. 4'], description: 'Короткая инструкция для проверки у кассы.', open: 'Открыть файл' },
  video: { type: 'Видео', icon: 'ds-play', title: 'Работа с кассой: разбор операции', path: returnsPath, description: 'Демонстрация работы с кассой.', open: 'Открыть видео' },
  scorm: { type: 'SCORM', icon: 'ds-play', title: 'Возврат без чека: симуляция на кассе', path: returnsPath, description: 'Интерактивная демонстрация работы в кассовой программе.', open: 'Открыть материал' },
  program: { type: 'Программа', icon: 'ds-element-book', title: 'Работа с возвратами', description: 'Программа помогает освоить порядок приёма и оформления возвратов.', open: 'Открыть программу' },
  webinar: { type: 'Вебинар', icon: 'result-webinar', title: 'Сложные случаи на кассе', path: returnsPath, description: 'Один из кейсов — возврат онлайн-заказа в магазине', open: 'Открыть вебинар' },
  audio: { type: 'Аудио', icon: 'result-audio', title: 'Разговор с покупателем в спорной ситуации', path: returnsPath, description: 'Пример разговора с покупателем, который просит вернуть товар', open: 'Открыть аудио' },
  followup: { type: 'Статья курса', icon: 'ds-article', title: 'Уточняющие вопросы', path: ['Диалог с клиентом', 'Разговор после отказа'], description: 'После первого модуля попробуйте подобрать вопрос под причину отказа.', open: 'Открыть статью' }
};

const returnsResults = ['article', 'coursefile', 'course', 'program', 'video', 'kbfile', 'scorm', 'lesson', 'webinar', 'audio'];
const plural = new Intl.PluralRules('ru');
const materialForms = { one: 'материал', few: 'материала', many: 'материалов' };
const trainingForms = { one: 'обучение', few: 'обучения', many: 'обучений' };

export function searchHeading(count, training = false) {
  const form = plural.select(count);
  const noun = (training ? trainingForms : materialForms)[form];
  const adjective = form === 'one' ? (training ? 'подходящее' : 'подходящий') : 'подходящих';
  const number = count === 1 ? '' : count + ' ';
  return 'Нашёл ' + number + adjective + ' ' + noun + '.';
}

const formats = [
  [/стать|инструкц/i, 'article', 'lesson'],
  [/файл|pdf|памятк/i, 'coursefile', 'kbfile'],
  [/видео/i, 'video'], [/scorm|скорм/i, 'scorm'],
  [/аудио/i, 'audio'], [/вебинар/i, 'webinar']
];

function isTrainingSearch(text) {
  return /курс|обучени|программ/i.test(text) && !formats.some(([pattern]) => pattern.test(text));
}

export function searchReply(text, scope = 'all') {
  if (/собеседован|кандидат/i.test(text)) {
    const reading = /почитать|стать/i.test(text);
    return { text: searchHeading(1, !reading), ids: [reading ? 'interviewGuide' : 'interview'], materialExample: true };
  }
  if (/чек[ -]?лист кассира/i.test(text)) return { text: 'Нашёл подходящий файл.', ids: ['kbfile'], materialExample: true };
  if (/инвентаризац/i.test(text)) return { text: searchHeading(1), ids: ['inventory'], materialExample: true };
  if (isTrainingSearch(text)) return trainingReply(text);
  if (isReturnsMaterialExample(text)) return returnsSearchReply(scope);
  const ids = formats.filter(([pattern]) => pattern.test(text)).flatMap(([, ...items]) => items);
  if (!ids.length) return returnsSearchReply(scope);
  return { text: searchHeading(ids.length), ids, materialExample: true, showSearchNotes: true };
}

const refinementOptions = {
  general: {
    label: 'Общие правила',
    text: 'Для возврата на кассе сначала найдите покупку. В статье — порядок действий, на видео — пример оформления.',
    ids: ['article', 'video'],
    notes: { video: 'Демонстрация оформления возврата на кассе' }
  },
  receipt: {
    label: 'Возврат без чека',
    text: 'Уточните дату покупки и найдите операцию в кассе. Если за этот день было несколько покупок, сверьте сумму или товар.',
    ids: ['lesson', 'coursefile'],
    notes: { coursefile: { fragment: 'как проверить покупку перед возвратом' } }
  },
  online: {
    label: 'Возврат онлайн-заказа',
    text: 'Порядок возврата онлайн-заказа в магазине разбирают на вебинаре. Отдельной инструкции в подборке нет.',
    ids: ['webinar']
  },
  learning: { label: 'Обучение по теме' }
};

export function returnsSearchReply(scope = 'all') {
  if (scope === 'learning') return trainingReply('возвраты');
  const refinement = refinementOptions[scope];
  if (refinement) {
    const { text, ids, notes } = refinement;
    return { text: searchHeading(ids.length) + ' ' + text, ids, notes, materialExample: true };
  }
  const ids = scope === 'short' ? returnsResults.slice(0, 3) : returnsResults;
  return {
    text: searchHeading(ids.length),
    ids,
    materialExample: true,
    ...(scope === 'all' ? { clarification: Object.entries(refinementOptions).map(([key, option]) => [key, option.label]) } : {})
  };
}

export const prompts = {
  results: 'Найди обучение по переговорам с клиентами',
  answer: 'Как оформить возврат без чека?',
  tutor: cases.start,
  vague: 'Что делать?',
  limited: 'Как вернуть покупку из другого магазина?',
  empty: 'Найди инструкцию по настройке синтезатора'
};

export const adaptationPrompts = {
  today: 'Что мне сделать сегодня?',
  summary: 'Покажи сводку по моей адаптации',
  task: 'Объясни мою задачу',
  team: 'Кому в команде нужно внимание?',
  colleagues: 'Что мне сделать сегодня по адаптации коллег?',
  goals: 'Сформируй цели для сотрудника'
};

export const welcomeDrafts = {
  description: 'Найди материал по ',
  instruction: 'Найди инструкцию по ',
  learning: 'Найди обучение по ',
  collection: 'Собери материалы по теме ',
  explain: 'Объясни проще ',
  example: 'Покажи на рабочем примере ',
  practice: 'Дай упражнение на ',
  recommend: 'Посоветуй обучение по ',
  plan: 'Помоги составить план действий для ',
  today: adaptationPrompts.today,
  summary: adaptationPrompts.summary,
  task: adaptationPrompts.task
};

export const reportExample = {
  text: [
    'В рабочем чате',
    '«Спасибо за отчёт! Не вижу общей суммы. Добавишь её в последнюю строку? Тогда я смогу сразу перенести итог в презентацию».',
    'На встрече',
    '«Давай посмотрим на последнюю таблицу. Для презентации мне нужна общая сумма. Можешь добавить её внизу?»',
    'В обоих случаях вы называете, чего не хватает в отчёте, и объясняете, зачем вам нужна сумма.'
  ].join('\n\n'),
  paragraphStyles: ['strong', 'em', 'strong', 'em']
};

export const exercise = {
  question: 'Покупатель не принёс чек, но назвал дату покупки. Что вы сделаете первым?',
  next: 'По дате нашлось несколько операций. Как уточните, какая покупка принадлежит клиенту?',
  hint: 'Подумайте, по какой детали можно найти операцию в кассе.',
  nextHint: 'Подумайте, какая деталь покупки поможет отличить одну операцию от другой.'
};

const examplePrompt = /^(?:а )?(?:покажи|приведи|дай|можно) (?:ещ[её] )?(?:на )?(?:рабоч(?:ий|ем) )?пример(?:е|ы)?(?=$|[\s?!.:,])/i;

function namedTopic(text) {
  if (/возврат|вернуть|возвращ/i.test(text)) return 'returns';
  if (/инвентаризац/i.test(text)) return 'inventory';
  if (/переговор/i.test(text)) return 'negotiation';
  if (/обратн[а-яё]+ связ|фидбек|отч[её]т/i.test(text)) return 'feedback';
}

function continuesExample(text, previous) {
  if (!previous?.exampleTopic) return false;
  if (/^(покажи |приведи |а )?ещ[её] (один )?пример/.test(text)) return true;
  if (previous.exampleTopic === 'returns' && /^(а если |если |со скидк)/.test(text) && /скидк/.test(text)) return true;
  const correction = /^(нет[, ]+)?(я (же )?(тебя )?(спрашиваю |имел в виду )?|а )?(про |по )?/;
  // Снимаем вводные слова только у коротких поправок к предыдущему примеру.
  const subject = text.replace(correction, '');
  return /^(возврат|переговор|инвентаризац|фидбек|обратн)/.test(subject);
}

function returnsExample(text, previous) {
  const discount = text.match(/скидк[^\d]*(\d+)\s*%/i);
  if (discount && Number(discount[1]) <= 100) {
    const price = 300;
    const saving = price * Number(discount[1]) / 100;
    const total = price - saving;
    return { total: total + ' ₽', text: 'Скидка составила ' + saving + ' ₽. Покупатель заплатил за кружку ' +
      price + ' ₽ − ' + saving + ' ₽ = ' + total + ' ₽.\n\n' +
      'Выберите в чеке только кружку. На экране должно быть ' + total + ' ₽, как в чеке после скидки.' };
  }
  if (/ещ[её] (один )?пример/i.test(text)) {
    return { total: '800 ₽', text: 'Покупатель взял две одинаковые футболки по 800 ₽ и возвращает одну. Укажите в чеке количество 1 и проверьте сумму возврата — 800 ₽.' };
  }
  if (previous?.exampleTopic === 'returns') {
    return { total: '300 ₽', text: 'При частичном возврате выберите в чеке только кружку. Перед подтверждением проверьте сумму возврата — 300 ₽. Чайник за 2 000 ₽ остаётся у покупателя.' };
  }
  return { total: '300 ₽', text: 'Допустим, покупатель купил кружку за 300 ₽ и чайник за 2 000 ₽. Вернуть хочет только кружку.\n\nВыберите в чеке кружку и сверьте сумму на экране с её ценой в чеке. На экране должно быть 300 ₽. Чайник остаётся у покупателя.' };
}

export function unavailableContent(material) {
  if (materials[material]?.type === 'Видео' || ['scorm', 'webinar', 'audio', 'survey', 'assignment', 'test', 'training'].includes(material)) {
    return 'Мне недоступно содержимое этого материала. Пришлите нужный фрагмент или опишите, что хотите разобрать.';
  }
}

export function exampleReply(text, material, previous) {
  const explicit = namedTopic(text);
  let exampleTopic = explicit;
  if (!exampleTopic && continuesExample(text.toLowerCase(), previous)) exampleTopic = previous.exampleTopic;
  if (!exampleTopic) {
    const unavailable = unavailableContent(material);
    if (unavailable) return { text: unavailable, exampleTopic: 'unknown' };
    const source = materials[material];
    const subject = text.replace(examplePrompt, '').trim();
    const refersToContext = !/[а-яёa-z]/i.test(subject) || /эт(ой|ому|от|у)|материал|из практики|из жизни|по теме|пожалуйста/i.test(subject);
    if (!refersToContext) {
      exampleTopic = 'unknown';
    } else {
      const contextTopic = material === 'kbfile' ? 'returns' : namedTopic([source?.title, source?.path].join(' '));
      exampleTopic = contextTopic || previous?.exampleTopic || 'unknown';
    }
  }
  switch (exampleTopic) {
    case 'feedback':
      if (/отч[её]т/i.test(text)) return { ...reportExample, exampleTopic };
      return { exampleTopic, text: '«На встрече ты показал расчёт на примере клиента. Команда сразу поняла, откуда взялась сумма». Это поддерживающая обратная связь.' };
    case 'inventory':
      return { exampleTopic, text: 'Если в ведомости 12 коробок, а на полке 10, зафиксируйте расхождение в 2 коробки.' };
    case 'negotiation':
      return { exampleTopic, text: 'Если клиент говорит «Я подумаю», спросите, что ему хотелось бы уточнить перед решением.' };
    case 'returns':
      if (!explicit && !previous?.exampleTopic) {
        return { exampleTopic, text: 'Покупатель помнит, что купил товар в субботу. Вы находите в кассе несколько покупок за этот день и уточняете сумму или товар.' };
      }
      return { exampleTopic, ...returnsExample(text, previous) };
    default:
      return { exampleTopic, text: 'По какой теме привести пример? Можете описать ситуацию своими словами или прислать фрагмент материала.' };
  }
}

export function intentFor(input, mode, pending, material, previous) {
  const text = input.toLowerCase();
  if (examplePrompt.test(text) || continuesExample(text, previous)) return 'example';
  if (/собеседован|кандидат/.test(text) && /найди|покажи|почитать|подбери/.test(text)) return 'results';
  if (/чек[ -]?лист кассира/i.test(text) && /найди|покажи/.test(text)) return 'results';
  if (/синтезатор|космос|не существ/.test(text)) return 'empty';
  if (/ошибк|сбой/.test(text)) return 'errorDemo';
  if (/другого магазин|старше.*год/.test(text)) return 'limited';
  if (/^(что делать|что дальше|помоги|найди материал|найди инструкцию)[?.! ]*$/.test(text)) return 'vague';
  if (/без чека|потерял чек/.test(text) && /как|что делать/.test(text) && !/найди/.test(text)) return 'answer';
  if (/^(найди|покажи|собери).*?(инвентаризац|возврат|переговор)/.test(text)) return 'results';
  if (/адаптаци/.test(text)) return 'adaptation';
  if (/^(объясни|поясни)/.test(text)) return 'explain';
  if (/^перескажи/.test(text)) return 'summary';
  if (material === 'feedback' && /чем отлич|в ч[её]м разниц|разобраться/.test(text)) return 'understand';
  if (material === 'feedback' && /покажи два способа/.test(text)) return 'example';
  if (/^подбери мне обучение/.test(text)) return 'choose';
  if (/обязательное обучение/.test(text)) return 'results';
  if (/^дай упражнение|попробую сам/.test(text)) return 'practice';
  if (/подсказ/.test(text) && pending === 'exercise') return 'hint';
  if (pending === 'exercise') return 'feedback';
  if (pending === 'topic') return /отказ|клиент/.test(text) ? 'practiceClient' : /возврат|чек|касс/.test(text) ? 'practiceReady' : 'practiceUnsupported';
  if (/потренир|упражнен|отработа/.test(text)) return 'practice';
  if (/объясни|проще/.test(text)) return 'explain';
  if (/покажи (рабочий )?пример/.test(text)) return 'example';
  if (/переговор/.test(text) && /обучени|курс|программ/.test(text)) return 'results';
  if (/другого магазин|старше.*год/.test(text)) return 'limited';
  if (/без чека/.test(text) && !/найди|подбери|материал/.test(text)) return 'answer';
  if (/возврат|покупк|касс/.test(text)) return 'results';
  if (mode === 'adaptation') return 'adaptation';
  if (/^(что делать|что дальше|помоги|как это)[?.! ]*$/.test(text)) return 'vague';
  if (mode === 'tutor') return 'vague';
  return 'empty';
}

export function feedbackFor(text, attempt, topic = 'returns') {
  if (topic === 'feedback' && attempt > 1) return 'Назови конкретный эпизод и его эффект. Например, «Сегодня на встрече ты дважды перебил меня и я не успел рассказать о рисках. Давай договоримся оставлять время для вопросов в конце». ';
  if (topic === 'feedback') return 'Сверь ответ с примером. «Вчера в отчёте не было итогов, поэтому мы пересчитывали их на встрече. Давай в следующий раз добавим строку с суммой». Здесь есть факт, последствие и следующий шаг.';
  if (topic === 'inventory') return 'Сверьте свой ответ с инструкцией. Фактический остаток — 10 коробок. Расхождение в 2 коробки нужно зафиксировать и передать руководителю смены.';
  if (topic === 'client') {
    return /спрошу|вопрос|уточн|причин/.test(text.toLowerCase())
      ? 'Вы решили уточнить причину. Попробуйте сформулировать один открытый вопрос, чтобы клиент мог рассказать о своих сомнениях.'
      : 'Причина отказа пока неизвестна. Начните с короткого открытого вопроса, чтобы понять, что помешало клиенту.';
  }
  const normalized = text.toLowerCase();
  if (attempt > 1) {
    return /сумм|товар|оплат|карт/.test(normalized)
      ? 'Вы предложили ещё один признак покупки. Сверьте его с операциями за эту дату, чтобы выбрать нужную.'
      : 'Дата сузила поиск, но вариантов осталось несколько. Уточните сумму или товар, чтобы отличить нужную операцию.';
  }
  return /дат|касс|операци|най(ду|ти)|поиск/.test(normalized)
    ? 'Вы опираетесь на данные покупки. Начните с поиска операции в кассе по дате. Если совпадений несколько, уточните сумму или товар.'
    : 'Вы ответили на ситуацию с отсутствующим чеком. Теперь используйте дату, которую назвал покупатель, чтобы найти операцию в кассе.';
}

export function trainingReply(text) {
  const ids = /переговор/i.test(text) ? ['negotiation', 'negotiationProgram'] : ['course', 'program'];
  return { text: searchHeading(ids.length, true), ids, materialExample: true };
}

export function limitedReply(text) {
  const ids = ['rules', 'returnsMemo'];
  const question = /старше.*год/i.test(text)
    ? 'можно ли вернуть товар спустя год после покупки'
    : 'можно ли оформить возврат в другом магазине';
  return {
    text: 'В доступных материалах я не нашёл информации о том, ' + question + '.\n\nНашёл ' + ids.length + ' ' + materialForms[plural.select(ids.length)] + ' об общих правилах возврата. Они могут пригодиться.',
    ids,
    materialExample: true
  };
}

export function answerSources(scenario) {
  if (scenario === 'answer-single') return { ids: ['lesson'], citations: [] };
  const citations = [['kbfile'], ['lesson', 'pdf', 'article', 'coursefile'], ['lesson']];
  return { ids: [...new Set(citations.flat())], citations };
}

export function loadingStatus(kind, chat, text = '') {
  const status = (text, glyph) => ({ role: 'assistant', loading: true, text, glyph });
  const thinking = status('Думаю');
  const prepared = chat.example;
  if (prepared?.kind && kind !== 'answer') {
    if (prepared.immediate) return thinking;
    if (prepared.waiting === 'bonus') return status('Ищу ответ', 'ds-search');
    if (prepared.tutorMaterial && !chat.studied.has(prepared.tutorMaterial) && !prepared.exampleTopic) {
      return status('Изучаю материал', 'ds-element-book');
    }
    if (kind === 'summary') return status('Готовлю пересказ', 'ds-article');
    if (kind === 'example') return status('Подбираю пример', 'tutor-light-bulb');
    return status('Готовлю объяснение', 'tutor-light-bulb');
  }
  const readable = ['feedback', 'lesson', 'article', 'pdf', 'coursefile', 'kbfile', 'rules', 'longArticle', 'inventory', 'returnsMemo'].includes(chat.context);
  const learningFilter = kind === 'refinement' && text === 'learning';
  if (learningFilter || (['results', 'empty', 'errorDemo'].includes(kind) && isTrainingSearch(text))) {
    return status('Ищу обучение', 'ds-search');
  }
  switch (kind) {
    case 'answer':
    case 'limited':
      return status('Ищу ответ', 'ds-search');
    case 'results':
    case 'refinement':
    case 'errorDemo':
    case 'empty':
      return status('Ищу материалы', 'ds-search');
    case 'summary':
    case 'understand':
    case 'explain':
      return readable && !chat.studied.has(chat.context) ? status('Изучаю материал', 'ds-element-book') : thinking;
    case 'example':
      return (chat.example ? chat.example.exampleTopic !== 'unknown' : readable)
        ? status('Подбираю пример', 'ds-chat') : thinking;
    case 'practice':
      if (['video', 'scorm'].includes(chat.context) ||
          (!['lesson', 'article'].includes(chat.context) && !/возврат|чек|касс|отказ|клиент/i.test(text))) return thinking;
      return status('Готовлю упражнение', 'ds-article');
    case 'practiceClient':
    case 'practiceReady':
    case 'repeat':
      return status('Готовлю упражнение', 'ds-article');
    case 'feedback':
      return status('Разбираю ваш ответ', 'ds-chat');
    case 'recommend':
      return status('Подбираю обучение', 'ds-course');
    default:
      return thinking;
  }
}
