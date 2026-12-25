import { setupSidebar } from './sidebar.js?v=tutor-1';
import { setupTeam } from './team.js?v=menu-1';
import { searchDraft, isKnowledgeFile, requests, isPlayer, blocked, feedback } from './pages.js?v=tutor-1';
import { contextIcons, contextExamples, contextDraft, enterPage, removeContext, resolveLink, userTurn } from './context.js?v=tutor-1';
import { setupComposer } from './composer.js?v=entries-1';
import { attachScrollbar } from './chat-scrollbar.js';
import { setFilePanel } from './source-viewer.js?v=targets-1';
import { setupSources } from './source-popovers.js?v=targets-1';
import { scenarioPages, adjacentPage, entryPage, adjacentDemo, demoGroups, demos, getDemoGroup } from './demo-scenarios.js?v=tutor-1';
import { searchReply, limitedReply, loadingStatus, answerSources, adaptationPrompts, exercise, feedbackFor, intentFor, materials, prompts, returnsSearchReply } from './model.js?v=tutor-1';
import { panel, shell } from './views.js?v=tutor-1';
import { showSearchWhenReady } from './search-wait.js';
import { normalizeSearchQuery } from './search-query.js';

const pageField = document.querySelector('#demo-page');
const app = document.querySelector('#app');
const initialUrl = new URL(location.href);
const legacyScenario = initialUrl.searchParams.get('scenario');
const redirects = new Map([
  ['course', 'tutor-start'],
  ['practice', 'tutor-start'],
  ['video', 'context-description'],
  ['scorm', 'context-description'],
  ['without-adaptation', 'general'],
  ['context', 'context-article'],
  ['context-remove', 'context-switch'],
  ['context-scroll', 'context-switch'],
  ['context-long', 'context-history'],
  ['context-sources', 'answer'],
  ['answer-many', 'answer'],
  ['home-search', 'home-icon'],
  ['home-ask', 'home-icon']
]);
if (redirects.has(legacyScenario)) {
  initialUrl.searchParams.set('scenario', redirects.get(legacyScenario));
  if (legacyScenario === 'scorm') initialUrl.searchParams.set('screen', 'scorm');
  if (legacyScenario === 'context-scroll') initialUrl.searchParams.set('draft', 'long');
  if (legacyScenario === 'context-long') initialUrl.searchParams.set('message', 'long');
  if (legacyScenario === 'context-sources') initialUrl.searchParams.set('screen', 'course');
  history.replaceState(history.state, '', initialUrl);
}
let params = new URLSearchParams(location.search);
const searchLatency = new Map([['fast', 250], ['slow', 2500]]).get(params.get('speed')) ?? 720;
const screens = ['home', 'team', 'adaptation', 'track', 'catalog', 'library', ...Object.keys(materials)];
const requestedPage = location.hash.slice(1) || params.get('screen');
const previewFile = isKnowledgeFile(requestedPage) ? requestedPage : null;
const initialPage = previewFile ? 'library' : params.get('screen');
const presentedReplies = new WeakSet();
const state = {
  page: screens.includes(initialPage) ? initialPage : 'home',
  catalog: {}, filtered: false, tab: 0,
  open: false, source: false, draft: '', query: '', request: null, chat: null, opener: null,
  failNext: params.get('scenario') === 'retry'
};

let fileChat;
setupSources(app, openFileChat);
setupSidebar(app, () => state.page);
setupTeam(app);

let scrollObserver, disposeScrollbar, disposeComposer;
function attachScrollButton(conversation) {
  const thread = conversation.querySelector('.conversation');
  if (!thread) return;
  const footer = conversation.nextElementSibling;
  footer.insertAdjacentHTML('afterbegin', '<button type="button" class="scroll-button" aria-label="К последнему сообщению" hidden></button>');
  const button = footer.querySelector('.scroll-button');
  const update = () => {
    button.hidden = conversation.scrollHeight - conversation.clientHeight - conversation.scrollTop < 3;
  };
  button.onclick = () => {
    conversation.focus({ preventScroll: true });
    conversation.scrollTop = conversation.scrollHeight;
    update();
  };
  conversation.addEventListener('scroll', update, { passive: true });
  scrollObserver = new ResizeObserver(update);
  scrollObserver.observe(thread);
  scrollObserver.observe(conversation);
  update();
}

const pageSteps = [[document.querySelector('#page-back'), -1], [document.querySelector('#page-next'), 1]];
const pageNames = {
  home:'Главная', track:'Моё обучение', catalog:'Каталог обучения', library:'База знаний',
  course:'Курс', program:'Программа'
};
const currentDemo = () => params.get('scenario') || 'home-icon';

function syncPages() {
  const id = currentDemo();
  const pages = scenarioPages(id);
  const hidden = !pages.includes(state.page);
  document.querySelector('#page-control').hidden = hidden;
  if (pageField.dataset.scenario !== id) {
    pageField.dataset.scenario = id;
    pageField.replaceChildren(...pages.map(key => new Option(
      pageNames[key] || materials[key].type + ' · ' + materials[key].title, key
    )));
  }
  pageField.value = state.page;
  for (const [step, direction] of pageSteps) {
    step.hidden = hidden;
    step.disabled = !adjacentPage(id, state.page, direction);
  }
}

