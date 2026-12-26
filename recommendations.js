// Варианты одного сценария для прямых ссылок на примеры из документации.
export const cases = {
  start: 'Посоветуй обучение по оформлению возвратов. Я недавно работаю на кассе.',
  one: 'Что пройти, чтобы научиться оформлять возвраты на кассе? Хочу начать с одного курса.',
  review: 'Хочу освежить в памяти порядок возврата без чека. Что посоветуешь?',
  unknown: 'Подбери мне обучение',
  task: 'Хочу сократить время возврата на кассе. Что мне изучить?',
  goal: 'Подбери обучение под мою цель https://lnd.skillaz.ru/goal/example',
  closed: 'Подбери обучение по этой цели https://lnd.skillaz.ru/goal/private',
  language: 'Подбери обучение по переговорам на китайском языке.',
  conflict: 'Посоветуй видеокурс по управлению конфликтами до 30 минут.'
};

export const caseLabels = {
  start: 'Несколько рекомендаций', one: 'Один курс', review: 'Повторное изучение',
  unknown: 'Цель неизвестна', task: 'Рабочая задача', goal: 'Цель по ссылке',
  closed: 'Цель недоступна', language: 'Нет совпадений', conflict: 'Не все условия подходят'
};

export const learningMaterials = {
  feedbackGuide: {
    title: 'Как давать обратную связь', path: ['Управление', 'Обратная связь'],
    description: 'Вы узнаете, как обсудить с сотрудником его действия и договориться о следующем шаге.',
    sections: [
      ['Опишите ситуацию', 'Вспомните конкретный эпизод. Например, на встрече сотрудник показал цифры продаж без сравнения с планом.'],
      ['Объясните последствия', 'Скажите, как это повлияло на работу. «Мы потратили десять минут на поиск плана и не успели обсудить следующие шаги».'],
      ['Договоритесь о действии', 'Спросите, как сотрудник видит ситуацию. Предложите на следующей встрече показать план и факт рядом.']
    ]
  },
  interview: {
    title: 'Как проводить собеседования', cover: 'track-2.jpg',
    description: 'Научитесь готовить вопросы, сопоставлять ответы кандидатов с критериями и принимать решение после интервью.',
    lessons: ['Критерии оценки кандидата', 'Вопросы о прошлом опыте', 'Как сравнить ответы кандидатов']
  },
  interviewGuide: {
    title: 'Вопросы для собеседования', path: ['Подбор персонала', 'Собеседования'],
    description: 'Подготовьте вопросы о реальных рабочих ситуациях и сравните ответы по одинаковым критериям.',
    sections: [
      ['Выберите навык', 'Определите, что сотрудник должен уметь делать самостоятельно. Например, договариваться с клиентом о новом сроке.'],
      ['Попросите привести пример', 'Спросите, что произошло, какие варианты предложил кандидат и о чём удалось договориться.'],
      ['Сопоставьте ответы', 'Отметьте конкретные действия кандидата и результат. Если фактов мало, задайте уточняющий вопрос.']
    ]
  },
  chinese: {
    title: 'Китайский язык для начинающих', cover: 'track-0.webp',
    description: 'Вы освоите приветствия и научитесь представляться на китайском языке перед деловой встречей.',
    lessons: ['Звуки и тоны', 'Знакомство', 'Как представить компанию']
  },
  conflictGuide: {
    title: 'Как снизить напряжение в разговоре', path: ['Управление', 'Конфликты'],
    description: 'За 5 минут разберёте, как остановить спор и вернуться к обсуждению задачи.',
    sections: [
      ['Сделайте паузу', 'Назовите общую задачу. Например, «Нам обоим важно успеть к открытию магазина».'],
      ['Уточните причину', 'Дайте каждой стороне объяснить, что мешает договориться. Перескажите услышанное и проверьте, верно ли вы поняли собеседника.'],
      ['Выберите следующий шаг', 'Согласуйте одно действие, ответственного и срок.']
    ]
  },
  conflicts: {
    title: 'Управление конфликтами в команде', cover: 'track-1.webp',
    description: 'За 45 минут на видеопримерах разберёте, как выявить причину конфликта и помочь коллегам договориться.',
    lessons: ['Как заметить конфликт', 'Разговор с каждой стороной', 'Общее решение']
  }
};

const topics = {
  returns: ['course','article','lesson','video','scorm'],
  feedback: ['feedbackGuide'],
  negotiation: ['negotiation','negotiationProgram','followup'],
  inventory: ['inventory'],
  interview: ['interview'],
  conflict: ['conflictGuide','conflicts'],
  chinese: ['chinese']
};

