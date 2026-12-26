import { icon, button, escape } from './ui.js?v=entries-2';
import { materials } from './model.js?v=dialog-3';
import { documents, sourceBody, excerpt, knowledgeFiles, isKnowledgeFile } from './source-viewer.js?v=dialog-3';

export const requests = {
  summary: ['Перескажи кратко', 'Перескажи кратко эту статью'],
  explain: ['Объясни проще', 'Объясни эту статью проще'],
  example: ['Приведи пример', 'Приведи пример из практики по этой статье'],
  practice: ['Потренируй меня', 'Потренируй меня по этой статье']
};

function actions() {
  return `<div class="article-actions">${Object.entries(requests).map(([id, [label]]) =>
    button(label, 'ask:' + id, { glyph: 'article-ai' })).join('')}</div>`;
}

function search(query, placeholder) {
  return `<form class="local-search" id="local-search">${icon('toolbar-0')}
    <input name="query" aria-label="Поиск по разделу" placeholder="${placeholder}" value="${escape(query)}">
    ${query ? button('Очистить поиск', 'clear-query', { glyph:'ds-close-mini', iconOnly:true, small:true, variant:'tertiary' }) : ''}</form>`;
}

function empty({ query, unassigned, reset = 'filter' }, library = false) {
  const title = unassigned ? 'У вас пока нет назначенного обучения' : query ? 'Ничего не нашлось' : 'Нет обучения, подходящего под выбранные фильтры';
  const hint = library ? 'Попробуйте ввести другой запрос или спросите Skillaz AI' : unassigned ? 'Выберите обучение в каталоге или попросите Skillaz AI помочь с выбором'
    : query ? 'Попробуйте ввести другой запрос или спросите Skillaz AI. Он найдёт нужное обучение или материал'
    : 'Измените фильтры или попросите Skillaz AI найти обучение';
  return `<section class="empty results-empty">
    <img alt="" src="assets/empty-${unassigned ? 'box' : query ? 'query' : 'filters'}.svg">
    <h2>${title}</h2><p class="muted">${hint}</p>
    <div class="empty-buttons">${unassigned ? button('Добавить', 'page:catalog', { variant:'primary' })
      : query ? '' : button('Сбросить', reset, {variant:'primary'})}
    ${button(unassigned ? 'Подобрать обучение' : 'Спросить Skillaz AI', unassigned ? 'entry:recommend' : 'entry:query',
      { glyph:'sg-astrostar-outlined', variant:library ? 'primary' : 'tinted' })}</div></section>`;
}

const tabs = ['Все','Программы курсов','Важно','Рекомендованные','Добавленные мной','Завершенные'];
const stats = ['Обязательное обучение','В процессе','Скоро дедлайн','Просрочено'];
const courses = ['course','program','feedbackCourse','negotiation','negotiationProgram','service'];
const covers = ['result-course-cover.png','track-0.webp','track-1.webp','negotiation.webp','negotiation-program.webp','track-2.jpg'];
const ratings = { course:4.9, feedbackCourse:4.7, negotiation:4.8, service:4.9, program:4.9, negotiationProgram:4.8 };
function cards(ids) {
  return ids.map(id => {
    const item = materials[id];
    return `<button class="learning-card" data-action="page:${id}">
      <div class="learning-cover"><img src="assets/${covers[courses.indexOf(id)]}" alt=""></div>
      <div class="learning-description"><h3>${item.title}</h3>
      <p class="card-meta">${icon(item.icon)}${format(id)} <span class="rating">★</span> ${ratings[id]}</p></div></button>`;
  }).join('');
}
const categories = {
  course:'Розница', program:'Розница', service:'Розница', feedbackCourse:'Управление',
  negotiation:'Продажи', negotiationProgram:'Продажи'
};
const isProgram = id => materials[id].type.startsWith('Программа');
const format = id => isProgram(id) ? 'Программа курсов' : 'Онлайн-курс';
const filters = {
  kind: ['Форматы', format],
  category: ['Категории', id => categories[id]]
};

export function searchDraft(query, { kind = [], category = [] } = {}) {
  if (query.trim()) return 'Найди материалы по теме «' + query.trim() + '»';
  const selected = [...kind, ...category];
  return selected.length ? 'Найди обучение по фильтрам «' + selected.join('», «') + '»' : 'Найди обязательное обучение';
}