let renderedPage;
function render({ resetChat = false, focus = false, scroll = false, target, animateReply = false } = {}) {
  scrollObserver?.disconnect();
  disposeScrollbar?.();
  disposeComposer?.();
  syncPages();
  const previousConversation = document.querySelector('#chat-scroll');
  const previousScroll = resetChat ? 0 : previousConversation?.scrollTop ?? state.chat?.scroll ?? 0;
  const samePage = renderedPage === state.page;
  const previousGroups = samePage && focus && !resetChat ? Array.from(app.querySelectorAll('.prompt-group'), group => group.open) : [];
  const reveal = new Set();
  const active = state.open || Boolean(fileChat);
  if (active) {
    for (const message of state.chat.messages) {
      if (message.role !== 'assistant' || message.loading) continue;
      if (animateReply && !presentedReplies.has(message)) reveal.add(message);
      presentedReplies.add(message);
    }
  }
  const chatPanel = active ? panel(state.chat, {
    inFile: Boolean(fileChat), quickFileAction: fileChat?.quick,
    draft: state.draft, pending: Boolean(state.request), entering: !previousConversation, reveal
  }) : null;
  const currentPanel = app.querySelector('#assistant-panel');
  const layout = app.querySelector('.layout');
  if (fileChat) {
    currentPanel?.remove();
    fileChat.dialog.insertAdjacentHTML('beforeend', chatPanel);
  } else if (samePage && layout && Boolean(currentPanel) !== Boolean(chatPanel) && !state.source) {
    layout.classList.toggle('panel-open', state.open);
    layout.querySelector('.ai-trigger')?.setAttribute('aria-expanded', String(state.open));
    if (chatPanel) layout.insertAdjacentHTML('beforeend', chatPanel);
    else currentPanel.remove();
  } else if (chatPanel && currentPanel && samePage) {
    currentPanel.outerHTML = chatPanel;
  } else {
    const menu = samePage && app.querySelector('.sidebar');
    app.innerHTML = shell(state.page, {
      slim:app.classList.contains('slim'),
      fromList: state.originList?.page, catalog: state.catalog, filtered: state.filtered, tab: state.tab, sort: state.sort, list: state.list,
      unassigned: params.get('scenario') === 'entry-empty' && state.page === 'track',
      panel: chatPanel, query: state.query, source: state.source, hasChat: Boolean(state.chat)
    });
    if (menu) app.querySelector('.sidebar').replaceWith(menu);
    if (state.source && !samePage) {
      const target = state.source === 'result-fragment' ? '[data-result-target]' : 'mark';
      app.querySelector(target)?.scrollIntoView({ block: 'center' });
    }
    renderedPage = state.page;
  }
  app.querySelectorAll('.prompt-group').forEach((group, index) => {
    if (previousGroups.length) group.open = previousGroups[index];
  });
  const conversation = document.querySelector('#chat-scroll');
  if (conversation) {
    disposeComposer = setupComposer(conversation, state.draft);
    conversation.scrollTop = scroll ? conversation.scrollHeight : previousScroll;
    const latest = scroll && conversation.querySelector('.turn:last-child');
    if (latest) {
      const offset = latest.getBoundingClientRect().top - conversation.getBoundingClientRect().top;
      if (offset < 0) conversation.scrollTop += offset - 12;
    }
    attachScrollButton(conversation);
    disposeScrollbar = attachScrollbar(conversation);
  }
  if (target) document.querySelector(target)?.focus({ preventScroll: true });
  if (focus) document.querySelector('#composer-input')?.focus({ preventScroll: true });
}

function updateHistory(push = false) {
  const url = new URL(location.href);
  url.hash = state.source || (state.page === 'home' ? '' : state.page);
  if (push) url.searchParams.set('screen',state.page);
  history[push ? 'pushState' : 'replaceState']({ page: state.page, source: state.source, open: state.open }, '', url);
}

function resetCollection(page) {
  const empty = params.get('scenario') === 'entry-search';
  state.tab = 0;
  state.query = empty && ['track','catalog','library'].includes(page) ? 'возврат без чека' : '';
  state.filtered = empty && page === 'track';
  state.catalog = {};
}

function showPage(page, fromCard = false) {
  if (!screens.includes(page)) return;
  if (state.open) state.chat.scroll = document.querySelector('#chat-scroll').scrollTop;
  if (state.chat && page !== state.page && !blocked(page)) enterPage(state.chat, page);
  if (blocked(page) || (isPlayer(page) && page !== state.page && getDemoGroup(params.get('scenario')).id !== 'context')) state.open = false;
  const { query, filtered, tab, catalog } = state;
  const previousList = state.originList;
  state.originList = fromCard ? { page:state.page, query, filtered, tab, catalog } : null;
  state.page = page;
  resetCollection(page);
  if (page === previousList?.page) Object.assign(state, previousList);
  state.source = false;
  updateHistory(true);
  render({focus:state.open});
  app.scrollTop = 0;
  window.scrollTo(0, 0);
}

function openEntry(mode, context = null, draft = '', welcomeGroup, demoId, immediate = false) {
  state.request = null;
  state.chat = { mode, context, welcomeGroup, hasAdaptation: mode === 'adaptation', studied: new Set(), messages: [], pending: null, attempt: 0, scroll: 0, topic: 'returns', adaptationRole: params.get('role') || 'employee' };
  state.open = true;
  state.source = false;
  if (state.page !== 'home') enterPage(state.chat, state.page);
  if (Object.hasOwn(contextExamples, demoId)) contextExamples[demoId](state.chat, params.get('message') === 'long');
  state.draft = draft;
  updateHistory();
  if (!immediate) render({ resetChat: true, focus: true });
}