const notes = {
  course: 'Разберёте порядок возврата от поиска покупки до выплаты.',
  article: 'Узнаете, какие данные проверить перед возвратом.',
  lesson: 'Научитесь находить покупку без чека по дате и сумме.',
  video: 'Увидите, в каком порядке кассир выполняет операцию.',
  scorm: 'Потренируетесь оформлять возврат без чека.',
  kbfile: 'В этом чек-листе собраны основные проверки перед возвратом. Можно быстро пройтись по пунктам прямо перед сменой.',
  negotiation: 'Разберёте, как выяснить, что мешает клиенту принять решение.',
  negotiationProgram: 'Потренируетесь отвечать на возражения и договариваться о следующем шаге.',
  followup: 'Научитесь задавать уточняющие вопросы, когда клиент отказывается от предложения.',
  feedbackCourse: 'Разберёте на примерах, как обсуждать поступки сотрудника и договариваться о следующем шаге.',
  inventory: 'Узнаете, как сверить остатки с ведомостью и зафиксировать расхождения.'
};

function topicFor(text) {
  if (/переговор.*китайск|китайск.*переговор/.test(text)) return 'combined';
  if (/китайск/.test(text)) return 'chinese';
  if (/конфликт/.test(text)) return 'conflict';
  if (/собеседован|интервью|кандидат/.test(text)) return 'interview';
  if (/обратн[а-яё]+ связ|фидбек|руководител/.test(text)) return 'feedback';
  if (/инвентаризац/.test(text)) return 'inventory';
  if (/переговор|продаж|возражени|отказ[а-я]* клиент/.test(text)) return 'negotiation';
  if (/возврат|касс|вернуть товар|покупк|без чека/.test(text)) return 'returns';
}

function contextTopic(id) {
  if (['kbfile','pdf','rules','coursefile','returnsMemo','program'].includes(id)) return 'returns';
  if (['feedbackCourse','feedback','sbi','mistakes','recap'].includes(id)) return 'feedback';
  if (id === 'interviewGuide') return 'interview';
  return Object.keys(topics).find(topic => topics[topic].includes(id));
}

function preference(text) {
  if (/короче|покороче|коротк|быстро|перед сменой|чек.?лист/.test(text) && !/стать|видео|курс/.test(text)) return 'short';
  if (/видео/.test(text)) return 'video';
  if (/стать[юияи]|почитать/.test(text)) return 'article';
  if (/тренаж|симуляц|scorm/.test(text)) return 'practice';
  if (/курс[ауыеов]*($|[\s.,?!])/.test(text) && !/похож|этот курс/.test(text)) return 'course';
  if (/любо[йе]|без огранич/.test(text)) return 'any';
}

const formats = {
  course: ['course','interview','negotiation','feedbackCourse','chinese','conflicts'],
  article: ['article','lesson','feedbackGuide','inventory','interviewGuide','conflictGuide','followup'],
  video: ['video','conflicts'],
  practice: ['scorm'],
  short: ['kbfile','conflictGuide','feedbackGuide','followup','interviewGuide','inventory']
};

const minutes = { course: 90, lesson: 15, article: 8, video: 18, scorm: 20, kbfile: 3, conflicts: 45,
  conflictGuide: 5, feedbackGuide: 5, interview: 60, interviewGuide: 6, chinese: 60, inventory: 8,
  negotiation: 45, negotiationProgram: 120, followup: 5 };

function plan(topic) {
  if (topic === 'interview') return { steps: [
    'Выберите три критерия оценки кандидата для этой вакансии.',
    'Подготовьте по одному вопросу о реальном опыте на каждый критерий.',
    'Оставьте время на вопросы кандидата и договоритесь о следующем шаге.'
  ] };
  if (topic === 'returns') return { steps: [
    'До смены проверьте, где на кассе открыть журнал продаж.',
    'Потренируйтесь находить покупку по дате и сумме.',
    'Разберите с наставником случай, когда чек не нашёлся.'
  ] };
  return { text: 'К какой рабочей задаче хотите подготовиться?' };
}

