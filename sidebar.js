import { icon } from './ui.js?v=entries-2';
import { isKnowledge } from './pages.js?v=targets-1';

const sections = [
  ['team', 'Моя команда'], ['company', 'Моя компания'], ['requests', 'Заявки и запросы'],
  ['performance', 'Эффективность'],
  ['learning', 'Обучение', [['track','Моё обучение'], ['catalog','Каталог обучения']]],
  ['career', 'Карьера'], ['mentorship', 'Наставничество'], ['rating', 'Оценка'],
  ['other', 'Другое', [['library','База знаний']]], ['external', 'Внешние ссылки']
];

export function desktopMenu(page, slim = false) {
  const active = isKnowledge(page) ? 'library' : page;
  const target = id => `data-action="page:${id}"${active === id ? ' aria-current="page"' : ''}`;
  const items = sections.map(([key,title,links]) => {
    const row = `${icon('menu-' + key)}<span class="menu-title">${title}</span>`;
    const name = `aria-label="${title}"${slim ? ' title="' + title + '"' : ''}`;
    if (key === 'team') return `<button class="menu-item menu-entry" ${name} ${target(key)}>${row}</button>`;
    const header = row + icon('result-disclosure','menu-chevron');
    if (!links) return `<div class="menu-item menu-entry" ${name}>${header}</div>`;
    const open = !slim && links.some(([id]) => id === active);
    return `<details class="menu-entry" data-group="${key}" ${open ? 'open' : ''}>
      <summary class="menu-item" ${name}>${header}</summary>
      <div class="menu-items">${links.map(([id,label]) => `<button ${target(id)}>${label}</button>`).join('')}</div>
    </details>`;
  }).join('');
  return `<aside class="sidebar" aria-label="Навигация LMS">
    <button class="brand" data-action="page:home" aria-label="Skillaz — главная"><img src="assets/logo.svg" alt=""></button>
    <div class="menu-search">
      <label>${icon('ds-search')}<input type="search" aria-label="Поиск по меню" placeholder="Поиск по меню"></label>
      <button data-action="menu-toggle" aria-label="${slim ? 'Развернуть' : 'Свернуть'} меню" aria-expanded="${!slim}">${icon('menu-collapse')}</button>
    </div>
    <nav class="desktop-nav" aria-label="Разделы LMS">${items}</nav>
    <div class="menu-support"><div class="menu-item">${icon('menu-support')}<span class="menu-title">Поддержка</span></div></div>
  </aside>`;
}

function filterMenu(menu, value) {
  const query = value.trim().toLowerCase();
  for (const entry of menu.querySelectorAll('.menu-entry')) {
    const matches = entry.querySelector('.menu-title').textContent.toLowerCase().includes(query);
    const links = [...entry.querySelectorAll('button')];
    for (const link of links) link.hidden = !matches && !link.textContent.toLowerCase().includes(query);
    entry.hidden = !matches && !links.some(link => !link.hidden);
    if (!links.length) continue;
    if (query && entry.dataset.beforeSearch === undefined) entry.dataset.beforeSearch = String(entry.open);
    if (query) entry.open = !entry.hidden;
    else if (entry.dataset.beforeSearch !== undefined) entry.open = entry.dataset.beforeSearch === 'true';
    if (!query) delete entry.dataset.beforeSearch;
  }
}

export function setupSidebar(app, currentPage) {
  app.addEventListener('input', event => {
    if (event.target.matches('.menu-search input')) filterMenu(app, event.target.value);
  });
  const closePopup = except => {
    if (!app.classList.contains('slim')) return;
    for (const group of app.querySelectorAll('.menu-entry[open]')) {
      if (group !== except) group.open = false;
    }
  };
  document.addEventListener('click', event => {
    closePopup(event.target.closest('details.menu-entry'));
    if (!event.target.closest('[data-action="menu-toggle"]')) return;
    const slim = app.classList.toggle('slim');
    app.querySelector('.sidebar').outerHTML = desktopMenu(currentPage(), slim);
    app.querySelector('[data-action="menu-toggle"]').focus({preventScroll:true});
  });
  app.addEventListener('toggle', event => {
    const group = event.target;
    if (!group.matches('details.menu-entry[open]') || !app.classList.contains('slim')) return;
    closePopup(group);
    const popup = group.querySelector('.menu-items');
    const box = group.getBoundingClientRect();
    popup.style.top = Math.min(box.top, innerHeight - popup.offsetHeight - 8) + 'px';
  }, true);
  app.addEventListener('scroll', event => {
    if (event.target.matches('.desktop-nav')) closePopup();
  }, true);
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !app.classList.contains('slim')) return;
    const summary = app.querySelector('.menu-entry[open] summary');
    if (!summary || document.querySelector('dialog[open]')) return;
    event.preventDefault();
    closePopup();
    summary.focus();
  });
}
