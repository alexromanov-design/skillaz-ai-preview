import { materials } from './model.js?v=entries-1';

const date = ['Поиск покупки', 'Уточните дату покупки у клиента.', 'Если точная дата неизвестна, спросите, в какие дни покупатель мог быть в магазине.'];
const search = ['Журнал продаж', 'Откройте журнал продаж и найдите операции за указанную покупателем дату.', 'В фильтрах укажите магазин и сумму покупки.'];
const compare = ['Несколько совпадений', 'Если найдено несколько операций, уточните у покупателя сумму покупки или наименование товара.', 'Сравните состав чеков и проверьте, совпадает ли цена товара.'];
const verify = ['Проверка чека', 'Перед оформлением возврата убедитесь, что наименование товара и сумма покупки совпадают с данными кассовой операции.', 'Если покупку найти не удалось, обратитесь к старшему кассиру.'];
const register = ['Работа на кассе', 'Для оформления возврата откройте журнал продаж на кассе и выберите операцию, соответствующую покупке клиента.', 'Проверьте, какие товары из чека покупатель хочет вернуть.'];
const total = ['Сумма возврата', 'Отметьте возвращаемые товары и проверьте количество.', 'Сверьте итоговую сумму с ценой в чеке с учётом скидок.'];

export const documents = {
  feedback: { pages: [[
    ['Три типа обратной связи', 'Поддерживающая помогает закрепить удачное действие. Корректирующая показывает, что стоит изменить. Развивающая помогает выбрать следующий шаг.'],
    ['От наблюдения к договорённости', 'Назови ситуацию, действие и его эффект. Спроси, как коллега видит ситуацию, и договорись о следующем шаге.']
  ]] },
  inventory: { pages: [[['Порядок действий', materials.inventory.description]]] },
  longArticle: { pages: [[date, search, compare, verify]] },
  rules: { pages: [[register, search, verify, total]] },
  returnsMemo: { size: '18 КБ', pages: [[date], [search], [compare], [verify], [register], [total]], page: 1, download: 'coursefile' },
  lesson: { pages: [[date, search, compare, verify]], quote: search[1] },
  article: { pages: [[
    ['Найдите покупку','Откройте журнал продаж и найдите чек. Если покупатель не сохранил его, уточните дату покупки и сумму. Проверьте, что нашли нужную операцию.'],
    ['Выберите товары','Откройте покупку и нажмите «Возврат». Отметьте только те позиции, которые покупатель хочет вернуть. Для каждой позиции проверьте количество.'],
    ['Проверьте сумму','Сравните итог на экране с суммой по выбранным позициям. Убедитесь, что учтены скидки и уже оформленные возвраты.'],
    ['Завершите операцию','Проверьте способ возврата, подтвердите операцию на кассе и передайте покупателю чек возврата.']
  ]], quote: 'Откройте журнал продаж и найдите чек. Если покупатель не сохранил его, уточните дату покупки и сумму. Проверьте, что нашли нужную операцию.' },
  kbfile: { size: '16 КБ', pages: [[register], [date], [search], [verify]], page: 2, quote: date[1] },
  pdf: { size: '18 КБ', pages: [[register], [date], [search], [compare], [verify], [total]], page: 4, quote: compare[1] },
  coursefile: { size: '18 КБ', pages: [[date], [search], [compare], [verify], [register], [total]], page: 4, quote: verify[1] }
};

export function excerpt(id, step) {
  return id === 'lesson' && step === 2 ? verify[2] : documents[id].quote || documents[id].pages[0][0][1];
}

export function sourceUrl(id, step) {
  return 'material.html?id=' + id + (id === 'lesson' && step === 2 ? '#missing' : '#fragment');
}

export function sourceBody(id, step) {
  const item = materials[id];
  if (!Object.hasOwn(documents, id)) {
    return `<article><small>${item.type}</small><h2>${item.title}</h2><p>${item.description}</p></article>`;
  }
  const { pages, page } = documents[id];
  const text = line => step !== null && line === excerpt(id, step) ? '<mark>' + line + '</mark>' : line;
  return pages.map((sections, i) => `<article>
    <small>${id === 'feedback' ? item.path[0] : id === 'inventory' ? 'Склад' : 'Продажи и касса'} · ${page ? 'стр. ' + (i + 1) + ' из ' + pages.length : materials[id].type}</small>
    <h2>${materials[id].title.replace(/\.pdf$/i, '')}</h2>
    ${sections.map(([title, ...lines]) => '<h3>' + title + '</h3>' +
      lines.map(line => '<p>' + text(line) + '</p>').join('')).join('')}
  </article>`).join('');
}

function render(view, url) {
  const id = url.searchParams.get('id');
  if (!Object.hasOwn(materials, id)) {
    view.textContent = 'Источник недоступен';
    return;
  }
  const { title, type } = materials[id];
  const { page, pages, download = id } = documents[id] || {};
  const fragment = url.hash === '#fragment' || url.hash === '#missing';
  const external = !page && !fragment ? 'index.html?screen=' + (materials[id].destination || id) : url.pathname + url.search + url.hash;
  const file = title.endsWith('.pdf') ? title : title + '.pdf';
  const action = (name, glyph) => `aria-label="${name}"><span class="icon" style="--icon:url('assets/${glyph}.svg')"></span>`;
  const modal = view.tagName === 'DIALOG';
  if (!modal) document.title = title + ' — Skillaz';
  view.innerHTML = `<header>
    <strong>${page ? file : title}</strong><small>${page ? documents[id].size : type}</small>
    ${modal ? `<a href="${external}" target="_blank" rel="noopener" ${action('Открыть в новой вкладке', 'sg-arrow-square-outlined')}</a>` : ''}
    ${page ? `<a href="assets/${download}.pdf" download="${file}" ${action('Скачать файл', 'ds-download')}</a>` : ''}
    ${modal ? `<button autofocus ${action('Закрыть предпросмотр', 'chat-close')}</button>` : ''}
  </header>
  <div class="source-pages ${page ? 'has-pages' : ''}">${sourceBody(id, !fragment ? null : url.hash === '#missing' ? 2 : undefined)}</div>
  ${page ? '<output></output>' : ''}`;
  if (modal) {
    view.querySelector('button').onclick = () => view.close();
    view.showModal();
  }
  const area = view.querySelector('.source-pages');
  const top = area.getBoundingClientRect().top;
  const mark = area.querySelector('mark');
  if (mark) area.scrollTop = Math.max(0, mark.closest('article').getBoundingClientRect().top - top - 24,
    mark.getBoundingClientRect().top - top - area.clientHeight * 0.46);
  if (page) {
    const count = view.querySelector('output');
    const update = () => {
      const middle = area.getBoundingClientRect().top + area.clientHeight / 2;
      const i = Array.from(area.children).findIndex(sheet => sheet.getBoundingClientRect().bottom >= middle);
      count.textContent = (i < 0 ? pages.length : i + 1) + ' из ' + pages.length;
    };
    area.onscroll = update;
    update();
  }
}

export function openSource(link, trigger) {
  const dialog = document.createElement('dialog');
  dialog.className = 'source-viewer';
  dialog.setAttribute('aria-label', 'Предпросмотр материала');
  document.body.append(dialog);
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  dialog.onclose = () => {
    dialog.remove();
    trigger?.focus({ preventScroll: true });
  };
  const id = link.dataset.materialPreview;
  const url = id ? new URL('material.html?id=' + encodeURIComponent(id), location.href) : new URL(link.href);
  render(dialog, url);
  return dialog;
}

export function showMaterialPage() {
  render(document.querySelector('main'), new URL(location.href));
}