// У файла и страницы один диалог. Место панели на странице сохраняем до закрытия PDF.
function openFileChat(dialog, id, action, label) {
  if (!fileChat) {
    const wasOpen = state.open;
    if (!state.chat) {
      openEntry('general', null, '', undefined, undefined, true);
      state.open = wasOpen;
      updateHistory();
    }
    const { context, pageMaterial, welcomeGroup, removed } = state.chat;
    const slot = document.createComment('page chat');
    app.querySelector('#assistant-panel')?.before(slot);
    fileChat = {
      dialog, slot, previous: { context, pageMaterial, welcomeGroup, removed },
      startCount: state.chat.messages.length, startScroll: app.querySelector('#chat-scroll')?.scrollTop
    };
    dialog.addEventListener('close', restorePageChat, { once: true });
  }
  const changed = state.chat.context !== id;
  state.chat.removed = null;
  enterPage(state.chat, id);
  fileChat.quick = action !== 'ask' && !state.request;
  setFilePanel(dialog, true);
  if (!fileChat.quick) {
    render({ focus: true, scroll: changed || fileChat.waiting });
    if (fileChat.scroll != null && !fileChat.waiting && !changed) {
      dialog.querySelector('#chat-scroll').scrollTop = fileChat.scroll;
    }
  } else {
    submit(label, action, true);
  }
  fileChat.waiting = false;
  fileChat.scroll = null;
}

function restorePageChat() {
  const { dialog, slot, previous, startCount, startScroll } = fileChat;
  fileChat = null;
  Object.assign(state.chat, previous);
  const panel = dialog.querySelector('#assistant-panel');
  if (slot.isConnected) {
    const changed = startCount !== state.chat.messages.length;
    slot.replaceWith(panel);
    render({ focus:true, scroll:changed });
    if (!changed) app.querySelector('#chat-scroll').scrollTop = startScroll;
  } else {
    scrollObserver?.disconnect();
    disposeScrollbar?.();
    disposeComposer?.();
  }
}

function say(text, other = {}) {
  state.chat.messages.push({ role: 'assistant', text, ...other });
}

function user(text) {
  state.chat.messages.push(userTurn(state.chat, text));
}

function syncFileActions() {
  for (const button of app.querySelectorAll('[data-file-action]:not([data-file-action="ask"])')) {
    button.disabled = Boolean(state.request);
  }
}

function showReply() {
  syncFileActions();
  if (fileChat && !fileChat.dialog.classList.contains('with-chat')) {
    fileChat.waiting = true;
    return;
  }
  if (!state.open && !fileChat) return;
  render({ scroll: true, focus: true, animateReply: true });
  const message = state.chat.messages.at(-1);
  document.querySelector('#announce').textContent = message ? [message.title, message.text, ...(message.steps || [])].filter(Boolean).join('. ') : '';
}

function practiceQuestion() {
  const chat = state.chat;
  if (chat.topic === 'feedback') return chat.attempt === 1
    ? 'Коллега прислал отчёт без итоговой суммы. Как скажешь ему об этом без оценки личности?'
    : 'Коллега несколько раз перебил тебя на встрече. Как обсудишь с ним ситуацию и следующий шаг?';
  if (chat.topic === 'inventory') return 'По ведомости в магазине 12 коробок, при пересчёте вы нашли 10. Что вы запишете в ведомости и кому сообщите о расхождении?';
  if (chat.topic === 'client') return chat.attempt === 1
    ? 'Клиент сказал «Я подумаю» и собирается уйти. Какой вопрос вы зададите, чтобы понять причину?'
    : 'Клиент ответил «Для меня это дорого». Что вы уточните в следующем вопросе?';
  return chat.attempt === 1 ? exercise.question : exercise.next;
}

function beginPractice(material = state.chat.context) {
  const chat = state.chat;
  chat.pending = 'exercise';
  if (chat.attempt === 0) {
    chat.exerciseSource = chat.topic === 'feedback' ? material : chat.topic === 'client' ? 'followup' : ['inventory', 'article', 'coursefile', 'kbfile', 'pdf'].includes(material) ? material : 'lesson';
  }
  chat.attempt += 1;
  say(practiceQuestion(), { title: chat.attempt === 1 ? 'Тренировка' : 'Тренировка · Попытка ' + chat.attempt });
}

function documentsSummary(material) {
  if (!['lesson','article','longArticle','rules','inventory'].includes(material)) return {};
  const steps = material === 'inventory' ? ['Пересчитайте товары.', 'Сравните с ведомостью.', 'Сообщите о расхождениях руководителю смены.']
    : ['Уточните дату покупки и найдите её в журнале продаж.', 'Сверьте сумму и товары в чеке.', 'Отметьте товары для возврата и проверьте итоговую сумму.'];
  return {steps, ids:[material], citations:[]};
}

