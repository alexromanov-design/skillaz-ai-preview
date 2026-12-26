import { materials } from './model.js?v=dialog-3';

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
  if (id === 'article' && step === 'amount') return documents.article.pages[0][2][1];
  return id === 'lesson' && step === 2 ? verify[2] : documents[id].quote || documents[id].pages[0][0][1];
}

// Только вложения базы знаний открываются поверх чата. PDF курса — отдельная страница.
export const knowledgeFiles = ['kbfile', 'pdf'];
export const isKnowledgeFile = id => knowledgeFiles.includes(id);

export function materialUrl(id) {
  return isKnowledgeFile(id) ? 'material.html?id=' + id : 'index.html?screen=' + id;
}

export function sourceUrl(id, step) {
  if (id === 'article' && step === 'amount') return materialUrl(id) + '#source-amount';
  const hash = id === 'lesson' && step === 2 ? '#source-missing' : '#source-fragment';
  return materialUrl(id) + (isKnowledgeFile(id) ? '#fragment' : hash);
}

export function sourceBody(id, target = 'source-fragment') {
  const item = materials[id];
  if (!Object.hasOwn(documents, id)) {
    return `<article><small>${item.type}</small><h2>${item.title}</h2><p>${item.description}</p></article>`;
  }
  const { pages, page } = documents[id];
  const resultPage = target === 'result-fragment' ? page : null;
  const quote = target && target !== 'result-fragment' && excerpt(id, target === 'source-missing' ? 2 : undefined);
  const text = line => line === quote ? '<mark>' + line + '</mark>' : line;
  return pages.map((sections, i) => `<article${i + 1 === resultPage ? ' data-result-target' : ''}>
    <small>${id === 'feedback' ? item.path[0] : id === 'inventory' ? 'Склад' : 'Продажи и касса'} · ${page ? 'стр. ' + (i + 1) + ' из ' + pages.length : materials[id].type}</small>
    <h2>${materials[id].title.replace(/\.pdf$/i, '')}</h2>
    ${sections.map(([title, ...lines]) => '<h3>' + title + '</h3>' +
      lines.map(line => '<p>' + text(line) + '</p>').join('')).join('')}
  </article>`).join('');
}

const fileActions = [
  ['explain', 'Объясни проще'], ['example', 'Приведи пример'],
  ['practice', 'Потренируй меня'], ['ask', 'Спросить в чате']
];

export function fileHeader(id, modal, interactive = true) {
  const { title } = materials[id];
  const file = title.endsWith('.pdf') ? title : title + '.pdf';
  const action = (name, glyph) => `aria-label="${name}"><span class="icon" style="--icon:url('assets/${glyph}.svg')"></span>`;
  return `<header class="file-header">
    <strong>${file}</strong><small>${documents[id].size}</small>
    ${modal && interactive ? `<button class="file-ai" popovertarget="file-actions" aria-label="Skillaz AI">
      <img src="assets/ai-trigger.svg" alt="">Skillaz AI</button>
      <div id="file-actions" popover="auto" role="group" aria-label="Действия с файлом">
        ${fileActions.map(([value, name]) => `<button data-file-action="${value}">${name}</button>`).join('')}
      </div>` : ''}
    <a href="assets/${id}.pdf" download="${file}" ${action('Скачать файл', 'ds-download')}</a>
    ${modal ? `<button class="file-close" autofocus ${action('Закрыть предпросмотр', 'chat-close')}</button>` : ''}
  </header>`;
}

function setupFileActions(dialog, id, onAction) {
  const trigger = dialog.querySelector('.file-ai');
  const menu = dialog.querySelector('#file-actions');
  const enabled = () => Array.from(menu.querySelectorAll('button:enabled'));
  function position() {
    const rect = trigger.getBoundingClientRect();
    menu.style.top = rect.bottom + 8 + 'px';
    menu.style.left = Math.max(8, rect.right - menu.offsetWidth) + 'px';
  }
  menu.ontoggle = event => {
    if (event.newState !== 'open') return;
    position();
    enabled()[0].focus({ preventScroll:true });
  };
  menu.onkeydown = event => {
    const direction = { ArrowDown:1, ArrowUp:-1 }[event.key];
    if (!direction) return;
    event.preventDefault();
    const controls = enabled();
    controls[(controls.indexOf(event.target) + direction + controls.length) % controls.length].focus();
  };
  menu.onclick = event => {
    const button = event.target.closest('[data-file-action]');
    if (!button) return;
    menu.hidePopover();
    onAction(dialog, id, button.dataset.fileAction, button.textContent);
  };
}

