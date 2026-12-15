import { adaptationPrompts, materials, prompts } from './model.js';
import { SEARCH_SHIMMER_MS } from './search-wait.js';

export const icon = (name, extra = '') => `<span class="icon ${extra}" aria-hidden="true" style="--icon:url('assets/${name}.svg')"></span>`;
export const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
export const button = (label, action, options = {}) => {
  const { variant = 'secondary', glyph, suffix, sparkle = false, small = false, iconOnly = false, tooltip = false, xs = false, pressed } = options;
  const name = escape(label);
  const toggle = pressed === undefined ? '' : ` aria-pressed="${pressed}"`;
  return `<button type="button" class="button ${variant}${xs ? ' xs' : small ? ' small' : ''}${iconOnly ? ' square' : ''}${tooltip ? ' has-tooltip' : ''}" data-action="${action}"${toggle}${iconOnly ? ` aria-label="${name}"${tooltip ? '' : ` title="${name}"`}` : ''}>${glyph ? (sparkle ? `<span class="paired-icon">${icon(glyph)}${icon('sg-astrostar-outlined', 'sparkle')}</span>` : icon(glyph)) : ''}${iconOnly ? '' : name}${suffix ? icon(suffix, 'suffix') : ''}${tooltip ? `<span class="tooltip-s" aria-hidden="true">${name}</span>` : ''}</button>`;
};

const nav = [
  ['home', 'ds-home', 'Главная'],
  ['track', 'ds-course', 'Моё обучение'],
  ['catalog', 'ds-element-book', 'Каталог'],
  ['library', 'ds-article', 'База знаний']
];

function navigation(page) {
  const active = ['article', 'pdf'].includes(page) ? 'library' : page;
  return nav.map(([key, glyph, label]) => `<button class="nav-item" data-action="page:${key}" ${key === active ? 'aria-current="page"' : ''}>${icon(glyph)}${label}</button>`).join('');
}

function pageCard(id, eyebrow, description, glyph) {
  const material = materials[id];
  return `<button class="page-card" data-action="page:${id}"><span class="tile">${icon(glyph || material.icon)}</span><span class="meta">${eyebrow || material.type}</span><strong>${material.title}</strong><span class="muted body-small">${description || material.description}</span></button>`;
}

const desktopSections = [
  ['team', 'Моя команда'], ['company', 'Моя компания'], ['requests', 'Заявки и запросы'],
  ['performance', 'Эффективность'], ['learning', 'Обучение'], ['career', 'Карьера'],
  ['mentorship', 'Наставничество'], ['rating', 'Оценка'], ['other', 'Другое'], ['external', 'Внешние ссылки']
];

function desktopMenu(page) {
  return `<div class="menu-search">${icon('ds-search')}<input type="search" aria-label="Поиск по меню" placeholder="Поиск по меню">${icon('menu-collapse', 'collapse-mark')}</div>
    <nav class="desktop-nav" aria-label="Разделы LMS">${desktopSections.map(([key, title], index) => {
      const row = `${icon('menu-' + key)}<span>${title}</span>${index ? '<span class="chev" aria-hidden="true"></span>' : ''}`;
      if (key === 'learning' || key === 'other') {
        const links = key === 'learning' ? nav.filter(([id]) => id === 'track' || id === 'catalog') : nav.filter(([id]) => id === 'library');
        const open = links.some(([id]) => id === page);
        return `<details class="menu-entry" ${open ? 'open' : ''}><summary class="menu-item">${row}</summary><div class="menu-items">${links.map(([id, glyph, label]) => button(label, 'page:' + id, { glyph, small: true, variant: 'tertiary' })).join('')}</div></details>`;
      }
      return `<div class="menu-item menu-entry">${row}</div>`;
    }).join('')}</nav><div class="menu-support menu-item">${icon('menu-support')}Поддержка</div>`;
}