function answerTutor(kind, material, text) {
  if (!material) {
    say('Что хотите разобрать? Укажите тему или пришлите фрагмент материала.');
    return;
  }
  state.chat.studied.add(material);
  if (feedback.includes(material) || material === 'feedbackCourse') {
    if (kind === 'summary' && material === 'feedback') {
      say('', {steps: [
        'Выбери цель разговора. Поддерживающая обратная связь помогает закрепить успех, корректирующая — изменить действие, развивающая — выбрать следующий шаг.',
        'Опиши ситуацию, действие коллеги и его последствия. Говори о том, что заметил, без оценок личности.',
        'Спроси, как коллега видит ситуацию. Договоритесь, что каждый из вас сделает в следующий раз.'
      ]});
    } else if (kind === 'understand') {
      say('У каждого типа своя цель. Представь, что коллега прислал отчёт.', {steps: [
        'Поддерживающая помогает закрепить удачное действие. «Ты вынес итоги в начало, и мы сразу увидели главное».',
        'Корректирующая помогает исправить конкретный недочёт. «В таблице нет общей суммы. Добавишь её перед отправкой?»',
        'Развивающая помогает освоить новый приём. «Давай в следующем отчёте попробуем показать динамику на графике».'
      ]});
    } else if (kind === 'explain' && /наблюдени|оценк/i.test(text)) {
      say('Опиши то, что увидел или услышал. Представь, что эту ситуацию записала камера. Что было бы видно на записи?\n\n«Ты невнимательный» — оценка. «В отчёте нет итоговой суммы» — наблюдение. Во втором случае коллеге сразу понятно, что исправить.');
    } else if (kind === 'example' && /отч[её]т/i.test(text)) {
      say('В рабочем чате\n\n«Спасибо за отчёт! Не вижу общей суммы. Добавишь её в последнюю строку? Тогда я смогу сразу перенести итог в презентацию».\n\nНа встрече\n\n«Давай посмотрим на последнюю таблицу. Для презентации мне нужна общая сумма. Можешь добавить её внизу?»');
    } else {
      say(kind === 'example' ? '«На встрече ты показал расчёт на примере клиента. Команда сразу поняла, откуда взялась сумма». Это поддерживающая обратная связь.'
        : kind === 'summary' ? materials[material].description : 'Назови конкретный поступок, объясни, что из-за него произошло, и договорись с коллегой, что делать дальше.');
    }
    return;
  }
  if (kind === 'summary') {
    say(materials[material].description || materials.lesson.description, documentsSummary(material));
    return;
  }
  if (['negotiation', 'negotiationProgram'].includes(material)) {
    say(kind === 'example' ? 'Если клиент говорит «Я подумаю», спросите, что ему хотелось бы уточнить перед решением.' : 'Сначала узнайте, что важно клиенту. Затем предложите решение и договоритесь о следующем шаге.');
    return;
  }
  if (material === 'inventory') {
    say(kind === 'example' ? 'Если в ведомости 12 коробок, а на полке 10, зафиксируйте расхождение в 2 коробки.' : materials.inventory.description);
    return;
  }
  if (kind === 'example') {
    say('Покупатель помнит, что купил товар в субботу. Вы находите в кассе несколько покупок за этот день и уточняете сумму или товар.');
  } else if (['course', 'program'].includes(material)) {
    say('Начните с поиска покупки, затем сверьте сумму и состав чека. Для практики можно разобрать ситуацию, когда покупатель потерял чек.');
  } else {
    const explanation = {
      article: 'Откройте журнал продаж на кассе и найдите покупку. Отметьте товары, которые клиент хочет вернуть, и проверьте итоговую сумму.',
      coursefile: 'Сначала уточните дату покупки. Если клиент её не помнит, спросите, в какие дни он мог быть в магазине.',
      kbfile: 'Сначала спросите, когда покупатель был в магазине. Если он не помнит точную дату, уточните примерный период. Найдите покупку в журнале продаж и сверьте товар и сумму. Если запись не нашлась, позовите старшего кассира.',
      pdf: 'Найдите покупку по дате и сумме. Если совпало несколько чеков, уточните, что ещё купил клиент. Сверьте товары в чеке и проверьте сумму возврата с учётом скидок.'
    };
    say(explanation[material] || 'Спросите дату покупки и найдите запись в кассе. Если записей несколько, сверьте сумму или товар.');
  }
}

function reply(kind, text, material = state.chat.context) {
  const chat = state.chat;
  if (material === false) {
    say('Не удалось открыть материал по ссылке. Пришлите другую ссылку или опишите тему упражнения.');
    return;
  }
  if (['practice', 'explain', 'example'].includes(kind) &&
      (materials[material]?.type === 'Видео' || ['scorm', 'webinar', 'audio', 'survey', 'assignment', 'test', 'training'].includes(material))) {
    say('Мне недоступно содержимое этого материала. Пришлите нужный фрагмент или опишите, что хотите разобрать.');
    return;
  }
  switch (kind) {
    case 'results': {
      const result = searchReply(text, ['materials','context-search'].includes(params.get('scenario')) ? 'short' : 'all');
      say(result.text, result);
      break;
    }
    case 'refinement': {
      const result = returnsSearchReply(text);
      say(result.text, result);
      break;
    }
    case 'errorDemo':
      chat.retry = { kind: 'results', text: 'Найди материал по возвратам' };
      say('Поиск временно недоступен. Можно повторить запрос.', { title: 'Не удалось выполнить поиск', actions: [['Повторить запрос', 'retry']] });
      break;
    case 'answer':
      say('', {
        steps: [
          'Уточните у покупателя дату покупки.',
          'Найдите покупку в журнале продаж по дате. Если совпадений несколько, уточните сумму или название товара. Перед оформлением возврата сверьте данные покупки.',
          'Если покупку найти не удалось, обратитесь к старшему кассиру.'
        ],
        ...answerSources(params.get('scenario'))
      });
      break;
    case 'limited': {
      const result = limitedReply(text);
      say(result.text, result);
      break;
    }
    case 'empty':
      say('По этому запросу я не нашёл материалов. Попробуйте указать название, тему или рабочую ситуацию.', { title: 'Материалы не найдены', actions: [['Уточнить запрос', 'focus']] });
      break;
    case 'vague':
      say('Опишите ситуацию чуть подробнее. Что произошло и что вам нужно сделать?');
      break;
    case 'choose':
      chat.pending = 'choice';
      say('Чему вы хотите научиться? Напишите тему или выберите, что сейчас пригодится в работе.', {
        actions:[['Работать с возвратами','choose:returns'],['Вести переговоры','choose:sales'],['Давать обратную связь','choose:team']]
      });
      break;
    case 'choice': {
      chat.pending = null;
      const result = /обратн|фидбек/i.test(text) ? {text:'Начните с курса об обратной связи.', ids:['feedbackCourse']}
        : searchReply('Найди обучение по теме ' + text);
      say(result.text,result);
      break;
    }
    case 'goal':
      chat.pending = 'goal';
      say('Какой результат вам сейчас важнее: научиться выяснять причину отказа или подобрать ответ на уже известное возражение?', {
        actions: [['Выяснять причину отказа', 'goal:cause'], ['Отвечать на возражения', 'goal:response']]
      });
      break;
    case 'recommend':
      chat.pending = null;
      say(/возражен/.test(text) ? 'Начните с уточнения причины возражения. Затем попробуйте сформулировать ответ с учётом того, что важно клиенту.' : 'Начните с первого модуля программы, затем разберите примеры вопросов в статье.', { ids: ['negotiationProgram', 'followup'] });
      break;
    case 'summary':
    case 'understand':
    case 'explain':
    case 'example':
      answerTutor(kind, material, text);
      break;
    case 'practice':
      chat.attempt = 0;
      if (feedback.includes(material) || material === 'feedbackCourse') {
        chat.topic = 'feedback';
        beginPractice(material);
        break;
      }
      if (material === 'inventory') {
        chat.topic = 'inventory';
        beginPractice(material);
        break;
      }
      if (/отказ|переговор/.test(text.toLowerCase()) || ['negotiation', 'negotiationProgram'].includes(material)) {
        chat.topic = 'client';
        beginPractice(material);
      } else if (material || /возврат|чек|касс/.test(text.toLowerCase())) {
        chat.topic = 'returns';
        beginPractice(material);
      } else {
        chat.pending = 'topic';
        say('Какую рабочую ситуацию хотите отработать? Например, возврат без чека или разговор после отказа клиента.');
      }
      break;
    case 'repeat':
      beginPractice();
      break;
    case 'practiceClient':
    case 'practiceReady':
      chat.topic = kind === 'practiceClient' ? 'client' : 'returns';
      beginPractice();
      break;
    case 'practiceUnsupported':
      say('Для этой темы у меня пока нет упражнения. Опишите ситуацию с возвратом или отказом клиента.');
      break;
    case 'hint':
      say(chat.topic === 'feedback' ? 'Сначала назови наблюдаемый факт. Затем объясни его влияние и предложи следующий шаг.' : chat.topic === 'inventory' ? 'Сравните фактический остаток с учётным.' : chat.topic === 'client' ? 'Попробуйте задать вопрос, на который клиент сможет ответить своими словами.' : chat.attempt === 1 ? exercise.hint : exercise.nextHint, { title: 'Подсказка' });
      say(practiceQuestion());
      break;
    case 'feedback': {
      chat.pending = 'review';
      say(feedbackFor(text, chat.attempt, chat.topic), { title: 'Разбор ответа', ids: [chat.exerciseSource], compact: true, sourceLabel: 'Открыть материал',
        actions: [['Попробовать ещё раз', 'repeat'], ['Завершить тренировку', 'finish']] });
      break;
    }
    case 'adaptation':
      if (!chat.hasAdaptation) {
        say('Сейчас у вас нет активного плана адаптации.');
        break;
      }
      say(chat.adaptationRole === 'manager'
        ? 'Выберите сотрудника, чтобы обсудить его план адаптации.'
        : 'Какой шаг плана хотите разобрать? Напишите название задачи или что сейчас вызывает вопрос.');
      break;
  }
}