function catalogFilter(key, selected = []) {
  const [title, value] = filters[key];
  const options = [...new Set(courses.map(value))];
  return `<details name="catalog-filter"><summary>${title}<span class="chev"></span></summary>
    <form data-filter="${key}">
      ${options.map(option => `<label><input type="checkbox" name="values" value="${option}"
        ${selected.includes(option) ? 'checked' : ''}>${option}</label>`).join('')}
      <button class="button primary small">Применить</button>
    </form></details>`;
}

function catalogSection(ids, title, key, order = 'recent') {
  if (!ids.length) return '';
  const choices = { recent:'Сначала новые', old:'Сначала старые' };
  if (key === 'courses') choices.rating = 'По рейтингу';
  if (order === 'old') ids.reverse();
  if (order === 'rating') ids.sort((a,b) => ratings[b] - ratings[a]);
  return `<section><header><h2>${title}</h2>
    <select aria-label="Сортировка · ${title}" data-sort="${key}">
      ${Object.entries(choices).map(([id,label]) => `<option value="${id}" ${order===id?'selected':''}>${label}</option>`).join('')}
    </select></header><div class="learning-cards">${cards(ids)}</div></section>`;
}

function catalogPage({ query, catalog = {} }) {
  const keys = Object.keys(filters);
  const tags = keys.flatMap(key => (catalog[key] || []).map((value,index) =>
    button(value,'remove-filter:'+key+':'+index,{ small:true, suffix:'ds-close-mini' })));
  const visible = courses.filter(id => materials[id].title.toLowerCase().includes(query.toLowerCase())
    && keys.every(key => !catalog[key]?.length || catalog[key].includes(filters[key][1](id))));
  return `<div class="page-content collection catalog">
    <h1>Каталог обучения</h1>
    <div class="course-tools">${keys.map(key => catalogFilter(key,catalog[key])).join('')}
      ${search(query,'Поиск по каталогу')}</div>
    ${tags.length ? '<div class="filter-tags">'+tags.join('')+button('Сбросить все','reset-filters',{variant:'tertiary',small:true})+'</div>' : ''}
    ${catalogSection(visible.filter(isProgram),'Программы','programs',catalog.programs)}
    ${catalogSection(visible.filter(id => !isProgram(id)),'Курсы','courses',catalog.courses)}
    ${visible.length ? '' : empty({query, reset:'reset-filters'})}
  </div>`;
}

export function collection(page, options) {
  if (page === 'catalog') return catalogPage(options);
  const { query, filtered, list, sort, tab = 0 } = options;
  const unassigned = options.unassigned;
  const visible = [courses, ['program','negotiationProgram'], ['course'], ['feedbackCourse'], ['negotiation'], ['service']][tab];
  const ids = filtered ? [] : visible.filter(id => materials[id].title.toLowerCase().includes(query.toLowerCase()));
  if (sort) ids.reverse();
  const counts = [28,5,7,3,9,4];
  const layoutButton = (label, active, glyph) => button(label,'layout', { small:true, iconOnly:true, pressed:active, glyph, variant:'tertiary' });
  return `<div class="page-content collection"><h1>Моё обучение</h1>
    <div class="track-tabs">${tabs.map((label,i)=> button(label+'  '+(unassigned ? 0 : counts[i]),'tab:'+i,
        { variant:'tertiary',pressed:i===tab,small:true })).join('')}</div>
    ${unassigned ? empty({unassigned}) : `
    <section class="stats">${stats.map((label,i)=>`<div><span>${label}<strong>${filtered && !i ? 0 : [10,8,5,2][i]}</strong></span>${icon('stat-'+i)}</div>`).join('')}</section>
    <div class="course-tools">
      ${button(sort ? 'Сначала старые' : 'Сначала новые','sort',{glyph:'toolbar-1'})}
      ${button(filtered ? 'Фильтры  1' : 'Фильтры','filter',{glyph:'toolbar-2', pressed:!!filtered, suffix:filtered ? 'ds-close-mini' : undefined})}
      ${search(query,'Поиск')}
      <div class="layout-toggle">${layoutButton('Плитка',!list,'toolbar-3')}${layoutButton('Список',!!list,'toolbar-4')}</div>
    </div>
    ${filtered ? button('Тип назначения  Обязательное','filter',{small:true,suffix:'ds-close-mini'}) : ''}
    ${ids.length ? `<div class="learning-cards ${list ? 'as-list' : ''}">${cards(ids)}</div>` : empty({query})}`}
  </div>`;
}