function home(entry) {
  const search = entry === 'home-search';
  const ask = entry === 'home-ask';
  const widgetAction = search ? button('Найти материал', 'entry:search', { variant: 'entry-search', glyph: 'entry-search' })
    : ask ? button('Спросить AI', 'entry:general', { variant: 'entry-ask', glyph: 'entry-ai' }) : '';
  const tabs = [['Что мне сделать сегодня','3'],['Какие курсы мне назначены','11'],['Что у меня по ИПР','1'],['Что важного по адаптации','2'],['Что мне нужно пройти по оценке','3'],['Какие еще задания у меня есть','7']];
  const tasks = [
    ['compass','План адаптации','Пройти тест на знание регламента информационной безопасности', 'В процессе','до 13 сен (-1 дн.)'],
    ['menu-learning','Курс','Корпоративная культура: как её не испортить и построить', 'В процессе','до 13 сен (-1 дн.)'],
    ['menu-rating','Оценка','Пульс команды: квартальная оценка', 'Не начата','до 14 сен (сегодня)']
  ];
  const cards = [
    ['hr','HR-старт: с чего начинается работа с людьми','3 из 5',60],
    ['interview','Собеседование будущего: как найти того, кто не ищет работу','1 из 10',10],
    ['learning','Собеседование будущего: FullStack для веб-разработки','1 из 10',10]
  ];
  return `<div class="page-content home">
    <div class="home-heading"><h1>Добрый день, Виктория</h1><span class="home-settings"><img src="assets/entry-settings.svg" alt="">Настроить</span></div>
    <section class="task-widget" aria-labelledby="task-title">
      <div class="widget-top">
        <div><div class="task-heading"><h2 id="task-title">Собрали важное для вас</h2>${widgetAction ? '' : '<img class="widget-star" src="assets/ai-widget.svg" alt="">'}</div>
          <p class="muted task-description">Сначала показываем то, что требует вашего действия раньше</p>
        </div>
        ${widgetAction}
      </div>
      <div class="task-filters">${tabs.map(([title,count],index) => `<span class="${index === 0 ? 'selected' : ''}">${title} <b>${count}</b></span>`).join('')}<button class="more-tabs" data-action="more-tabs" aria-expanded="false">Еще</button></div>
      <div class="task-cards">${tasks.map(([glyph,type,title,status,due],index) => `<article class="task-card"><div class="card-meta">${icon(glyph)}${type}${index === 1 ? '<span class="required">Обязательный</span>' : ''}</div><h3>${index === 0 ? `<button type="button" class="task-link" data-action="page:adaptation">${title}</button>` : title}</h3><span class="task-status ${index === 2 ? 'not-started' : ''}">${status}</span><p class="deadline ${index === 2 ? 'today' : ''}">${due}</p></article>`).join('')}</div>
    </section>
    <section aria-labelledby="continue-title"><h2 id="continue-title">Продолжите обучение</h2><div class="learning-cards">${cards.map(([cover,title,count,percent],index)=>`<article class="learning-card"><div class="learning-cover"><img src="assets/cover-${cover}.jpg" alt=""><span class="cover-label ${index ? 'recommended' : ''}">${index ? 'Рекомендовано' : 'Обязательное'}</span><span class="progress-count">${count}</span><span class="cover-progress" style="--progress: ${percent}%"></span></div><div class="learning-description"><h3>${title}</h3><p class="card-meta">${icon('menu-learning')}Онлайн-курс <span class="rating">★</span> 4.5</p></div></article>`).join('')}</div></section>
  </div>`;
}

function adaptationPage() {
  const tasks = [
    'Провести первичную квалификацию лида по чек-листу BANT/SPICED',
    'Провести 5 квалификационных встреч и зафиксировать итог в CRM',
    'Получить обратную связь по квалификации на встрече с руководителем'
  ];
  return `<div class="page-content detail">
    <div>${button('Назад', 'page:home', { variant: 'tertiary', glyph: 'ds-arrow-left' })}</div>
    <div class="adaptation-grid">
      <section>
        <div class="adaptation-tabs"><span>Маршрут</span><strong>Цели адаптации 0%</strong><span>Чат</span><span>FAQ</span></div>
        <p class="adaptation-notice">Ваши рабочие цели по плану. Откройте цель, чтобы увидеть шаги и отслеживать прогресс.</p>
        <details class="adaptation-goal" open>
          <summary><strong>Освоить квалификацию лидов и самостоятельно проводить встречи с клиентами</strong><span class="task-status not-started">Не начата</span></summary>
          <div class="adaptation-progress"><progress value="0" max="100" aria-label="Прогресс цели адаптации"></progress><span class="meta">0% · до 6 мар</span></div>
          <div class="adaptation-tasks">${tasks.map(title=>`<article><strong>${title}</strong><p class="meta">до 6 мар</p></article>`).join('')}</div>
        </details>
        <div class="adaptation-goal adaptation-other"><strong>Вывести 3 сделки на этап КП и выполнить план на 80%</strong><span class="task-status not-started">Не начата</span></div>
      </section>
      <aside class="adaptation-aside">
        <section><strong>Информация</strong><p>5-дневка, 09:00–18:00 по МСК</p><p>Офис</p></section>
        <section><strong>Сроки плана</strong><p><span class="task-status">В процессе</span></p><p>01.03.26 – 31.05.26</p><strong>Мой прогресс</strong><progress value="0" max="100" aria-label="Прогресс плана адаптации"></progress></section>
      </aside>
    </div>
  </div>`;
}