async function requestReply(kind, text, material = state.chat.context) {
  if (state.request) return;
  const chat = state.chat;
  const request = { kind, text, material };
  state.request = request;
  const loading = loadingStatus(kind, { ...chat, context: material }, text);
  showReply();
  const result = new Promise(resolve => setTimeout(resolve, searchLatency));
  await showSearchWhenReady(result, () => {
    if (state.request !== request) return;
    chat.messages.push(loading);
    showReply();
  });
  if (state.request !== request) return;
  state.request = null;
  const loadingIndex = chat.messages.indexOf(loading);
  if (loadingIndex !== -1) chat.messages.splice(loadingIndex, 1);
  if (state.failNext) {
    state.failNext = false;
    chat.retry = request;
    say('Поиск временно недоступен. Можно повторить запрос.', { title: 'Не удалось выполнить поиск', actions: [['Повторить запрос', 'retry']] });
  } else {
    chat.retry = null;
    reply(kind, text, request.material);
  }
  showReply();
}

function refineSearch(message, option, text) {
  message.clarified = true;
  message.expanded = false;
  user(text);
  state.draft = '';
  requestReply('refinement', option);
}

function submit(value, forced, keepDraft = false) {
  if (state.request || !value.trim()) return;
  const chat = state.chat;
  const text = value.trim();
  const query = !forced && !chat.pending && ['search', 'general'].includes(chat.mode)
    ? normalizeSearchQuery(text) : text;
  const previous = chat.messages.at(-1);
  if (!forced && previous?.clarification && !previous.clarified) {
    const choice = previous.clarification.find(([, label]) => label.toLowerCase() === text.toLowerCase());
    if (choice) {
      refineSearch(previous, choice[0], text);
      return;
    }
  }
  const link = resolveLink(text, location.href);
  const material = link ?? chat.context;
  const followUp = /а если чека нет/i.test(text) && chat.messages.some(turn => turn.steps || /возврат/i.test(turn.text));
  const linkIntent = link === undefined ? null : /упражнен|потренир/i.test(text) ? 'practice' : 'explain';
  const fileQuestion = isKnowledgeFile(material) && !chat.pending &&
    /^(как|что|где|зачем|когда|почему|чем|расскажи|уточни|а если)/i.test(text);
  const kind = forced || linkIntent || (fileQuestion ? 'explain' :
    chat.pending === 'choice' ? 'choice' : followUp ? 'answer' : intentFor(query, chat.mode, chat.pending, material));
  if (['adaptation', 'results', 'summary', 'explain', 'understand', 'example', 'practice', 'answer'].includes(kind)) chat.pending = null;
  user(text);
  if (!keepDraft) state.draft = '';
  if (kind === 'adaptation') {
    reply(kind, text, material);
    showReply();
    return;
  }
  requestReply(kind, query, material);
}

function setDraft(value) {
  state.draft = value;
  render({ focus: true });
  const field = document.querySelector('#composer-input');
  field.setSelectionRange(value.length, value.length);
}