const articles = ['article','rules','inventory','longArticle', ...Object.keys(materials).filter(id => materials[id].sections)];
export { isKnowledgeFile };
const fileTitle = id => id === 'pdf' ? materials[id].title + '.pdf' : materials[id].title;
function knowledgeLink(id, label = fileTitle(id)) {
  const preview = isKnowledgeFile(id);
  return button(label, preview ? 'preview' : 'page:'+id, {
    glyph:materials[id].icon, variant:'tertiary', preview:preview ? id : undefined
  });
}
export const isKnowledge = page => page === 'library' || articles.includes(page);
function articleSections(id, source) {
  if (materials[id].sections) {
    return materials[id].sections.map(([title, body]) => '<h3>' + escape(title) + '</h3><p>' + escape(body) + '</p>').join('');
  }
  const quote = source && excerpt(id, source === 'source-missing' ? 2 : source === 'source-amount' ? 'amount' : undefined);
  const result = source === 'result-fragment';
  const highlight = line => !result && line === quote ? '<mark>' + line + '</mark>' : line;
  return documents[id].pages[0].map(([heading,...copy],i) => {
    const anchor = result && copy.includes(quote) ? ' data-result-target' : '';
    return `<h3${anchor}>${i+1}. ${heading}</h3><p>${copy.map(highlight).join(' ')}</p>`;
  }).join('');
}
export function knowledge(page, {query = '', source}) {
  const library = page === 'library';
  const ids = [...articles,...knowledgeFiles].filter(id => fileTitle(id).toLowerCase().includes(query.toLowerCase()));
  const heading = library ? query ? 'Результаты поиска' : 'Все материалы' : materials[page].title;
  return `<div class="knowledge"><aside>${search(query,'Поиск')}
    <nav>${button('Все материалы','page:library',{variant:'tertiary'})}
      <span>О компании</span><strong>Продажи и касса</strong>
      ${button('Работа с кассой','page:article',{variant:'tertiary'})}
      ${button('Возвраты','page:rules',{variant:'tertiary'})}
      <span>Скидки и акции</span><span>Работа с клиентами</span>
      ${button('Склад и логистика','page:inventory',{variant:'tertiary'})}
      ${knowledgeLink('kbfile')}</nav></aside>
    <article><p class="crumbs">Все материалы ${!library ? '　›　'+[...materials[page].path,heading].join('　›　') : ''}</p>
    ${!library ? button('Назад','page:library',{variant:'tertiary', glyph:'ds-arrow-left'}) : ''}
    <h1>${heading}</h1>
    ${library ? ids.length ? ids.map(id=>knowledgeLink(id)).join('') : empty({query},true)
      : actions() + articleSections(page, source)}
    </article></div>`;
}

export const returns = ['overview','details','test','lesson','assignment','compareTest','video','missing','explainTask','finalTest','survey'];
export const duration = [13,8,10,15,25,12,18,14,30,30,5];
export const feedback = ['intro','feedback','quiz','sbi','task','sbiQuiz','criticism','mistakes','roleplay','recap','final'];
const extraLessons = ['coursefile','returnsMemo','webinar','audio','scorm'];
export const isPlayer = page => feedback.includes(page) || returns.includes(page) || extraLessons.includes(page) || ['followup','talkVideo'].includes(page);
export const blocked = page => isPlayer(page) && ['Тест','Задание','Опрос'].includes(materials[page].type);