function collection(page, query) {
  const catalog = page === 'catalog';
  const library = page === 'library';
  const title = catalog ? 'Каталог' : library ? 'База знаний' : 'Моё обучение';
  const ids = library ? ['article', 'pdf'] : ['course', 'program'];
  const filtered = ids.filter((id) => !query || materials[id].title.toLowerCase().includes(query.toLowerCase().trim()));
  return `<div class="page-content"><h1>${title}</h1>
    <div class="section-header collection-tools">
      <form class="local-search" id="local-search">${icon('ds-search')}<input name="query" aria-label="Поиск по разделу" placeholder="${catalog ? 'Поиск по каталогу' : library ? 'Поиск по базе знаний' : 'Поиск по моему обучению'}" value="${escape(query)}"><button class="button tertiary small" type="submit">Найти</button></form>
      ${query ? button('Сбросить', 'clear-query', { variant: 'tertiary' }) : ''}
    </div>
    ${filtered.length ? `<div class="card-grid">${filtered.map(id => pageCard(id)).join('')}</div>` : `
      <section class="empty"><span class="tile">${icon('ds-search')}</span><h2>Ничего не нашли</h2><p class="muted">Попробуйте изменить запрос.${catalog ? ' Skillaz AI может поискать также в элементах курса и базе знаний.' : ''}</p>
      ${catalog ? button('Поискать в Skillaz AI', 'entry:catalog', { glyph: 'sg-astrostar-outlined' }) : ''}</section>`}
  </div>`;
}

function course(page) {
  const isProgram = page === 'program';
  const material = materials[page];
  const rows = isProgram ? ['course'] : ['lesson', 'video', 'scorm'];
  const outline = ids => ids.map(id => {
    const item = materials[id];
    return `<div class="learning-row"><span class="tile">${icon(item.icon)}</span><div class="grow"><strong>${item.title}</strong><p class="meta">${item.type}</p></div>${button(item.open, 'page:' + id, { small: true, variant: 'tertiary' })}</div>`;
  }).join('');
  return `<div class="page-content detail">
    <div>${button('Назад', isProgram ? 'page:catalog' : 'page:track', { variant: 'tertiary', glyph: 'ds-arrow-left' })}</div>
    <div class="course-detail-grid">
      <section class="course-main">
        <h1>${material.title}</h1>
        <p class="card-meta">${icon(material.icon)}${isProgram ? 'Программа' : 'Онлайн-курс'} <span class="rating">★</span> 4.5</p>
        <p class="intro">${material.description}</p>
        <div class="detail-progress"><span class="meta">Пройдено 0 из ${rows.length}</span><progress value="0" max="${rows.length}" aria-label="Прогресс"></progress></div>
        <div class="course-tags"><span>Продажи</span><span>Возвраты</span></div>
        <div class="course-tabs">
          <input type="radio" name="course-tab" id="course-content" checked><label for="course-content">Содержание</label>
          <input type="radio" name="course-tab" id="course-files"><label for="course-files">Материалы</label>
          <div class="outline course-content-pane">${outline(rows)}</div>
          <div class="outline course-files-pane">${outline(['coursefile'])}</div>
        </div>
      </section>
      <aside class="course-summary">
        <img class="course-detail-cover" src="assets/course-detail-cover.png" alt="">
        ${button('Начать обучение', isProgram ? 'page:course' : 'page:lesson', { variant: 'primary' })}
        ${isProgram ? '' : button('Помочь с обучением', 'entry:course', { glyph: 'sg-astrostar-outlined' })}
        <dl><dt>Тип назначения</dt><dd>Обязательное</dd><dt>Дедлайн</dt><dd>—</dd></dl>
      </aside>
    </div>
  </div>`;
}