export function recommend(input, chat, available = () => true) {
  const text = input.trim().toLowerCase();
  const previous = chat.messages.at(-1);
  const last = previous?.selection;
  const named = topicFor(text);
  const goalLink = text.match(/https?:\/\/[^\s]+\/goals?\/[^\s]+/)?.[0]?.replace(/[.,!?]+$/, '');
  const wantsPlan = /помоги подготовиться|составь план|помоги составить план/.test(text);
  if (wantsPlan) return plan(named || last?.topic);
  const request = /посоветуй|порекомендуй|подбери|хочу (научиться|освоить|освежить|лучше|сократить)|что (мне )?(пройти|изучить|посоветуешь)|какое обучение|чему .*научиться|научиться|подходящее обучение/.test(text);
  const more = /^(да[,.! ]|да$|покажи|другие|ещ[её]|а есть|есть ещ|(?:а )?что (?:есть )?ещ[её]|давай)/.test(text);
  const format = preference(text);
  const limit = text.match(/(?:до |не (?:более|дольше) |за |есть |только )?(\d+)\s*мин/);
  const level = /посложнее|продвинут/.test(text) ? 'advanced' : /попроще|начинающ/.test(text) ? 'basic' : null;
  const change = format || limit || level;
  const selected = last && previous.options?.some(label => label.toLowerCase() === text);
  const personalGoal = /чтобы (научиться|освоить|улучшить)|мне (поможет|подойдёт)/.test(text);
  const newTask = /^(найди|поищи|собери|объясни|перескажи|приведи|дай упражнение|давай я попробую|потренир|как |что у нас есть)/.test(text);
  const explicitSearch = /^(покажи|подбери).*(курсы по|материалы по|инструкцию|чек.?лист)/.test(text) && !/ещ[её]|други/.test(text);
  if (!goalLink && !selected) {
    if (/^покажи (на |пример|рабочий|ещ[её] пример|два способа)/.test(text)) return;
    if ((newTask || explicitSearch) && !personalGoal) return;
    if (last && /^(нет(, спасибо)?|не надо|спасибо)[.!]*$/.test(text)) {
      return { text: 'Хорошо. Если захотите продолжить подбор, напишите, что изменить.' };
    }
    const continuation = last && (more || change || last.waiting || named && !/\?/.test(text));
    if (!request && !continuation && !personalGoal) return;
  }

  const refers = /эт(ом|от|ой|ому)|похож|по теме|в этом/.test(text);
  const fromExample = Object.hasOwn(topics, previous?.exampleTopic) && previous.exampleTopic;
  const related = fromExample || last?.topic || contextTopic(previous?.tutorMaterial) || contextTopic(previous?.ids?.[0]) || contextTopic(chat.context);
  const topic = named || (refers ? related : !request || change || more ? last?.topic : undefined);
  const same = Boolean(topic && topic === last?.topic && !goalLink);
  const selection = { topic, seen: same ? [...last.seen] : [] };
  if (/похож/.test(text) && chat.context && !selection.seen.includes(chat.context)) selection.seen.push(chat.context);
  const ask = (text, waiting, options) => ({ text, selection: { ...selection, waiting }, options });
  const reply = (ids, text = '', after) => {
    const visible = ids.filter(id => !selection.seen.includes(id) && available(id)).slice(0, 3);
    if (!visible.length) return ask('Не нашёл подходящего обучения. Что можно изменить в запросе?', 'change');
    selection.seen.push(...visible);
    const reason = id => notes[id] || learningMaterials[id].description;
    const single = visible.length === 1;
    return { selection, ids: visible, materialExample: true, text: single ? '' : text,
      notes: single ? undefined : Object.fromEntries(visible.map(id => [id, reason(id)])),
      after: single ? after || reason(visible[0]) : after };
  };

  if (goalLink) {
    if (goalLink !== 'https://lnd.skillaz.ru/goal/example') return ask('Не удалось открыть цель. Опишите, какого результата вы хотите достичь, или пришлите другую ссылку.', 'goal');
    selection.topic = 'returns';
    return reply(['course'], '', 'Ваша цель — самостоятельно оформлять возвраты. В этом курсе разобраны основные этапы и случаи, когда у покупателя нет чека.');
  }
  if (/мои цели|моим целям|под мои цели/.test(text)) return ask('Для какой цели подобрать обучение?', 'goal', ['Самостоятельно оформлять возвраты','Давать обратную связь команде']);
  if (/повторн.*обращен/.test(text)) return ask('С чем чаще всего возвращаются клиенты после первого ответа?', 'task');
  if (!topic) {
    if (/обучение по .+|хочу научиться .+|по теме .+/.test(text) && !refers) return ask('Не нашёл подходящего обучения по этой теме. Какую рабочую задачу вы хотите решить?', 'goal');
    return ask('Чему вы хотите научиться? Можете назвать тему или описать рабочую задачу. Например, «Хочу научиться давать обратную связь команде».', 'goal');
  }
  if (topic === 'combined' && (!available('chinese') || !topics.negotiation.some(id => available(id)))) {
    return ask('Не нашёл подходящего обучения по переговорам на китайском языке. Как можно расширить запрос?', 'goal');
  }
  if (topic === 'combined') return ask('Не нашёл подходящего обучения по переговорам на китайском языке.\n\nМогу подобрать материалы по деловым переговорам или по изучению китайского языка. Что вам ближе?', 'alternative', ['Деловые переговоры','Китайский язык']);
  if (topic === 'returns' && /сократ.*врем|ускор|быстрее/.test(text) && !/поиск|ищу/.test(text)) return ask('На каком этапе вы тратите больше всего времени?', 'stage');
  if (topic === 'returns' && /долго ищу|поиск покупк|найти покупк/.test(text)) return reply(['lesson'], '', 'Возможно, вам поможет поиск покупки по дате и сумме. В этом уроке показано, как найти нужную операцию.');
  if (topic === 'returns' && /освежить|повторить|уже проходил/.test(text)) {
    return { ...reply(['course'], '', 'Вы уже проходили этот курс. Вернитесь к уроку «Как найти покупку по дате и сумме», чтобы вспомнить, какие данные уточнить у клиента.'), emphasis: '«Как найти покупку по дате и сумме»' };
  }

  const accept = last?.waiting === 'article' && more;
  selection.format = accept ? 'article' : format || (same && last.format) || 'any';
  const longer = /дольше|свыше|больше/.test(text);
  selection.limit = longer ? undefined : limit ? Number(limit[1]) : same && last.limit;
  selection.level = level || (same && last.level);
  const pool = [...topics[topic]];
  if (topic === 'returns' && (selection.format === 'short' || selection.limit)) pool.unshift('kbfile');
  if (topic === 'feedback' && selection.format === 'course') pool.push('feedbackCourse');
  if (topic === 'interview' && ['article','short'].includes(selection.format)) pool.push('interviewGuide');
  const advanced = ['scorm','negotiationProgram','conflicts'];
  const matches = pool.filter(id => available(id) && (!formats[selection.format] || formats[selection.format].includes(id))
    && (!selection.limit || minutes[id] <= selection.limit)
    && (!selection.level || advanced.includes(id) === (selection.level === 'advanced')));
  const options = matches.filter(id => !selection.seen.includes(id));
  if (!options.length) {
    if (topic === 'conflict' && selection.format === 'video' && selection.limit >= minutes.conflictGuide
        && selection.limit < minutes.conflicts && pool.every(id => available(id) && !selection.seen.includes(id))) {
      return ask('Не нашёл подходящего обучения по управлению конфликтами в формате видеокурса до ' + selection.limit + ' минут.\n\nЕсть короткие статьи и более длинные видеокурсы. Что вам удобнее?', 'alternative', ['Короткие статьи','Видеокурсы дольше ' + selection.limit + ' минут']);
    }
    if (topic === 'returns' && selection.format === 'course' && !selection.seen.includes('article') && available('article') && (!selection.limit || selection.limit >= minutes.article)) {
      return ask((matches.length ? 'Других курсов по оформлению возвратов не нашёл.' : 'Не нашёл подходящего обучения в формате курса.') + ' Показать статью по этой теме?', 'article');
    }
    return ask((matches.length ? 'Других подходящих материалов по этой теме не нашёл.' : 'Не нашёл подходящего обучения с такими условиями.') + ' Что можно изменить в запросе?', 'change');
  }
  if (accept) return reply(['article']);
  if (topic === 'returns' && options[0] === 'course' && options.length === 1) return reply(['course'], '', 'Здесь вы разберёте весь процесс возврата и узнаете, как найти покупку, если у клиента нет чека.');
  const intro = options[0] === 'course' && options[1] === 'article' && options[2] === 'lesson'
    ? 'Начните с курса. Если на смене понадобится быстро свериться с инструкцией, откройте одну из статей.'
    : options[0] === 'video' && options[1] === 'scorm' ? 'В видео можно посмотреть, как проходит возврат, а в тренажёре — попробовать самостоятельно.' : '';
  return reply(options, intro, options.length > 3 ? 'Есть ещё подходящие материалы по этой теме. Показать другие варианты?' : undefined);
}
