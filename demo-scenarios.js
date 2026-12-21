import { adaptationPrompts, prompts } from './model.js?v=context-1';

export const demoGroups = [
  {
    id: 'entries',
    label: 'Входы и выходы',
    scenarios: [
      ['home-icon', 'Вход из шапки', 'home']
    ]
  },
  {
    id: 'general',
    label: 'Общее',
    scenarios: [
      ['general', 'Старт · с адаптацией', 'general'],
      ['without-adaptation', 'Старт · без адаптации', 'general'],
      ['empty', 'Пустая выдача', 'search', prompts.empty],
      ['retry', 'Ошибка поиска', 'search', 'Найди курс по возвратам'],
      ['vague', 'Уточнение запроса', 'search', prompts.vague]
    ]
  },
  {
    id: 'context',
    label: 'Контекст',
    scenarios: [
      ['context', 'Старт · курс', 'general', '', 'course'],
      ['context-article', 'Старт · статья базы знаний', 'general', '', 'article'],
      ['context-none', 'Старт · без материала', 'general'],
      ['context-switch', 'Смена страницы с черновиком', 'general', '', 'course'],
      ['context-remove', 'Удаление и повторный вход', 'general', '', 'course'],
      ['context-scroll', 'Прокрутка в поле ввода', 'general', '', 'course'],
      ['context-search', 'Переход из выдачи', 'general', '', 'course'],
      ['context-other', 'Поиск по другой теме', 'general', 'Найди инструкцию по инвентаризации', 'course'],
      ['context-sources', 'Контекст и источники ответа', 'general', prompts.answer, 'course'],
      ['context-history', 'Смена материала в переписке', 'general', '', 'coursefile'],
      ['context-long', 'Длинное сообщение', 'general', '', 'longArticle'],
      ['context-link', 'Ссылка на другой курс', 'general', '', 'course'],
      ['context-unavailable', 'Материал недоступен', 'general'],
      ['context-broken', 'Ссылка не открывается', 'general', '', 'course'],
      ['context-description', 'Только описание', 'general', 'Объясни проще', 'video']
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
    label: 'ИИ-тьютор',
    scenarios: [
      ['tutor-start', 'Старт', 'general', '', null, 'tutor'],
      ['explain', 'Объяснение материала', 'tutor', 'Объясни проще', 'lesson'],
      ['practice', 'Тренировка', 'tutor', 'Хочу потренироваться', 'lesson'],
      ['recommendations', 'Подбор обучения', 'tutor', prompts.tutor],
      ['tutor', 'Старт из материала', 'tutor', '', 'lesson'],
      ['course', 'Вход из курса', 'tutor', '', 'course'],
      ['video', 'Вопрос по видео', 'tutor', 'Объясни проще', 'video'],
      ['scorm', 'Вопрос по SCORM', 'tutor', 'Объясни проще', 'scorm']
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
