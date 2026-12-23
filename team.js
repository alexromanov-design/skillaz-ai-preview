import { icon } from './ui.js?v=entries-2';

const people = [
  ['Антонова Ирина', 'Руководитель отдела продаж', 'Продажи'],
  ['Белов Никита', 'Специалист поддержки', 'Сервис'],
  ['Волкова София', 'Менеджер по работе с клиентами', 'Продажи'],
  ['Громов Илья', 'Старший консультант', 'Сервис'],
  ['Демидова Кира', 'Менеджер по продажам', 'Продажи'],
  ['Зайцев Артём', 'Специалист поддержки', 'Сервис'],
  ['Крылова Анна', 'Консультант', 'Сервис'],
  ['Лебедев Олег', 'Менеджер по продажам', 'Продажи']
];

function person([name,job,department]) {
  const initials = name.split(' ').map(part => part[0]).join('');
  return `<label class="team-person" data-unit="${department}">
    <input type="checkbox" aria-label="${name}"><span class="avatar" aria-hidden="true">${initials}</span>
    <span>${name}<small>${job}</small></span></label>`;
}

export function teamPage() {
  const unit = (id,title) => `<button data-unit="${id}" aria-pressed="${!id}">${title}
    <span>${people.filter(person => !id || person[2] === id).length}</span></button>`;
  return `<div class="page-content team">
    <h1>Моя команда</h1>
    <div class="team-structure">
      <section class="team-units"><h2>Структура</h2>
        ${unit('','Сотрудники в прямом подчинении')}
        <details open><summary>Департаменты<span class="chev"></span></summary>
          ${unit('Продажи','Продажи')}${unit('Сервис','Сервис')}
        </details>
      </section>
      <section class="team-users" aria-label="Сотрудники">
        <div class="team-header">
          <input type="checkbox" aria-label="Выбрать всех">
          <button aria-label="Сортировать по ФИО" aria-pressed="false">ФИО ${icon('ds-arrow-left')}</button>
          <label class="local-search">${icon('ds-search')}<input type="search" placeholder="Поиск по всем сотрудникам" aria-label="Поиск по всем сотрудникам"></label>
        </div>
        <div class="team-list">${people.map(person).join('')}</div>
        <p class="muted" hidden>Попробуйте ввести другой запрос</p>
        <output aria-live="polite"></output>
      </section>
    </div>
  </div>`;
}

export function setupTeam(app) {
  function update(team, selectAll = false) {
    const unit = team.querySelector('.team-units [aria-pressed=true]').dataset.unit;
    const search = team.querySelector('input[type=search]').value.trim().toLowerCase();
    const all = team.querySelector('.team-header input[type=checkbox]');
    let count = 0, selected = 0;
    for (const row of team.querySelectorAll('.team-person')) {
      row.hidden = (unit !== '' && row.dataset.unit !== unit) || !row.textContent.toLowerCase().includes(search);
      const checkbox = row.querySelector('input');
      if (row.hidden) checkbox.checked = false;
      else {
        count++;
        if (selectAll) checkbox.checked = all.checked;
        if (checkbox.checked) selected++;
      }
    }
    all.disabled = !count;
    all.checked = count > 0 && selected === count;
    all.indeterminate = selected > 0 && selected < count;
    team.querySelector('output').textContent = selected ? 'Выбрано сотрудников: ' + selected : '';
    team.querySelector('.muted').hidden = count > 0;
  }
  app.addEventListener('input', event => {
    const team = event.target.closest('.team');
    if (team) update(team, event.target.matches('.team-header input[type=checkbox]'));
  });
  app.addEventListener('click', event => {
    const target = event.target.closest('.team button');
    if (!target) return;
    const team = target.closest('.team');
    if (target.hasAttribute('data-unit')) {
      team.querySelector('.team-units [aria-pressed=true]').setAttribute('aria-pressed','false');
      target.setAttribute('aria-pressed','true');
      team.querySelector('input[type=search]').value = '';
      for (const checkbox of team.querySelectorAll('input:checked')) checkbox.checked = false;
      update(team);
    } else {
      target.setAttribute('aria-pressed',String(target.getAttribute('aria-pressed') !== 'true'));
      const list = team.querySelector('.team-list');
      list.append(...[...list.children].reverse());
    }
  });
}