function materialPath(path) {
  if (!path?.length) return '';
  const crumbs = path.map((label, index) => {
    const separator = index ? '<span class="path-separator" aria-hidden="true">›</span><span class="sr-only"> / </span>' : '';
    return `<span class="path-part">${separator}${escape(label)}</span>`;
  }).join('');
  return `<p class="meta material-path"><span class="sr-only">Расположение: </span>${crumbs}</p>`;
}

function reader(page, source) {
  const material = materials[page];
  if (page === 'negotiation' || page === 'negotiationProgram') {
    return `<div class="page-content detail"><div class="course-detail-grid"><section class="course-main">
      <h1>${material.title}</h1><p class="card-meta">${material.type}</p><p class="intro">${material.description}</p>
      <h2>Содержание</h2>${page === 'negotiationProgram' ? button(materials.negotiation.title, 'page:negotiation') : '<ol><li>Подготовка к встрече</li><li>Вопросы клиенту</li><li>Фиксация договорённостей</li></ol>'}
    </section><aside class="course-summary"><img class="course-detail-cover" src="assets/${materialCovers[page]}" alt=""></aside></div></div>`;
  }
  const coursePage = ['returnsMemo', 'lesson', 'video', 'scorm', 'coursefile', 'webinar', 'audio'].includes(page);
  const pdf = ['returnsMemo', 'pdf', 'coursefile', 'kbfile'].includes(page);
  return `<div class="page-content detail">
    <div>${button(coursePage ? 'Назад к курсу' : 'Назад к базе знаний', coursePage ? 'page:course' : 'page:library', { variant: 'tertiary', glyph: 'ds-arrow-left' })}</div>
    <div class="section-header">
      ${materialPath(material.path)}
      ${source || pdf || ['webinar', 'audio'].includes(page) ? '' : button('Помочь с материалом', 'entry:' + page, { glyph: 'sg-astrostar-outlined' })}
    </div>
    <div class="reading">
      <h1>${material.title}</h1>
      <p class="meta reading-meta">${material.type}${coursePage ? (page === 'lesson' ? ' · 5 мин' : page === 'video' ? ' · 8 мин' : '') : ''}</p>
      ${pdf && !source ? `<div class="pdf-intro"><p class="meta">Страница 1</p><h2>${escape(material.title)}</h2><p>Порядок оформления возвратов и поиска операций на кассе.</p></div>` : ''}
      ${page === 'rules' ? `<section id="source-fragment">
          <h2>Проверка покупки</h2><p>Найдите покупку в журнале продаж и сверьте название товара и сумму.</p>
          <h2>Оформление на кассе</h2><p>В исходной операции выберите товары для возврата. Перед подтверждением проверьте количество и итоговую сумму.</p>
        </section>` : ['video', 'scorm', 'webinar', 'audio'].includes(page) ? `<div class="video-placeholder">${icon('ds-play')}<span>${material.title}</span></div><p>${material.description}</p>` : `
        <p>${page === 'lesson' ? 'Покупатель может обратиться за возвратом без бумажного чека. Начните с проверки, можно ли найти запись о покупке.' : 'Для проверки возврата найдите запись о покупке в кассе.'}</p>
        <section class="source-fragment ${source ? 'highlight' : ''}" id="source-fragment">
          ${pdf ? `<p class="meta">Страница ${page === 'kbfile' ? '2' : '4'}</p>` : ''}<h2>Поиск операции</h2>${excerpts[page] ? `<p>${escape(excerpts[page])}</p>` : ''}
          <ol><li>Уточните дату покупки.</li><li>Найдите операцию в кассе. Если есть несколько совпадений, сверьте сумму или товар.</li><li>Если покупку найти не удалось, обратитесь к старшему кассиру.</li></ol>
        </section>`}
      ${page === 'lesson' ? `<div class="reading-footer">${button('Следующий элемент', 'page:video', { variant: 'primary' })}</div>` : ''}
    </div>
  </div>`;
}