function feedbackArticle(source) {
  const result = source === 'result-fragment';
  const heading = 'Три типа обратной связи';
  return `<p>Вспомни последний разговор, в котором тебе хотелось сказать коллеге: «Так больше не делай». Что именно должно было измениться после этих слов?</p>
    <p>Полезная обратная связь помогает человеку увидеть конкретную ситуацию и понять, что можно сделать иначе. Для этого отдели наблюдение от оценки.</p>
    <h2${result ? ' data-result-target' : ''}>${source && !result ? '<mark>' + heading + '</mark>' : heading}</h2>
    <p>Выбирай тип обратной связи под задачу разговора. Одна и та же ситуация может стать поводом поддержать коллегу или обсудить следующий шаг.</p>
    <ul><li><strong>Поддерживающая</strong> — отмечаем, что получилось и почему это полезно.</li>
    <li><strong>Корректирующая</strong> — обсуждаем конкретное действие и его последствия.</li>
    <li><strong>Развивающая</strong> — договариваемся, что попробовать в следующий раз.</li></ul>
    <p><em>Говори о действии, которое человек может изменить, и о результате, к которому вы хотите прийти.</em></p>
    <h2>От наблюдения к договорённости</h2>
    <p>Используй последовательность: ситуация, действие, эффект. Затем задай вопрос и договорись о следующем шаге.</p>
    <h3>Подготовь разговор</h3><ol><li>Вспомни конкретную ситуацию и проверь факты.</li><li>Опиши действие без оценки личности.</li><li>Объясни, как оно повлияло на работу.</li><li>Спроси, как коллега видит ситуацию.</li><li>Договорись о следующем шаге.</li></ol>
    <p>Перед встречей сохрани <a href="?screen=recap" data-action="page:recap">памятку для подготовки к разговору</a>.</p>
    <h2>Что стоит запомнить</h2><p>Хорошая обратная связь оставляет человеку понятный следующий шаг. Вы обсудили факты, услышали друг друга и договорились о действии?</p>`;
}

export function player(page, {source}) {
  const team = feedback.includes(page);
  const client = ['followup','talkVideo'].includes(page);
  const course = client ? 'negotiation' : team ? 'feedbackCourse' : 'course';
  const extra = extraLessons.includes(page);
  const outline = client ? ['talkVideo','followup'] : team ? feedback : extra ? [...returns, page] : returns;
  const index = outline.indexOf(page);
  const completed = team ? 1 : 0;
  const times = team ? [12,8,10,15,25,12,18,14,30,5,10] : duration;
  const item = materials[page];
  const sidebar = ['Видео','Опрос'].includes(item.type) || (extra && page !== 'scorm');
  const file = item.type.startsWith('Файл курса');
  const next = outline[index+1];
  const row = (id,i) => `<button class="lesson-row" data-action="page:${id}" ${id===page?'aria-current="step"':''}>
    <span>${materials[id].title}<small>${materials[id].type.replace(' курса','')}${times[i] ? ' · '+times[i]+' мин' : ''}</small></span>
    ${i<completed ? '<span class="complete">100%</span>'+icon('player-check') : icon(i===index ? 'player-current' : 'player-lock')}</button>`;
  let content = page === 'feedback' ? feedbackArticle(source) : page === 'lesson' ? articleSections(page, source) :
    `<p>${item.description}</p>${item.type==='Тест' ? `<fieldset><legend>Вопрос 1</legend>
      ${(team ? ['С чего начать обратную связь?','С описания ситуации','С оценки человека'] : ['Как найти покупку без чека?','По дате и сумме','По имени клиента']).map((line,i)=>i ? `<label><input type="radio" name="answer"> ${line}</label>` : '<strong>'+line+'</strong>').join('')}</fieldset>` : ''}`;
  if (file) {
    const download = documents[page].download || page;
    content = `<a class="button secondary" href="assets/${download}.pdf" download="${escape(item.title)}">${icon('ds-download')}Скачать файл</a>
      <div class="course-document">${sourceBody(page, source || null)}</div>`;
  } else if (item.type === 'Видео' || ['webinar','audio','scorm'].includes(page)) {
    content = `<div class="video-placeholder">${icon('ds-play')}<span>${item.title}</span></div>${content}`;
  }
  return `<div class="player${sidebar ? ' with-outline' : ''}">
    <div class="lesson-main">
      ${button('Назад','page:'+course,{variant:'tertiary',glyph:'ds-arrow-left'})}
      <article class="lesson-copy"><h1>${item.title}</h1>${content}</article>
      <footer>${button(next ? 'Далее' : 'К курсу','page:'+(next || course),{variant:'primary',suffix:'player-next'})}</footer>
    </div>
    ${sidebar ? `<aside class="contents">
      <header><strong>Содержание</strong><span>Пройдено ${completed} из ${outline.length}</span></header>
      <nav>${outline.map(row).join('')}</nav>
    </aside>` : ''}
  </div>`;
}