app.addEventListener('click', event => {
  if (event.target.closest('.file-ai')) syncFileActions();
  const control = event.target.closest('[data-action]');
  if (!control) return;
  if (control.hasAttribute('data-material-preview')) return;
  const [action, detail, option] = control.dataset.action.split(':');
  const message = state.chat?.messages[Number(detail)];
  if (!state.open && (action === 'entry' || action === 'return' || action === 'ask')) {
    const region = control.closest('.widget-top') ? '.widget-top ' : '';
    state.opener = region + '[data-action="' + control.dataset.action + '"]';
  }
  if (state.request && ['repeat', 'finish'].includes(action)) return;
  switch (action) {
    case 'more-tabs': {
      const expanded = control.parentElement.classList.toggle('expanded');
      control.setAttribute('aria-expanded', String(expanded));
      control.textContent = expanded ? 'Свернуть' : 'Еще';
      break;
    }
    case 'show-results':
      if (!message?.clarification || message.expanded) break;
      message.expanded = true;
      render({ target: '#reply-' + detail + ' .result:nth-child(4) a' });
      break;
    case 'refine': {
      if (state.request || !message?.clarification || message.clarified) break;
      const choice = message.clarification.find(([key]) => key === option);
      if (!choice) break;
      refineSearch(message, option, choice[1]);
      break;
    }
    case 'copy': {
      if (message?.role !== 'assistant') break;
      const text = [message.title, message.text, ...(message.steps || []).map((step, i) => (i + 1) + '. ' + step)].filter(Boolean).join('\n');
      navigator.clipboard.writeText(text).then(() => {
        if (state.chat?.messages[Number(detail)] !== message) return;
        message.copied = true;
        render({ target: '[data-action="copy:' + detail + '"]' });
        document.querySelector('#announce').textContent = 'Ответ скопирован';
      }).catch(() => { document.querySelector('#announce').textContent = 'Не удалось скопировать ответ'; });
      break;
    }
    case 'like':
    case 'dislike':
      if (message?.role !== 'assistant') break;
      message.rating = message.rating === action ? null : action;
      render({ target: '[data-action="' + action + ':' + detail + '"]' });
      break;
    case 'page': showPage(detail, control.matches('.collection .learning-card')); break;
    case 'reset-filters':
    case 'remove-filter':
      if (action === 'reset-filters') {
        state.catalog.kind = [];
        state.catalog.category = [];
      } else state.catalog[detail].splice(Number(option), 1);
      renderedPage = null;
      render();
      break;
    case 'filter':
    case 'layout':
    case 'sort':
    case 'tab':
      if (action === 'filter') state.filtered = !state.filtered;
      if (action === 'layout') state.list = !state.list;
      if (action === 'sort') state.sort = !state.sort;
      if (action === 'tab') state.tab = Number(detail);
      renderedPage = null;
      render();
      break;
    case 'favorite':
      control.setAttribute('aria-pressed',String(control.getAttribute('aria-pressed') !== 'true'));
      break;
    case 'share':
      navigator.clipboard.writeText(new URL('?screen='+state.page,location.href).href).then(() => {
        control.title = 'Ссылка скопирована';
      }).catch(() => { control.title = 'Не удалось скопировать ссылку'; });
      break;
    case 'choose':
      submit(control.textContent.trim(), 'choice');
      break;
    case 'ask':
    case 'return':
    case 'entry': {
      if (detail === 'new') { openEntry('general'); break; }
      if (detail === 'general' && state.open) {
        document.querySelector('[data-action="close"]').click();
        break;
      }
      if (detail === 'query') {
        const search = app.querySelector('#local-search');
        if (search && search.elements.query.value.trim() !== state.query) {
          search.requestSubmit();
          if (!app.querySelector('[data-action="entry:query"]')) break;
        }
      }
      const immediate = action === 'ask' || detail === 'recommend';
      if (immediate && state.request) break;
      if (!state.chat) {
        openEntry('general', null, '', undefined, undefined, immediate);
        if (!immediate && detail !== 'query') break;
      }
      if (action === 'ask') {
        state.chat.removed = null;
        enterPage(state.chat, state.page);
      }
      state.open = true;
      updateHistory();
      if (immediate) {
        const [text,kind] = detail === 'recommend' ? ['Подбери мне обучение','choose'] : [requests[detail][1],detail];
        submit(text,kind);
      } else {
        if (detail === 'query') {
          const suggestion = searchDraft(state.query, state.catalog);
          if (state.chat.suggestion !== suggestion || !state.draft) state.draft = suggestion;
          state.chat.suggestion = suggestion;
        }
        render({ focus:true });
      }
      break;
    }
    case 'mode': openEntry(detail); break;
    case 'fold-file':
      fileChat.scroll = fileChat.dialog.querySelector('#chat-scroll').scrollTop;
      setFilePanel(fileChat.dialog, false);
      fileChat.dialog.querySelector('.file-ai').focus({ preventScroll:true });
      break;
    case 'close':
      state.chat.scroll = document.querySelector('#chat-scroll').scrollTop;
      state.open = false;
      updateHistory();
      render();
      const opener = state.opener && document.querySelector(state.opener);
      (opener || app.querySelector('.ai-trigger, .article-actions button'))?.focus({ preventScroll: true });
      break;
    case 'prompt': setDraft(prompts[detail]); break;
    case 'draft': {
      const drafts = { description: 'Найди материал по ', instruction: 'Найди инструкцию по ', learning: 'Найди обучение по ', collection: 'Собери материалы по теме ', plan: 'Помоги составить план действий по ' };
      setDraft(drafts[detail]);
      break;
    }
    case 'adapt': submit(adaptationPrompts[detail], 'adaptation'); break;
    case 'clear-query': renderedPage = null; state.query = ''; render({ target: '#local-search input' }); break;
    case 'toggle-user': {
      const text = document.getElementById('user-' + detail);
      message.expanded = !message.expanded;
      text.classList.toggle('collapsed', !message.expanded);
      control.setAttribute('aria-expanded', String(message.expanded));
      control.firstChild.textContent = message.expanded ? 'Свернуть' : 'Развернуть';
      if (!message.expanded) control.scrollIntoView({ block: 'nearest' });
      break;
    }
    case 'remove-context': {
      removeContext(state.chat);
      control.closest('.context-chip').remove();
      document.querySelector('#composer-input').focus({ preventScroll: true });
      break;
    }
    case 'quick': submit({ explain: 'Объясни проще', example: 'Покажи рабочий пример', practice: 'Дай упражнение' }[detail], detail); break;
    case 'goal': submit(detail === 'cause' ? 'Хочу научиться выяснять причину отказа' : 'Хочу лучше отвечать на возражения', 'recommend'); break;
    case 'repeat': requestReply('repeat', ''); break;
    case 'finish':
      state.chat.pending = null;
      say('Тренировка завершена. Разбор останется в диалоге.');
      showReply();
      break;
    case 'retry':
      if (state.chat.retry && !state.request) requestReply(state.chat.retry.kind, state.chat.retry.text, state.chat.retry.material);
      break;
    case 'focus': document.querySelector('#composer-input')?.focus(); break;
  }
});