export function shell(page, { panel, query, source, hasChat, entry }) {
  const showReturn = source && hasChat && !panel;
  let body = page === 'adaptation' ? adaptationPage() : home(entry);
  if (['catalog', 'track', 'library'].includes(page)) body = collection(page, query);
  if (['course', 'program'].includes(page)) body = course(page);
  if (materials[page] && !['course', 'program'].includes(page)) body = reader(page, source);
  return `<div class="layout ${panel ? 'panel-open' : ''}">
    <aside class="sidebar" aria-label="Навигация LMS"><button class="brand" data-action="page:home" aria-label="Skillaz — главная"><img src="assets/logo.svg" alt="Skillaz"></button>
      ${desktopMenu(page)}
    </aside>
    <div class="work">
      <header class="topbar">
        <button class="brand mobile-brand" data-action="page:home" aria-label="Skillaz — главная"><img src="assets/mobile-mark.svg" alt=""><img src="assets/mobile-logo.svg" alt=""></button>
        <div class="header-actions">
          ${showReturn ? button('К разговору в Skillaz AI', 'return', { glyph: 'ds-chat', variant: 'tertiary' }) : `<button class="button tertiary small ai-trigger" aria-label="Skillaz AI" data-action="entry:general" aria-expanded="${Boolean(panel)}" aria-controls="assistant-panel"><img src="assets/ai-trigger.svg" alt=""><span>Skillaz AI</span></button>`}
          <span class="notification"><img src="assets/bell.svg" alt="Уведомления"></span>
          <span class="profile"><img class="avatar" src="assets/avatar.jpg" alt=""><span>Виктория Миронова</span><span class="chev" aria-hidden="true"></span></span>
          <span class="mobile-burger">${icon('mobile-menu')}</span>
        </div>
      </header>
      <main class="surface" id="main">${body}</main>
      <nav class="mobile-nav" aria-label="Навигация LMS">${navigation(page)}</nav>
    </div>
    ${panel || ''}
  </div>`;
}

const materialCovers = { negotiation: 'negotiation.png', negotiationProgram: 'negotiation-program.png', course: 'result-course-cover.png', program: 'result-program-cover.png' };
const materialGlyphs = {
  returnsMemo: 'result-file', coursefile: 'result-file', kbfile: 'result-file', pdf: 'result-file',
  rules: 'result-text-lines', article: 'result-text-lines', lesson: 'result-text-lines', followup: 'result-text-lines',
  video: 'result-video', scorm: 'result-scorm', webinar: 'result-webinar', audio: 'result-audio'
};
const materialNotes = {
  video: 'Демонстрация оформления возврата на кассе',
  kbfile: 'На стр. 2 — что проверить перед оформлением возврата',
  lesson: '«Если покупатель пришёл для возврата без чека, уточните дату покупки и найдите операцию в кассе»',
  webinar: materials.webinar.description, audio: materials.audio.description
};

function resultCard(id, compact, sourceLabel, materialExample, revealIndex = null, note) {
  const item = materials[id];
  const cover = materialCovers[id];
  const action = sourceLabel || item.open;
  const type = {
    course: 'Онлайн-курс', program: 'Программа курсов', kbfile: 'Файл базы знаний', pdf: 'Файл базы знаний',
    returnsMemo: 'Файл', coursefile: 'Файл'
  }[id] || item.type;
  const isCourseElement = ['returnsMemo', 'coursefile', 'lesson', 'video', 'audio', 'scorm', 'webinar'].includes(id);
  const label = isCourseElement ? type + (id === 'lesson' ? '' : ' курса') + ' «' + materials.course.title + '»' : type;
  const path = id === 'pdf' && !compact ? item.path.slice(1, -1) : ['rules', 'article', 'kbfile'].includes(id) || compact ? item.path : undefined;
  const caption = note ?? (materialExample ? '' : compact
    ? id === 'lesson' ? 'Фрагмент «Поиск операции»' : ''
    : item.fragment || item.description);
  const glyph = materialGlyphs[id];
  return `<article class="result"${revealIndex === null ? '' : ` style="--card-order:${revealIndex}"`}>
    <a class="material-card ${id === 'article' ? 'material-card-article' : ''}" href="?screen=${item.destination || id}" data-action="source:${id}">
      <span class="material-visual ${cover ? 'has-cover' : ''}">
        ${cover ? `<img src="assets/${cover}" alt="">`
          : glyph ? `<span class="asset-mask result-glyph" style="--glyph:url(assets/${glyph}.svg)" aria-hidden="true"></span>` : icon(item.icon)}
      </span>
      <div class="material-copy">
        <h3>${escape(item.title)}${id === 'pdf' ? '.pdf' : ''}</h3>
        ${caption ? `<p class="material-note">${escape(caption)}</p>` : ''}
        <p class="material-type">${['course', 'negotiation'].includes(id) ? '<img class="material-course-icon" src="assets/material-course.svg" alt="">' : ['program', 'negotiationProgram'].includes(id) ? '<span class="asset-mask" style="--glyph:url(assets/result-program-type.svg)" aria-hidden="true"></span>' : ''}${escape(label)}</p>
        ${materialPath(path)}
      </div>
      <img class="material-arrow" src="assets/material-arrow.svg" alt="">
      <span class="sr-only">${escape(action)}</span>
    </a>
  </article>`;
}

