import { icon, button, escape } from './ui.js?v=entries-1';
import { materials } from './model.js?v=entries-1';
import { documents } from './source-viewer.js?v=entries-1';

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

function empty({ query, unassigned }, library = false) {
  const title = unassigned ? 'У вас пока нет назначенного обучения' : query ? 'Ничего не нашлось' : 'Нет обучения, подходящего под выбранные фильтры';
  const hint = library ? 'Попробуйте ввести другой запрос или спросите Skillaz AI' : unassigned ? 'Выберите обучение в каталоге или попросите Skillaz AI помочь с выбором'
    : query ? 'Попробуйте ввести другой запрос или спросите Skillaz AI. Он найдёт нужное обучение или материал'
    : 'Измените фильтры или попросите Skillaz AI найти обучение';
  return `<section class="empty results-empty">
    <img alt="" src="assets/empty-${unassigned ? 'box' : query ? 'query' : 'filters'}.svg">
    <h2>${title}</h2><p class="muted">${hint}</p>
    <div class="empty-buttons">${unassigned ? button('Добавить', 'page:catalog', { variant:'primary' })
      : query ? '' : button('Сбросить', 'filter', {variant:'primary'})}
    ${button(unassigned ? 'Подобрать обучение' : 'Спросить Skillaz AI', unassigned ? 'entry:recommend' : 'entry:query',
      { glyph:'sg-astrostar-outlined', variant:library ? 'primary' : 'tinted' })}</div></section>`;
}

