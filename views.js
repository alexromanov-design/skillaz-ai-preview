import { desktopMenu } from './sidebar.js?v=dialog-3';
import { teamPage } from './team.js?v=menu-1';
import { contextIcons } from './context.js?v=dialog-3';
import { documents, excerpt, sourceUrl, materialUrl, isKnowledgeFile } from './source-viewer.js?v=dialog-3';
import { materials } from './model.js?v=dialog-3';

import { icon, button, escape } from './ui.js?v=entries-2';
import { collection, knowledge, player, isPlayer, blocked, isKnowledge, feedback, returns, duration } from './pages.js?v=dialog-3';
export { icon, button, escape };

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

function home() {
  const tabs = [['Что мне сделать сегодня','3'],['Какие курсы мне назначены','11'],['Что у меня по ИПР','1'],['Что мне нужно пройти по оценке','3'],['Какие еще задания у меня есть','7']];
  const tasks = [
    ['menu-learning','Курс','Пройти тест на знание регламента информационной безопасности', 'В процессе','до 13 сен (-1 дн.)'],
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
        <div><div class="task-heading"><h2 id="task-title">Собрали важное для вас</h2><img class="widget-star" src="assets/ai-widget.svg" alt=""></div>
          <p class="muted task-description">Сначала показываем то, что требует вашего действия раньше</p>
        </div>
      </div>
      <div class="task-filters">${tabs.map(([title,count],index) => `<span class="${index === 0 ? 'selected' : ''}">${title} <b>${count}</b></span>`).join('')}<button class="more-tabs" data-action="more-tabs" aria-expanded="false">Еще</button></div>
      <div class="task-cards">${tasks.map(([glyph,type,title,status,due],index) => `<article class="task-card"><div class="card-meta">${icon(glyph)}${type}${index === 1 ? '<span class="required">Обязательный</span>' : ''}</div><h3>${index === 0 ? `<button type="button" class="task-link" data-action="page:track">${title}</button>` : title}</h3><span class="task-status ${index === 2 ? 'not-started' : ''}">${status}</span><p class="deadline ${index === 2 ? 'today' : ''}">${due}</p></article>`).join('')}</div>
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

function course(page, fromList) {
  const isProgram = ['program','service'].includes(page);
  const team = page === 'feedbackCourse';
  const material = materials[page];
  const rows = team ? feedback : page === 'service' ? ['negotiation','course'] : isProgram ? ['course'] : returns;
  const outline = ids => ids.map((id,i) => {
    const item = materials[id];
    const glyph = contextIcons[id] || ({'Задание':'assignment','Видео':'video','Тест':'test','Опрос':'survey'})[item.type] || 'article';
    const completed = id === 'intro';
    const locked = !isProgram && i > 0 && id !== 'feedback';
    const time = ids === returns ? ' · '+duration[i]+' мин' : '';
    return `<button class="learning-row" data-action="page:${id}"><span class="tile">${icon('context-'+glyph)}</span>
      <span class="grow">${item.title}<small class="meta">${item.type.replace(' курса','')}${time}</small></span>
      ${completed ? icon('player-check') : locked ? icon('player-lock') : ''}</button>`;
  }).join('');
  return `<div class="page-content detail">
    <div>${button('Назад', 'page:' + (fromList || (isProgram ? 'catalog' : 'track')), { variant: 'tertiary', glyph: 'ds-arrow-left' })}</div>
    <div class="course-detail-grid">
      <section class="course-main">
        <h1>${material.title}</h1>
        <p class="card-meta">${icon('context-' + contextIcons[page])}${isProgram ? 'Программа' : 'Онлайн-курс'} <span class="rating">★</span> 4.9 · 3 ч</p>
        <p class="intro">${page === 'course' ? 'Покупатель хочет вернуть товар, но не сохранил чек. Как найти покупку и убедиться, что это нужная операция? В этом курсе вы научитесь оформлять возврат на кассе, разберёте спорные ситуации и узнаете, когда стоит обратиться к старшему кассиру.' : material.description}</p>
        <div class="detail-progress"><span class="meta">Пройдено ${team?1:0} из ${rows.length}</span><progress value="${team?1:0}" max="${rows.length}" aria-label="Прогресс"></progress></div>
        <div class="course-tags">${team ? '<span>Коммуникация</span>' : '<span>Возвраты</span><span>Работа на кассе</span><span>Розница</span><span>Сервис</span><span>Общение с покупателем</span>'}</div>
        <div class="course-tabs">
          <input type="radio" name="course-tab" id="course-content" checked><label for="course-content">Содержание</label>
          <input type="radio" name="course-tab" id="course-files"><label for="course-files">Материалы</label>
          <div class="outline course-content-pane">${outline(rows)}</div>
          <div class="outline course-files-pane">${outline(team ? ['recap'] : ['coursefile','returnsMemo','scorm'])}</div>
        </div>
      </section>
      <aside class="course-summary">
        <img class="course-detail-cover" src="assets/${team ? 'track-1.webp' : isProgram ? 'track-0.webp' : 'result-course-cover.png'}" alt="">
        <div class="course-cta">${button(team ? 'Продолжить обучение' : 'Начать обучение', 'page:'+(team ? 'feedback' : rows[0]), { variant: 'primary' })}
        ${button('В избранное','favorite',{glyph:'favorite', iconOnly:true, pressed:false})}
        ${button('Скопировать ссылку','share',{glyph:'share-course', iconOnly:true})}</div>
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

function reader(page, fromList) {
  const material = materials[page];
  const lessons = material.lessons || ['Подготовка к встрече','Вопросы клиенту','Фиксация договорённостей'];
  if (page === 'negotiation' || page === 'negotiationProgram' || material.lessons) {
    return `<div class="page-content detail">
      <div>${button('Назад','page:' + (fromList || 'catalog'),{ variant:'tertiary', glyph:'ds-arrow-left' })}</div>
      <div class="course-detail-grid"><section class="course-main">
      <h1>${material.title}</h1><p class="card-meta">${material.type}</p><p class="intro">${material.description}</p>
      <h2>Содержание</h2>${page === 'negotiationProgram' ? button(materials.negotiation.title, 'page:negotiation') : '<ol>' + lessons.map(title => '<li>' + escape(title) + '</li>').join('') + '</ol>'}
    </section><aside class="course-summary"><img class="course-detail-cover" src="assets/${material.cover || materialCovers[page]}" alt=""></aside></div></div>`;
  }
  const coursePage = page === 'training';
  return `<div class="page-content detail">
    <div>${button(coursePage ? 'Назад к курсу' : 'Назад к базе знаний', coursePage ? 'page:course' : 'page:library', { variant: 'tertiary', glyph: 'ds-arrow-left' })}</div>
    <div class="section-header">
      ${materialPath(material.path)}
    </div>
    <div class="reading">
      <h1>${material.title}</h1>
      <p class="meta reading-meta">${material.type}</p>
      <p>${escape(material.description)}</p>
    </div>
  </div>`;
}

export function shell(page, options) {
  const { source, hasChat } = options;
  const panel = blocked(page) ? null : options.panel;
  const showReturn = source && hasChat && !panel;
  let body;
  if (page === 'adaptation') body = adaptationPage();
  else if (page === 'team') body = teamPage();
  else if (['catalog', 'track'].includes(page)) body = collection(page, options);
  else if (isKnowledge(page)) body = knowledge(page, options);
  else if (['course', 'program', 'feedbackCourse', 'service'].includes(page)) body = course(page, options.fromList);
  else if (isPlayer(page)) body = player(page, options);
  else if (materials[page]) body = reader(page, options.fromList);
  else body = home();
  return `<div class="layout ${panel ? 'panel-open' : ''}">
    ${desktopMenu(page, options.slim)}
    <div class="work">
      <header class="topbar">
        <button class="brand mobile-brand" data-action="page:home" aria-label="Skillaz — главная"><img src="assets/mobile-mark.svg" alt=""><img src="assets/mobile-logo.svg" alt=""></button>
        <span class="portal">Портал <span class="chev"></span></span>
        <div class="header-actions">
          ${blocked(page) ? '' : showReturn ? button('К разговору в Skillaz AI', 'return', { glyph: 'ds-chat', variant: 'tertiary' }) : `<button class="button tertiary small ai-trigger" aria-label="Skillaz AI" data-action="entry:general" aria-expanded="${Boolean(panel)}" aria-controls="assistant-panel"><img src="assets/ai-trigger.svg" alt=""><span>Skillaz AI</span></button>`}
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

const materialCovers = { feedbackCourse: 'track-1.webp', negotiation: 'negotiation.webp', negotiationProgram: 'negotiation-program.webp', course: 'result-course-cover.png', program: 'result-program-cover.png' };
const materialGlyphs = {
  returnsMemo: 'result-file', coursefile: 'result-file', kbfile: 'result-file', pdf: 'result-file',
  longArticle: 'result-text-lines', feedback: 'result-text-lines', inventory: 'result-text-lines', rules: 'result-text-lines', article: 'result-text-lines', lesson: 'result-text-lines', followup: 'result-text-lines',
  video: 'result-video', scorm: 'result-scorm', webinar: 'result-webinar', audio: 'result-audio'
};
const materialNotes = {
  video: 'Демонстрация оформления возврата на кассе',
  kbfile: { fragment: 'что проверить перед оформлением возврата' },
  lesson: { fragment: '«' + excerpt('lesson') + '»' },
  webinar: materials.webinar.description, audio: materials.audio.description
};

function materialLink(id, href = materialUrl(id)) {
  const behavior = isKnowledgeFile(id)
    ? `data-material-preview="${id}"`
    : 'target="_blank" rel="noopener"';
  return `href="${escape(href)}" ${behavior}`;
}

function resultCard(id, compact, sourceLabel, materialExample, revealIndex = null, note) {
  const item = materials[id];
  const cover = item.cover || materialCovers[id];
  const action = sourceLabel || item.open || 'Открыть материал';
  const type = {
    course: 'Онлайн-курс', program: 'Программа курсов', kbfile: 'Файл базы знаний', pdf: 'Файл базы знаний',
    returnsMemo: 'Файл', coursefile: 'Файл'
  }[id] || item.type;
  const isCourseElement = ['returnsMemo', 'coursefile', 'lesson', 'video', 'audio', 'scorm', 'webinar'].includes(id);
  const label = isCourseElement ? type + (id === 'lesson' ? '' : ' курса') + ' «' + materials.course.title + '»' : type;
  const path = id === 'pdf' && !compact ? item.path.slice(1, -1) : ['rules', 'article', 'kbfile', 'inventory'].includes(id) || item.sections || compact ? item.path : undefined;
  // Подпись и переход используют один и тот же фрагмент документа.
  const fragment = note?.fragment ?? (note || materialExample ? '' : compact
    ? id === 'lesson' ? 'Фрагмент «Журнал продаж»' : ''
    : item.fragment);
  const page = fragment && documents[id]?.page;
  const caption = fragment
    ? (page ? 'На стр. ' + page + ' — ' : '') + fragment
    : note ?? (materialExample || compact ? '' : item.description);
  const href = materialUrl(id) + (fragment ? '#result-fragment' : '');
  const glyph = item.sections ? 'result-text-lines' : materialGlyphs[id];
  return `<article class="result"${revealIndex === null ? '' : ` style="--card-order:${revealIndex}"`}>
    <a class="material-card ${id === 'article' ? 'material-card-article' : ''}" ${materialLink(id, href)}>
      <span class="material-visual ${cover ? 'has-cover' : ''}">
        ${cover ? `<img src="assets/${cover}" alt="">`
          : glyph ? `<span class="asset-mask result-glyph" style="--glyph:url(assets/${glyph}.svg)" aria-hidden="true"></span>` : icon(item.icon)}
      </span>
      <div class="material-copy">
        <h3>${escape(item.title)}${id === 'pdf' ? '.pdf' : ''}</h3>
        ${caption ? `<p class="material-note">${escape(caption)}</p>` : ''}
        <p class="material-type">${['course', 'negotiation'].includes(id) || item.type === 'Онлайн-курс' ? '<img class="material-course-icon" src="assets/material-course.svg" alt="">' : ['program', 'negotiationProgram'].includes(id) ? '<span class="asset-mask" style="--glyph:url(assets/result-program-type.svg)" aria-hidden="true"></span>' : ''}${escape(label)}</p>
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

function sourceLink(id, ids, { mode = 'row', step } = {}) {
  const { page } = documents[id];
  const target = materialLink(id, sourceUrl(id, step));
  const title = escape(materials[id].title);
  const row = `<a class="source-row" ${target}><span class="source-meta">${icon(materialGlyphs[id])}${page ? 'PDF · стр. ' + page : 'Статья'}</span><strong>${title}</strong><span class="source-quote">${escape(excerpt(id, step))}</span></a>`;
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
  const more = extra > 0 ? `<button class="citation-more" type="button" data-preview aria-controls="${key}" aria-label="Источники шага ${step + 1}: ${extra}">+${extra}</button><span id="${key}" class="source-popover" popover="manual" role="dialog" aria-label="Дополнительные источники шага ${step + 1}">${ids.slice(visible).map(id => sourceLink(id, message.ids, { step })).join('')}</span>` : '';
  return `<span class="citation-group">${markers}${more}</span>`;
}

function sourceFooter(message, index) {
  const ids = message.ids;
  const label = ids.length === 1 ? '1 источник' : ids.length + (ids.length < 5 ? ' источника' : ' источников');
  return `<button type="button" class="source-toggle" popovertarget="sources-${index}">${icon('source-stack')}${label}</button>
    <div id="sources-${index}" class="source-popover step-list all-sources" popover="auto">${ids.map(id => sourceLink(id, ids, { step: message.fragment })).join('')}</div>`;
}

function contextLabel(id, unavailable = false) {
  const title = unavailable ? 'Материал недоступен' : materials[id].title;
  return icon('context-' + (contextIcons[id] || 'article')) + `<span class="context-title">${escape(title)}</span>`;
}

function contextChip(id) {
  if (!id) return '';
  return `<div class="context-chip"><a class="open-context" aria-label="Открыть материал «${escape(materials[id].title)}»" ${materialLink(id)}>${contextLabel(id)}</a><button type="button" class="remove-context" aria-label="Убрать контекст" data-action="remove-context">${icon('context-close')}</button></div>`;
}

function reference({ context, showContext, unavailable }) {
  if (!showContext || !context) return '';
  const label = contextLabel(context, unavailable);
  return unavailable ? `<span class="context-reference">${label}</span>`
    : `<a class="context-reference" ${materialLink(context)}>${label}</a>`;
}

function userMessage(message, index) {
  const expanded = Boolean(message.expanded);
  return `<div class="turn user">${reference(message)}<div class="user-text${expanded ? '' : ' collapsed'}" id="user-${index}">${escape(message.text)}</div><button hidden class="user-toggle" type="button" data-action="toggle-user:${index}" aria-controls="user-${index}" aria-expanded="${expanded}">${expanded ? 'Свернуть' : 'Развернуть'}${icon('result-disclosure')}</button></div>`;
}

function turn(message, animate, index) {
  if (message.role === 'user') return userMessage(message, index);
  const wordCount = [message.title, message.text, ...(message.steps || message.bullets || [])]
    .filter(Boolean).join(' ').match(/\S+/g)?.length || 0;
  const wordInterval = Math.min(62, Math.floor(2000 / Math.max(1, wordCount)));
  let wordIndex = 0;
  const revealText = text => animate
    ? escape(text).replace(/\S+/g, word => `<span class="reply-word" style="--reply-delay:${wordIndex++ * wordInterval}ms">${word}</span>`)
    : escape(text);
  const richText = value => {
    if (!message.kind) return revealText(value);
    const emphasis = /(Наблюдение|Оценка|Если получилось хорошо|Если что-то пошло не так|Если хотите помочь коллеге вырасти|[0-9][0-9  ]*₽)/g;
    return value.split(emphasis).map((part, i) => i % 2 ? `<strong>${revealText(part)}</strong>` : revealText(part)).join('');
  };
  const renderParagraph = (paragraph, index) => {
    const text = richText(paragraph);
    if (message.paragraphStyles?.[index] === 'strong') return `<strong>${text}</strong>`;
    if (message.paragraphStyles?.[index] === 'em') return `<em>${text}</em>`;
    return text;
  };
  const renderBullet = line => {
    const prefix = line.match(/^(Поддерживающая|Развивающая|Корректирующая|[^.]+[.](?= [А-Я]))/)?.[0];
    if (!prefix) return '<li>' + revealText(line) + '</li>';
    return `<li><strong>${revealText(prefix)}</strong>${revealText(line.slice(prefix.length))}</li>`;
  };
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
    ${message.text ? `<p${message.loading ? ' class="wait" role="status"' : ''}>${message.loading && message.glyph ? icon(message.glyph, 'loading-icon') : ''}${message.loading ? `<span class="loading-label">${escape(message.text)}</span>` : message.text.split('\n\n').map(renderParagraph).join('</p><p>')}</p>` : ''}
    ${message.bullets ? `<ul>${message.bullets.map(renderBullet).join('')}</ul>` : ''}
    ${message.comparison ? message.comparison.map(([label, line], i) => `
      <div ${revealBlock('tutor-card')}>
        <strong><img alt="" src="assets/tutor-${i ? 'check' : 'cross'}.svg">${escape(label)}</strong>
        <p>${escape(line)}</p>
      </div>`).join('') : ''}
    ${message.titleAfter ? `<strong ${revealBlock('conclusion')}>${escape(message.titleAfter)}</strong>` : ''}
    ${message.steps ? `<ol>${message.steps.map(renderStep).join('')}</ol>` : ''}
    ${!message.citations && message.ids ? `<div class="results${animate ? ' reveal-results' : ''}"${animate ? ` style="--first-card-delay:${firstCardDelay}ms"` : ''}>${message.compact ? '<h3>Источники</h3>' : ''}${visibleIds.map((id, cardIndex) => resultCard(id, message.compact, message.sourceLabel, message.materialExample, animate ? cardIndex : null, (message.clarification || message.showSearchNotes ? materialNotes : message.notes)?.[id])).join('')}</div>` : ''}
    ${message.after ? `<p ${revealBlock('recommendation-note')}>${message.emphasis
      ? message.after.split(message.emphasis).map(escape).join('<strong>' + escape(message.emphasis) + '</strong>')
      : escape(message.after).replace(/^Важно[.]/, '<strong>Важно.</strong>')}</p>` : ''}
    ${message.options && !message.answered ? `<div ${revealBlock('clarification')}><div class="prompt-chips">${message.options.map((label, choice) => button(label, 'select-training:' + index + ':' + choice, { small: true })).join('')}</div></div>` : ''}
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
  const expanded = chat.welcomeGroup ?? (chat.mode === 'search' ? 'search' : '');
  const groups = [
    chat.hasAdaptation === true && ['compass', 'Разобраться с адаптацией', expanded === 'adaptation', [
      ['Что мне сделать сегодня','today'], ['Покажи сводку','summary'], ['Объясни мою задачу','task']
    ]],
    ['ds-search', 'Найти материалы', expanded === 'search', [
      ['Найди материал по описанию','description'], ['Найди инструкцию','instruction'],
      ['Найди обучение','learning'], ['Собери материалы по теме','collection']
    ]],
    ['menu-learning', 'Помочь с обучением и развитием', expanded === 'tutor', [
      ['Объясни проще','explain'], ['Покажи рабочий пример','example'], ['Дай упражнение','practice'],
      ['Посоветуй обучение','recommend'], ['Помоги составить план действий','plan']
    ]]
  ].filter(Boolean);
  if (chat.pageMaterial) groups.unshift(groups.pop());
  return `<section class="start welcome">
    <div class="hero-icon"><img src="assets/ai-trigger.svg" alt=""></div>
    <h2>Чем помочь?</h2><p class="muted">Напишите свой вопрос или выберите действие ниже</p>
    <div class="welcome-groups">${groups.map(([glyph,title,open,items]) => `<details class="prompt-group" name="skillaz-welcome-groups"${open ? ' open' : ''}><summary>${icon(glyph)}<span>${title}</span><span class="chev" aria-hidden="true"></span></summary><div class="prompt-chips">${items.map(([label,id]) => button(label,'draft:'+id,{small:true})).join('')}</div></details>`).join('')}</div>
  </section>`;
}

export function panel(chat, options) {
  const { draft, pending, entering, reveal } = options;
  return `<aside class="assistant-panel${entering ? ' is-entering' : ''}" id="assistant-panel" tabindex="-1" aria-labelledby="assistant-title">
    <header class="assistant-header">

      <div class="grow"><h2 id="assistant-title">Skillaz AI</h2></div>
      ${options.inFile
        ? button('Свернуть чат', 'fold-file', { glyph: 'menu-collapse', small: true, iconOnly: true, variant: 'tertiary' })
        : button('Новый диалог', 'entry:new', { glyph: 'chat-new', small: true, iconOnly: true, variant: 'tertiary', tooltip: true }) +
          button('Закрыть панель', 'close', { glyph: 'chat-close', small: true, iconOnly: true, variant: 'tertiary' })}
    </header>
    <div class="chat-scroll" id="chat-scroll" tabindex="0" aria-label="Диалог" role="region">
      ${chat.messages.length ? `<div class="conversation">${chat.messages.map((message, index) => turn(message, reveal?.has(message), index)).join('')}</div>` : start(chat)}
    </div>
    <footer class="composer"><form id="chat-form" ${pending ? 'aria-busy="true"' : ''}>
      <label class="sr-only" for="composer-input">${chat.pending === 'exercise' ? 'Ваш ответ' : 'Сообщение'}</label>
      <div class="input-shell">${options.quickFileAction ? '' : contextChip(chat.context)}<div class="input-row"><div class="input-text"><textarea id="composer-input" rows="1" placeholder="${chat.pending === 'exercise' ? 'Напишите ваш ответ' : 'Написать сообщение'}">${escape(draft)}</textarea><div aria-hidden="true" class="input-scrollbar" hidden><div></div></div></div><button type="submit" class="button square send" aria-label="Отправить" title="Отправить" ${pending || !draft.trim() ? 'disabled' : ''}>${icon('composer-send')}</button></div></div>
    </form></footer>
  </aside>`;
}