app.addEventListener('change', event => {
  const key = event.target.dataset.sort;
  if (!key) return;
  state.catalog[key] = event.target.value;
  renderedPage = null;
  render({ target:'[data-sort="' + key + '"]' });
});

function dismissFilter() {
  const menu = app.querySelector('.catalog details[open]');
  if (!menu) return;
  menu.querySelector('form').reset();
  menu.open = false;
}
document.addEventListener('click', event => {
  if (!event.target.closest('.catalog details[open]')) dismissFilter();
});
app.addEventListener('toggle', event => {
  if (event.target.matches('.catalog details:not([open])')) event.target.querySelector('form').reset();
}, true);

let searchTimer;
app.addEventListener('input', event => {
  if (event.target.matches('#local-search input') && !event.isComposing) {
    clearTimeout(searchTimer);
    const field = event.target;
    searchTimer = setTimeout(() => {
      if (field.isConnected && document.activeElement === field) field.form.requestSubmit();
    }, 350);
    return;
  }
  if (event.target.id !== 'composer-input') return;
  state.draft = event.target.value;
});
app.addEventListener('keydown', event => {
  if (event.target.id === 'composer-input' && event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    submit(state.draft);
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && app.querySelector('.catalog details[open]') && !document.querySelector('dialog[open]')) {
    dismissFilter();
    return;
  }
  if (event.key === 'Escape' && state.open && !document.querySelector('dialog[open]') && !event.defaultPrevented) document.querySelector('[data-action="close"]').click();
});
app.addEventListener('submit', event => {
  event.preventDefault();
  if (event.target.id === 'chat-form') submit(state.draft);
  if (event.target.dataset.filter) {
    const key = event.target.dataset.filter;
    state.catalog[key] = new FormData(event.target).getAll('values');
    renderedPage = null;
    render({ target:'.catalog details:has([data-filter="' + key + '"]) summary' });
  }
  if (event.target.id === 'local-search') {
    clearTimeout(searchTimer);
    const field = event.target.elements.query;
    const {value, selectionStart, selectionEnd} = field;
    const query = value.trim();
    if (['article','inventory','rules','longArticle'].includes(state.page)) showPage('library');
    renderedPage = null;
    state.query = query;
    render({ target: '#local-search input' });
    const input = app.querySelector('#local-search input');
    input.value = value;
    input.setSelectionRange(selectionStart, selectionEnd);
  }
});
window.addEventListener('popstate', event => {
  if (!event.state || !screens.includes(event.state.page)) return;
  const previous = params.get('scenario');
  params = new URLSearchParams(location.search);
  syncDevice();
  const scenario = params.get('scenario');
  if (previous !== scenario) {
    syncToolbar(scenario);
    state.chat = null;
    state.request = null;
    state.failNext = false;
    if (Object.hasOwn(demos, scenario)) {
      state.page = event.state.page;
      startDemo(scenario);
      if (event.state.open && !event.state.source) return;
    }
  }
  if (state.chat && !blocked(event.state.page) && event.state.page !== state.page) enterPage(state.chat, event.state.page);
  state.page = event.state.page;
  state.source = event.state.source;
  resetCollection(state.page);
  state.open = Boolean(event.state.open && state.chat && !blocked(state.page));
  if (previous !== scenario) updateHistory();
  render({focus:state.open});
});

// Снимок хранится в текущей вкладке и используется только при её обновлении.
const snapshotKey = 'skillaz-ai-preview:reload';
function restoreChat() {
  try {
    const saved = sessionStorage.getItem(snapshotKey);
    sessionStorage.removeItem(snapshotKey);
    if (!saved || performance.getEntriesByType('navigation')[0]?.type !== 'reload') return;
    const snapshot = JSON.parse(saved);
    if (snapshot.url !== location.href) return;
    snapshot.chat.studied = new Set(snapshot.chat.studied);
    return snapshot;
  } catch (error) {
    console.warn('Не удалось восстановить диалог', error);
  }
}
const restored = restoreChat();
window.addEventListener('pagehide', () => {
  if (!state.chat) return;
  const scroll = document.querySelector('#chat-scroll')?.scrollTop ?? state.chat.scroll;
  const chat = { ...state.chat, scroll, studied: [...state.chat.studied],
    messages: state.chat.messages.filter(message => !message.loading) };
  const { page, open, source, draft, request, query, catalog, filtered, tab, sort, list } = state;
  try {
    sessionStorage.setItem(snapshotKey, JSON.stringify({ url: location.href, chat, page, open, source, draft, request, query, catalog, filtered, tab, sort, list }));
  } catch (error) {
    console.warn('Не удалось сохранить диалог', error);
  }
});