function messageActions(message, index, attributes) {
  const controls = [['copy', 'Копировать ответ'], ['like', 'Хороший ответ'], ['dislike', 'Плохой ответ']];
  return `<div ${attributes} role="group" aria-label="Действия с ответом">${controls.map(([action, label]) => {
    const name = action === 'copy' && message.copied ? 'Скопировано' : label;
    return button(name, action + ':' + index, {
      variant: 'gray', xs: true, iconOnly: true, glyph: 'message-' + action,
      pressed: action === 'copy' ? undefined : message.rating === action
    });
  }).join('')}${message.citations ? sourceFooter(message, index) : ''}</div>`;
}

const inlineLimit = 2;

const excerpts = {
  kbfile: 'Уточните дату покупки у клиента.',
  lesson: 'Откройте журнал продаж и найдите операции за указанную покупателем дату.',
  pdf: 'Если найдено несколько операций, уточните у покупателя сумму покупки или наименование товара.',
  article: 'Для оформления возврата откройте журнал продаж на кассе и выберите операцию, соответствующую покупке клиента.',
  coursefile: 'Перед оформлением возврата убедитесь, что наименование товара и сумма покупки совпадают с данными кассовой операции.'
};

function sourceLink(id, ids, { mode = 'row', step } = {}) {
  const page = { kbfile: 2, pdf: 4, coursefile: 4 }[id];
  const excerpt = id === 'lesson' && step === 2 ? 'Если покупку найти не удалось, обратитесь к старшему кассиру.' : excerpts[id];
  const target = `href="?screen=${id}#source-fragment" data-action="source:${id}"`;
  const title = escape(materials[id].title);
  const row = `<a class="source-row" ${target}><span class="source-meta">${icon(materialGlyphs[id])}${page ? 'PDF · стр. ' + page : 'Статья'}</span><strong>${title}</strong><span class="source-quote">${escape(excerpt)}</span></a>`;
  if (mode === 'row') return row;
  const number = ids.indexOf(id) + 1;
  return `<a class="citation" ${target} data-preview aria-label="Источник ${number}. ${title}">${number}</a><span class="source-popover" popover="manual" role="dialog" aria-label="Источник ${number}">${row}</span>`;
}

function stepSources(message, index, step) {
  const refs = message.citations?.[step];
  if (!refs?.length) return '';
  const ids = [...new Set([refs].flat())];
  const visible = ids.length > inlineLimit ? 1 : ids.length;
  const markers = ids.slice(0, visible).map(id => sourceLink(id, message.ids, { mode: 'inline', step })).join('');
  const extra = ids.length - visible;
  const key = `step-sources-${index}-${step}`;
  const more = extra > 0 ? `<button class="citation-more" type="button" data-preview aria-controls="${key}" aria-label="Источники шага ${step + 1}: ${extra}">+${extra}</button><span id="${key}" class="source-popover" popover="manual" role="dialog" aria-label="Дополнительные источники шага ${step + 1}">${ids.slice(visible).map(id => sourceLink(id, message.ids)).join('')}</span>` : '';
  return `<span class="citation-group">${markers}${more}</span>`;
}

function sourceFooter(message, index) {
  const ids = message.ids;
  const label = ids.length === 1 ? '1 источник' : ids.length + (ids.length < 5 ? ' источника' : ' источников');
  return `<button type="button" class="source-toggle" popovertarget="sources-${index}">${icon('source-stack')}${label}</button>
    <div id="sources-${index}" class="source-popover step-list all-sources" popover="auto">${ids.map(id => sourceLink(id, ids)).join('')}</div>`;
}

