import { isReturnsMaterialExample } from './search-query.js';

const returnsPath = ['Возвраты в магазине', 'Оформление возврата'];
const knowledgePath = ['База знаний', 'Продажи и касса'];

export const materials = {
  inventory: { type: 'Статья базы знаний', title: 'Как провести инвентаризацию в магазине', icon: 'ds-article', path: ['Склад', 'Инструкции'], description: 'Создайте ведомость, пересчитайте товары и сверьте фактические остатки с учётными. Передайте список расхождений руководителю смены.' },
  longArticle: { type: 'Статья базы знаний', title: 'Возврат товара без кассового чека при оплате банковской картой', icon: 'context-article', path: knowledgePath },
  training: { type: 'Тренинг', title: 'Оформление возврата', icon: 'context-training', path: returnsPath, description: 'Практическое занятие по работе на кассе.' },
  test: { type: 'Тест', title: 'Правила возврата', icon: 'context-test', path: returnsPath, description: 'Проверка знаний по оформлению возвратов.' },
  survey: { type: 'Опрос', title: 'Как прошла тренировка', icon: 'context-survey', path: returnsPath, description: 'Обратная связь о тренировке.' },
  assignment: { type: 'Задание', title: 'Разберите обращение клиента', icon: 'context-assignment', path: returnsPath, description: 'Разберите пример возврата покупки без чека.' },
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
  followup: { type: 'Статья курса', icon: 'ds-article', title: 'Уточняющие вопросы', path: ['Диалог с клиентом', 'Разговор после отказа'], description: 'После первого модуля попробуйте подобрать вопрос под причину отказа.', open: 'Открыть курс', destination: 'negotiation' }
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
    notes: { coursefile: 'На стр. 4 — как найти операцию без чека' }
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
  tutor: 'Хочу лучше разбирать причины отказа клиентов',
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

export const exercise = {
  question: 'Покупатель не принёс чек, но назвал дату покупки. Что вы сделаете первым?',
  next: 'По дате нашлось несколько операций. Как уточните, какая покупка принадлежит клиенту?',
  hint: 'Подумайте, по какой детали можно найти операцию в кассе.',
  nextHint: 'Подумайте, какая деталь покупки поможет отличить одну операцию от другой.'
};

export function intentFor(input, mode, pending) {
  const text = input.toLowerCase();
  if (/синтезатор|космос|не существ/.test(text)) return 'empty';
  if (/ошибк|сбой/.test(text)) return 'errorDemo';
  if (/другого магазин|старше.*год/.test(text)) return 'limited';
  if (/^(что делать|что дальше|помоги|найди материал|найди инструкцию)[?.! ]*$/.test(text)) return 'vague';
  if (/без чека|потерял чек/.test(text) && /как|что делать/.test(text) && !/найди/.test(text)) return 'answer';
  if (/^(найди|покажи|собери).*?(инвентаризац|возврат|переговор)/.test(text)) return 'results';
  if (/адаптаци/.test(text)) return 'adaptation';
  if (/^(объясни|поясни)/.test(text)) return 'explain';
  if (/^дай упражнение/.test(text)) return 'practice';
  if (pending === 'goal') return 'recommend';
  if (/подсказ/.test(text) && pending === 'exercise') return 'hint';
  if (pending === 'exercise') return 'feedback';
  if (pending === 'topic') return /отказ|клиент/.test(text) ? 'practiceClient' : /возврат|чек|касс/.test(text) ? 'practiceReady' : 'practiceUnsupported';
  if (/потренир|упражнен|отработа/.test(text)) return 'practice';
  if (/объясни|проще/.test(text)) return 'explain';
  if (/покажи (рабочий )?пример/.test(text)) return 'example';
  if (/переговор/.test(text) && /обучени|курс|программ/.test(text)) return 'results';
  if (/отказ|лучше разбираться|что изучить/.test(text)) return 'goal';
  if (/другого магазин|старше.*год/.test(text)) return 'limited';
  if (/без чека/.test(text) && !/найди|подбери|материал/.test(text)) return 'answer';
  if (/возврат|покупк|касс/.test(text)) return 'results';
  if (mode === 'adaptation') return 'adaptation';
  if (/^(что делать|что дальше|помоги|как это)[?.! ]*$/.test(text)) return 'vague';
  if (mode === 'tutor') return 'goal';
  return 'empty';
}

export function feedbackFor(text, attempt, topic = 'returns') {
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
  const readable = ['lesson', 'article', 'pdf', 'coursefile', 'kbfile', 'rules', 'longArticle', 'inventory', 'returnsMemo'].includes(chat.context);
  const learningFilter = kind === 'refinement' && text === 'learning';
  if (learningFilter || (['results', 'empty', 'errorDemo'].includes(kind) && isTrainingSearch(text))) {
    return status('Ищу обучение', 'ds-search');
  }
  if (kind === 'goal' && /(?:посоветуй|подбери|найди) обучение/i.test(text)) {
    return status('Подбираю обучение', 'ds-course');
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
    case 'explain':
      return readable && !chat.studied.has(chat.context) ? status('Изучаю материал', 'ds-element-book') : thinking;
    case 'example':
      return readable ? status('Подбираю пример', 'ds-chat') : thinking;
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
