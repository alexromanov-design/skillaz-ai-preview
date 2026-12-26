import { adaptationPrompts, prompts } from './model.js?v=dialog-3';

export const demoGroups = [
  {
    id: 'entries',
    label: 'Входы и выходы',
    scenarios: [
      ['home-icon', 'Вход из шапки', 'home'],
      ['entry-player', 'Статья в курсе', 'home', '', 'feedback'],
      ['entry-article', 'Статья базы знаний', 'home', '', 'article'],
      ['entry-file', 'Файл базы знаний', 'search', 'Найди чек-лист кассира'],
      ['entry-search', 'Нет результатов поиска или фильтрации', 'home', '', 'track'],
      ['entry-empty', 'Нет назначенных обучений', 'home', '', 'track']
    ]
  },
  {
    id: 'general',
    label: 'Общее',
    scenarios: [
      ['general', 'Старт', 'general'],
      ['empty', 'Пустая выдача', 'search', prompts.empty],
      ['retry', 'Ошибка поиска', 'search', 'Найди курс по возвратам'],
      ['vague', 'Уточнение запроса', 'search', prompts.vague]
    ]
  },
  {
    id: 'context',
    label: 'Контекст',
    scenarios: [
      ['context-article', 'Старт · с материалом', 'general', '', 'article'],
      ['context-none', 'Старт · без материала', 'general'],
      ['context-switch', 'Смена страницы с черновиком', 'general', '', 'course'],
      ['context-search', 'Переход из выдачи', 'general', '', 'course'],
      ['context-other', 'Поиск по другой теме', 'general', 'Найди инструкцию по инвентаризации', 'course'],
      ['context-history', 'История переписки по разным материалам', 'general', '', 'coursefile'],
      ['context-link', 'Ссылка на другой курс', 'general', '', 'course'],
      ['context-unavailable', 'Материал недоступен', 'general'],
      ['context-broken', 'Ссылка не открывается', 'general', '', 'course'],
      ['context-description', 'Доступны только название и описание', 'general', 'Объясни проще', 'video']
    ]
  },
  {
    id: 'search',
    label: 'Поиск материалов',
    scenarios: [
      ['search', 'Старт', 'search'],
      ['materials', 'Короткая выдача', 'search', 'Найди материал по возвратам'],
      ['long-results', 'Большая выдача', 'search', 'Найди материал по возвратам'],
      ['results', 'Поиск обучения', 'search', prompts.results],
      ['answer-single', 'Ответ · один источник', 'search', prompts.answer],
      ['answer', 'Ответ · источники по шагам', 'search', prompts.answer],
      ['limited', 'Недостаточно данных для ответа', 'search', prompts.limited],
    ]
  },
  {
    id: 'tutor',
    label: 'Тьютор',
    scenarios: [
      ['tutor-start', 'Старт с контекстом', 'general', '', 'feedbackCourse'],
      ['tutor', 'Пересказать кратко', 'tutor', 'Перескажи статью кратко', 'feedback'],
      ['explain', 'Объяснить проще', 'tutor', 'Объясни проще, что в статье сказано о трёх типах обратной связи', 'feedback'],
      ['understand', 'Разобраться в материале', 'tutor', 'Чем отличаются три типа обратной связи?', 'feedback'],
      ['example', 'Привести пример', 'tutor', 'Коллега прислал отчёт без итоговой суммы. Покажи два способа попросить его добавить её.', 'feedback'],
      ['recommendations', 'Подбор обучения', 'tutor', prompts.tutor]
    ]
  },
  {
    id: 'adaptation',
    hidden: true,
    label: 'Адаптация',
    scenarios: [
      ['adaptation-start', 'Старт', 'general'],
      ['adaptation', 'Задачи на сегодня', 'adaptation', adaptationPrompts.today]
    ]
  }
];

const visibleIds = demoGroups.filter(group => !group.hidden)
  .flatMap(group => group.scenarios.map(([id]) => id));

export function adjacentDemo(id, direction) {
  return visibleIds[visibleIds.indexOf(id) + direction];
}

export const demos = Object.fromEntries([
  ...demoGroups.flatMap(group => group.scenarios.map(([id, , ...entry]) => [id, entry]))
]);

export function getDemoGroup(scenario) {
  return demoGroups.find(group => group.scenarios.some(([id]) => id === scenario)) || demoGroups[0];
}

const pageSets = {
  'home-icon': ['home','track','catalog','library','course','program'],
  'entry-search': ['track','catalog','library'],
  'context-article': ['article','course','program','coursefile','video','scorm','longArticle'],
  'context-switch': ['course','article','coursefile','inventory','home'],
  'context-search': ['course','coursefile','article','inventory'],
  'context-history': ['coursefile','course','article','longArticle']
};

export function scenarioPages(id) {
  return Object.hasOwn(pageSets, id) ? pageSets[id] : [];
}

export function adjacentPage(id, page, direction) {
  const pages = scenarioPages(id);
  const index = pages.indexOf(page);
  return index < 0 ? undefined : pages[index + direction];
}

export function entryPage(id, requested) {
  const linkedPages = ['team','article','rules','inventory','longArticle','negotiation','negotiationProgram','service','feedbackCourse'];
  if (id === 'home-icon' && linkedPages.includes(requested)) return requested;
  return scenarioPages(id).includes(requested) ? requested : demos[id][2] || 'home';
}