// При изменении ширины сохраняем позицию внутри текущего листа PDF.
export function setFilePanel(dialog, open) {
  const area = dialog.querySelector('.source-pages');
  const sheet = area.children[Number(area.dataset.page) - 1];
  const offset = () => sheet.getBoundingClientRect().top - area.getBoundingClientRect().top;
  const before = offset();
  const fraction = Math.min(before, 0) / sheet.offsetHeight;
  dialog.classList.toggle('with-chat', open);
  area.scrollTop += offset() - (before > 0 ? before : fraction * sheet.offsetHeight);
  area.onscroll();
}

function render(view, url, onAction) {
  const id = url.searchParams.get('id');
  if (!isKnowledgeFile(id)) {
    view.textContent = 'Источник недоступен';
    return;
  }
  const { pages } = documents[id];
  const target = url.hash === '#result-fragment' ? 'result-fragment' :
    ['#fragment', '#missing'].includes(url.hash) ? 'source-fragment' : null;
  const modal = view.tagName === 'DIALOG';
  if (!modal) document.title = materials[id].title + ' — Skillaz';
  view.dataset.file = id;
  let body = view.querySelector('.file-body');
  if (!body) {
    body = document.createElement('section');
    body.className = 'file-body';
    view.prepend(body);
  }
  body.innerHTML = fileHeader(id, modal, Boolean(onAction)) + `
    <div class="source-pages has-pages" tabindex="0">${sourceBody(id, target)}</div>
    <output></output>`;
  if (modal) {
    view.querySelector('.file-close').onclick = () => view.close();
    if (onAction) setupFileActions(view, id, onAction);
    if (!view.open) view.showModal();
  }
  const area = view.querySelector('.source-pages');
  const top = area.getBoundingClientRect().top;
  const mark = area.querySelector('mark');
  const sheet = area.querySelector('[data-result-target]') || mark?.closest('article');
  if (sheet) area.scrollTop = Math.max(0, sheet.getBoundingClientRect().top - top - 24,
    mark ? mark.getBoundingClientRect().top - top - area.clientHeight * 0.46 : 0);
  const count = view.querySelector('output');
  const update = () => {
    const middle = area.getBoundingClientRect().top + area.clientHeight / 2;
    const i = Array.from(area.children).findIndex(sheet => sheet.getBoundingClientRect().bottom >= middle);
    area.dataset.page = i < 0 ? pages.length : i + 1;
    count.textContent = area.dataset.page + ' из ' + pages.length;
  };
  area.onscroll = update;
  update();
}

export function openSource(link, trigger, host, onAction) {
  const id = link.dataset.materialPreview;
  if (!isKnowledgeFile(id)) return null;
  const url = new URL(link.href || materialUrl(id), location.href);
  const current = link.closest('dialog.source-viewer');
  if (current) {
    const changed = current.dataset.file !== id;
    if (changed || url.hash || link.classList.contains('material-card')) render(current, url, onAction);
    if (changed) onAction(current, id, 'ask');
    if (current.querySelector('.file-body').offsetWidth < 450 || matchMedia('(max-width: 800px)').matches) {
      current.querySelector('[data-action="fold-file"]')?.click();
    }
    current.querySelector('.source-pages').focus({preventScroll:true});
    return current;
  }
  const dialog = document.createElement('dialog');
  dialog.className = 'source-viewer';
  dialog.setAttribute('aria-label', 'Предпросмотр материала');
  host.append(dialog);
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  dialog.onclose = () => {
    dialog.remove();
    trigger?.focus({ preventScroll: true });
  };
  render(dialog, url, onAction);
  return dialog;
}

export function showMaterialPage() {
  const url = new URL(location.href);
  const id = url.searchParams.get('id');
  // Старые ссылки из переписки тоже ведут на страницу материала.
  if (Object.hasOwn(materials, id) && !isKnowledgeFile(id)) {
    location.replace(url.hash ? sourceUrl(id, url.hash === '#missing' ? 2 : undefined) : materialUrl(id));
    return;
  }
  render(document.querySelector('main'), url);
}