const hashPage = location.hash.slice(1);
if (!previewFile && screens.includes(hashPage)) state.page = hashPage;
if (['result-fragment','source-fragment','source-missing'].includes(hashPage) && materials[state.page]) state.source = hashPage;
updateHistory();
render();

const scenario = params.get('scenario') || 'home-icon';
const sectionField = document.querySelector('#demo-section');
const scenarioField = document.querySelector('#demo-scenario');
const arrows = [[document.querySelector('#demo-back'), -1], [document.querySelector('#demo-next'), 1]];
for (const [button, direction] of arrows) {
  button.addEventListener('click', () => openDemo(adjacentDemo(scenarioField.value, direction)));
}
const mobile = document.querySelector('#device-mobile');
const desktop = document.querySelector('#device-desktop');
function syncDevice() {
  mobile.checked = params.get('device') === 'mobile';
  desktop.checked = !mobile.checked;
}
for (const control of [desktop, mobile]) {
  control.addEventListener('change', () => {
    const url = new URL(location.href);
    if (control === mobile) url.searchParams.set('device', 'mobile');
    else url.searchParams.delete('device');
    params = url.searchParams;
    history.replaceState(history.state, '', url);
    syncDevice();
    app.scrollTop = 0;
    window.scrollTo?.(0, 0);
  });
}
syncDevice();
const toolbarGroups = demoGroups.filter(group => !group.hidden);
sectionField.replaceChildren(...toolbarGroups.map(group => new Option(group.label, group.id)));

function syncToolbar(id) {
  if (id === 'adaptation-start') id = 'general';
  const owner = getDemoGroup(id);
  const group = owner.hidden ? getDemoGroup('general') : owner;
  sectionField.value = group.id;
  const options = group.scenarios.map(([key, label]) => new Option(label, key));
  const selected = options.some(option => option.value === id);
  if (!selected) options.unshift(new Option('Выбрать сценарий', ''));
  scenarioField.replaceChildren(...options);
  scenarioField.value = selected ? id : '';
  for (const [button, direction] of arrows) {
    button.disabled = !adjacentDemo(scenarioField.value, direction);
  }
}

function startDemo(id) {
  app.scrollTop = 0;
  state.failNext = id === 'retry';
  state.opener = null;
  state.originList = null;
  renderedPage = null;
  state.sort = state.list = false;
  document.querySelector('#announce').textContent = '';
  const [mode, question, context, welcomeGroup] = demos[id];
  if (mode === 'home') {
    const requested = location.hash.slice(1) || params.get('screen');
    state.page = entryPage(id, requested);
    if (requested && requested !== state.page) {
      const url = new URL(location.href);
      url.searchParams.set('screen', state.page);
      params = url.searchParams;
      history.replaceState(history.state, '', url);
    }
    resetCollection(state.page);
    Object.assign(state, { open: false, source: false, chat: null, request: null, draft: '' });
    updateHistory();
    render();
    window.scrollTo?.(0, 0);
    return;
  }
  const explicit = params.get('screen');
  if (scenarioPages(id).includes(explicit)) state.page = explicit;
  else if (id === 'context-description' && explicit === 'scorm') state.page = explicit;
  else if (context) state.page = context;
  else if (screens.includes(params.get('screen'))) state.page = params.get('screen');
  if (id === 'context-article' && Object.hasOwn(contextIcons, params.get('screen'))) state.page = params.get('screen');
  if (isKnowledgeFile(state.page)) state.page = 'library';
  if (blocked(state.page)) {
    Object.assign(state,{open:false,chat:null,request:null});
    updateHistory();
    render();
    return;
  }
  if (id === 'context-history' && params.get('message') === 'long') state.page = 'longArticle';
  openEntry(mode, context, contextDraft(id, location.href), welcomeGroup, id);
  if (question) submit(question);
}

function openDemo(id) {
  if (!Object.hasOwn(demos, id)) return;
  const url = new URL(location.href);
  url.hash = '';
  for (const key of ['screen', 'draft', 'message']) url.searchParams.delete(key);
  url.searchParams.set('scenario', id);
  params = url.searchParams;
  state.page = 'home';
  state.query = '';
  state.catalog = {};
  history.pushState({ page: state.page, source: false, open: true }, '', url);
  syncToolbar(id);
  startDemo(id);
}

sectionField.addEventListener('change', () => {
  const group = toolbarGroups.find(item => item.id === sectionField.value);
  if (group) openDemo(group.scenarios[0][0]);
});
scenarioField.addEventListener('change', () => openDemo(scenarioField.value));
for (const [step, direction] of pageSteps) {
  step.addEventListener('click', () => showPage(adjacentPage(currentDemo(), state.page, direction)));
}
pageField.addEventListener('change', () => showPage(pageField.value));
syncToolbar(scenario);
if (restored && !isKnowledgeFile(restored.page)) {
  const {chat, draft, open, source, page, query = '', catalog = {}, filtered, tab, sort, list} = restored;
  Object.assign(state, {chat, draft, open: open && !blocked(page), source, page, query, catalog, filtered, tab, sort, list});
  renderedPage = null;
  updateHistory();
  render({focus:state.open});
  if (restored.request) requestReply(restored.request.kind, restored.request.text, restored.request.material);
} else if (params.has('scenario') && Object.hasOwn(demos, scenario)) startDemo(scenario);
if (previewFile && state.page === 'library') {
  app.querySelector('.knowledge article [data-material-preview="' + previewFile + '"]')?.click();
}