function turn(message, animate, index) {
  if (message.role === 'user') return `<div class="turn user">${escape(message.text)}</div>`;
  const wordCount = [message.title, message.text, ...(message.steps || [])]
    .filter(Boolean).join(' ').match(/\S+/g)?.length || 0;
  const wordInterval = Math.min(62, Math.floor(2000 / Math.max(1, wordCount)));
  let wordIndex = 0;
  const revealText = text => animate
    ? escape(text).replace(/\S+/g, word => `<span class="reply-word" style="--reply-delay:${wordIndex++ * wordInterval}ms">${word}</span>`)
    : escape(text);
  const renderStep = (step, i) => {
    const first = animate ? step.match(/^\S+/)?.[0] || '' : '';
    const marker = first ? ` class="reply-word" style="--reply-delay:${wordIndex++ * wordInterval}ms"` : '';
    const body = escape(first) + revealText(step.slice(first.length));
    const markers = stepSources(message, index, i);
    const delay = animate ? ` class="reply-word" style="--reply-delay:${(wordIndex - 1) * wordInterval}ms"` : '';
    const citation = markers ? `<span${delay}>&nbsp;${markers}</span>` : '';
    return `<li${marker}>${body}${citation}</li>`;
  };
  const wordDuration = 145;
  const cardDuration = 200;
  const cardInterval = 90;
  const blockDuration = 150;
  const textEnd = wordCount ? (wordCount - 1) * wordInterval + wordDuration : 0;
  const firstCardDelay = textEnd + (wordCount ? 40 : 0);
  const allIds = message.ids || [];
  const visibleIds = message.clarification && !message.expanded ? allIds.slice(0, 3) : allIds;
  let blockDelay = message.citations ? firstCardDelay : visibleIds.length ? firstCardDelay + (visibleIds.length - 1) * cardInterval + cardDuration : textEnd;
  const revealBlock = (className) => {
    if (!animate) return `class="${className}"`;
    const attributes = `class="${className} reveal-reply-block" style="--block-delay:${blockDelay}ms"`;
    blockDelay += blockDuration;
    return attributes;
  };
  const motionTiming = animate ? ` style="--word-duration:${wordDuration}ms;--card-duration:${cardDuration}ms;--card-interval:${cardInterval}ms;--block-duration:${blockDuration}ms"` : '';
  return `<div class="turn assistant" id="reply-${index}"${motionTiming}>
    ${message.title ? `<h3>${revealText(message.title)}</h3>` : ''}
    ${message.text ? `<p${message.loading ? ' class="wait" role="status"' : ''}>${message.loading && message.glyph ? icon(message.glyph, 'loading-icon') : ''}${message.loading ? `<span class="loading-label" style="--search-shimmer-duration:${SEARCH_SHIMMER_MS}ms">${escape(message.text)}</span>` : revealText(message.text).replaceAll('\n\n', '</p><p>')}</p>` : ''}
    ${message.steps ? `<ol>${message.steps.map(renderStep).join('')}</ol>` : ''}
    ${!message.citations && message.ids ? `<div class="results${animate ? ' reveal-results' : ''}"${animate ? ` style="--first-card-delay:${firstCardDelay}ms"` : ''}>${message.compact ? '<h3>Источники</h3>' : ''}${visibleIds.map((id, cardIndex) => resultCard(id, message.compact, message.sourceLabel, message.materialExample, animate ? cardIndex : null, (message.clarification || message.showSearchNotes ? materialNotes : message.notes)?.[id])).join('')}</div>` : ''}
    ${message.clarification ? `<div ${revealBlock('result-followup')}>
      ${message.expanded ? '' : `<button type="button" class="show-results" data-action="show-results:${index}" aria-expanded="false">Показать все <span class="asset-mask" style="--glyph:url(assets/result-disclosure.svg)" aria-hidden="true"></span></button>`}
      <div class="clarification"><p>Что ближе к вашей задаче?</p>
        ${message.clarified ? '' : `<div class="prompt-chips">${message.clarification.map(([key, label]) => button(label, 'refine:' + index + ':' + key, { small: true })).join('')}</div>`}
      </div>
    </div>` : ''}
    ${message.actions ? `<div ${revealBlock('turn-actions')}>${message.actions.map(([label, action]) => button(label, action, { small: true })).join('')}</div>` : ''}
    ${message.loading ? '' : messageActions(message, index, revealBlock('message-actions'))}
  </div>`;
}