const tabs = ['Все','Программы курсов','Важно','Рекомендованные','Добавленные мной','Завершенные'];
const stats = ['Обязательное обучение','В процессе','Скоро дедлайн','Просрочено'];
const courses = ['course','program','feedbackCourse','negotiation','negotiationProgram','service'];
const covers = ['result-course-cover.png','track-0.jpg','track-1.jpg','negotiation.png','negotiation-program.png','track-2.jpg'];
function cards(ids) {
  return ids.map(id => {
    const item = materials[id];
    return `<button class="learning-card" data-action="page:${id}">
      <div class="learning-cover"><img src="assets/${covers[courses.indexOf(id)]}" alt=""></div>
      <div class="learning-description"><h3>${item.title}</h3>
      <p class="card-meta">${icon(item.icon)}${item.type} <span class="rating">★</span> 4.9</p></div></button>`;
  }).join('');
}
export function collection(page, options) {
  const { query, filtered, list, sort, tab = 0 } = options;
  const track = page === 'track';
  const unassigned = track && options.unassigned;
  const visible = track ? [courses, ['program','negotiationProgram'], ['course'], ['feedbackCourse'], ['negotiation'], ['service']][tab] : courses;
  const ids = filtered ? [] : visible.filter(id => materials[id].title.toLowerCase().includes(query.toLowerCase()));
  if (sort) ids.reverse();
  const counts = [28,5,7,3,9,4];
  const layoutButton = (label, active, glyph) => button(label,'layout', { small:true, iconOnly:true, pressed:active, glyph, variant:'tertiary' });
  return `<div class="page-content collection"><h1>${track ? 'Моё обучение' : 'Каталог обучения'}</h1>
    ${track ? `<div class="track-tabs">${tabs.map((label,i)=> button(label+'  '+(unassigned ? 0 : counts[i]),'tab:'+i,
        { variant:'tertiary',pressed:i===tab,small:true })).join('')}</div>` : ''}
    ${unassigned ? empty({unassigned}) : `
    ${track ? `<section class="stats">${stats.map((label,i)=>`<div><span>${label}<strong>${filtered && !i ? 0 : [10,8,5,2][i]}</strong></span>${icon('stat-'+i)}</div>`).join('')}</section>` : ''}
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

const articles = ['article','rules','inventory','longArticle'];
export const isKnowledge = page => page === 'library' || articles.includes(page);
function articleSections(id) {
  return documents[id].pages[0].map(([heading,...copy],i) =>
    `<h3>${i+1}. ${heading}</h3><p>${copy.join(' ')}</p>`).join('');
}
export function knowledge(page, {query}) {
  const library = page === 'library';
  const ids = [...articles,'kbfile','pdf'].filter(id => materials[id].title.toLowerCase().includes(query.toLowerCase()));
  const heading = library ? query ? 'Результаты поиска' : 'Все материалы' : materials[page].title;
  return `<div class="knowledge"><aside>${search(query,'Поиск')}
    <nav>${button('Все материалы','page:library',{variant:'tertiary'})}
      <span>О компании</span><strong>Продажи и касса</strong>
      ${button('Работа с кассой','page:article',{variant:'tertiary'})}
      ${button('Возвраты','page:rules',{variant:'tertiary'})}
      <span>Скидки и акции</span><span>Работа с клиентами</span>
      ${button('Склад и логистика','page:inventory',{variant:'tertiary'})}
      ${button('Инструкции и памятки','page:kbfile',{variant:'tertiary'})}</nav></aside>
    <article><p class="crumbs">Все материалы ${!library ? '　›　'+[...materials[page].path,heading].join('　›　') : ''}</p>
    ${!library ? button('Назад','page:library',{variant:'tertiary', glyph:'ds-arrow-left'}) : ''}
    <h1>${heading}</h1>
    ${library ? ids.length ? ids.map(id=>button(materials[id].title,'page:'+id,{glyph:materials[id].icon,variant:'tertiary'})).join('') : empty({query},true)
      : actions() + articleSections(page)}
    </article></div>`;
}

export const returns = ['overview','details','test','lesson','assignment','compareTest','video','missing','explainTask','finalTest','survey'];
export const duration = [13,8,10,15,25,12,18,14,30,30,5];
export const feedback = ['intro','feedback','quiz','sbi','task','sbiQuiz','criticism','mistakes','roleplay','recap','final'];
export const isPlayer = page => feedback.includes(page) || returns.includes(page) || page === 'scorm';
export const blocked = page => isPlayer(page) && materials[page].type !== 'Статья курса' && !['video','scorm'].includes(page);
function feedbackArticle() {
  return `<p>Вспомни последний разговор, в котором тебе хотелось сказать коллеге: «Так больше не делай». Что именно должно было измениться после этих слов?</p>
    <p>Полезная обратная связь помогает человеку увидеть конкретную ситуацию и понять, что можно сделать иначе. Для этого отдели наблюдение от оценки.</p>
    <h2>Три типа обратной связи</h2>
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

export function player(page, {panel, folded}) {
  const team = feedback.includes(page);
  const course = team ? 'feedbackCourse' : 'course';
  const outline = team ? feedback : page === 'scorm' ? [...returns,'scorm'] : returns;
  const index = outline.indexOf(page);
  const completed = team ? 1 : 0;
  const times = team ? [12,8,10,15,25,12,18,14,30,5,10] : [...duration,12];
  const item = materials[page];
  const available = !blocked(page);
  const article = item.type === 'Статья курса';
  const row = (id,i) => `<button class="lesson-row" data-action="page:${id}" ${id===page?'aria-current="step"':''}>
    <span>${materials[id].title}<small>${materials[id].type.replace(' курса','')} · ${times[i]} мин</small></span>
    ${i<completed ? '<span class="complete">100%</span>'+icon('player-check') : icon(i===index ? 'player-current' : 'player-lock')}</button>`;
  const content = page === 'feedback' ? feedbackArticle() : page === 'lesson' ? articleSections(page) :
    `<p>${item.description}</p>${item.type==='Тест' ? `<fieldset><legend>Вопрос 1</legend>
      ${(team ? ['С чего начать обратную связь?','С описания ситуации','С оценки человека'] : ['Как найти покупку без чека?','По дате и сумме','По имени клиента']).map((line,i)=>i ? `<label><input type="radio" name="answer"> ${line}</label>` : '<strong>'+line+'</strong>').join('')}</fieldset>` : ''}`;
  return `<div class="player">
    <article class="lesson-copy">
      ${button('Назад','page:'+course,{variant:'tertiary',glyph:'ds-arrow-left'})}
      <div class="lesson-info">Элемент ${index+1} из ${outline.length} ${icon('player-clock')} ${times[index]} мин</div>
      <h1>${item.title}</h1>${article && available ? actions() : ''}
      ${content}
    </article>
    <aside class="rail">${available && panel ? `
      <button class="rail-tab" data-action="fold">${icon('player-list')}Содержание</button>${panel}` : `
      <section class="contents"><header><h3>${materials[course].title}</h3>
        <progress value="${completed}" max="${outline.length}"></progress><p>Пройдено ${completed} из ${outline.length}</p></header>
        <nav>${outline.map(row).join('')}</nav>
        <footer>${button('Предыдущий элемент','page:'+(outline[index-1] || course),{glyph:'ds-arrow-left',iconOnly:true})}
        ${button(index===outline.length-1 ? 'К курсу' : 'Далее','page:'+(outline[index+1] || course),{variant:'primary',suffix:'player-next'})}</footer></section>
      ${available && folded ? `<button class="rail-tab" data-action="return">${icon('sg-astrostar-outlined')}Чат Skillaz AI</button>` : ''}`}
    </aside></div>`;
}