function start(chat) {
  const expanded = chat.welcomeGroup ?? (chat.mode === 'search' ? 'search' : 'adaptation');
  const groups = [
    chat.hasAdaptation !== false && ['compass', 'Разобраться с адаптацией', expanded === 'adaptation', [['Что мне сделать сегодня','adapt:today'], ['Покажи сводку','adapt:summary'], ['Объясни мою задачу','adapt:task']]],
    ['ds-search', 'Найти материалы', expanded === 'search', [['Найди материал по описанию','draft:description'], ['Найди инструкцию','draft:instruction'], ['Найди обучение','draft:learning'], ['Собери материалы по теме','draft:collection']]],
    ['menu-learning', 'Помощь с обучением и развитием', expanded === 'tutor', [['Объясни проще','quick:explain'], ['Покажи рабочий пример','quick:example'], ['Дай упражнение','quick:practice'], ['Посоветуй обучение','draft:learning'], ['Помоги составить план действий','draft:plan']]]
  ].filter(Boolean);
  return `<section class="start welcome">
    <div class="hero-icon"><img src="assets/ai-trigger.svg" alt=""></div>
    <h2>Чем помочь?</h2><p class="muted">Напишите свой вопрос или выберите действие ниже</p>
    <div class="welcome-groups">${groups.map(([glyph,title,open,items]) => `<details class="prompt-group" name="skillaz-welcome-groups"${open ? ' open' : ''}><summary>${icon(glyph)}<span>${title}</span><span class="chev" aria-hidden="true"></span></summary><div class="prompt-chips">${items.map(([label,action]) => button(label,action,{small:true})).join('')}</div></details>`).join('')}</div>
  </section>`;
}

export function panel(chat, options) {
  const { draft, pending, choosing, entering, reveal } = options;
  const context = materials[chat.context];
  const path = chat.context === 'course' ? context.title : context && ['lesson', 'video', 'scorm'].includes(chat.context) ? `${materials.course.title} → ${context.title}` : context?.title;
  return `<aside class="assistant-panel${entering ? ' is-entering' : ''}" id="assistant-panel" aria-labelledby="assistant-title">
    <header class="assistant-header">

      <div class="grow"><h2 id="assistant-title">Skillaz AI</h2></div>
      ${button('Новый диалог', 'entry:new', { glyph: 'chat-new', small: true, iconOnly: true, variant: 'tertiary', tooltip: true })}
      ${button('Закрыть панель', 'close', { glyph: 'chat-close', small: true, iconOnly: true, variant: 'tertiary' })}
    </header>
    ${context ? `<div class="context"><span class="grow"><span class="meta">Контекст</span><strong>${path}</strong></span>
      ${button('Сменить', 'pick-context', { variant: 'tertiary', small: true })}
      ${button('Убрать контекст', 'remove-context', { glyph: 'ds-close-mini', variant: 'tertiary', small: true, iconOnly: true })}
    </div>` : ''}
    ${choosing ? `<div class="context-picker"><label for="context-picker">Материал для разговора</label><select id="context-picker"><option value="">Выберите материал</option>${['course', 'lesson', 'article', 'video', 'scorm'].map(id => `<option value="${id}" ${id === chat.context ? 'selected' : ''}>${materials[id].type} · ${materials[id].title}</option>`).join('')}</select><div class="turn-actions">${button('Применить', 'apply-context', { small: true, variant: 'primary' })}${button('Отмена', 'pick-context', { small: true })}</div></div>` : ''}
    <div class="chat-scroll" id="chat-scroll" tabindex="0" aria-label="Диалог" role="region">
      ${chat.messages.length ? `<div class="conversation">${chat.messages.map((message, index) => turn(message, reveal?.has(message), index)).join('')}</div>` : start(chat)}
    </div>
    <footer class="composer"><form id="chat-form">
      <label class="sr-only" for="composer-input">${chat.pending === 'exercise' ? 'Ваш ответ' : 'Сообщение'}</label>
      <div class="input-shell"><textarea id="composer-input" rows="1" placeholder="${chat.pending === 'exercise' ? 'Напишите ваш ответ' : 'Написать сообщение'}">${escape(draft)}</textarea><button type="submit" class="button square send" aria-label="Отправить" title="Отправить" ${pending || !draft.trim() ? 'disabled' : ''}>${icon('composer-send')}</button></div>
      ${chat.pending === 'exercise' && !pending ? `<div class="composer-actions">${button('Дайте подсказку', 'hint', { small: true, variant: 'tertiary' })}${button('Завершить тренировку', 'finish', { small: true, variant: 'tertiary' })}</div>` : ''}
    </form></footer>
  </aside>`;
}
