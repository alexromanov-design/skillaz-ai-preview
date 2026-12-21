import { contextIcons, contextExamples, contextDraft, enterPage, removeContext, resolveLink, userTurn } from './context.js?v=context-2';
import { setupComposer } from './composer.js?v=context-2';
import { attachScrollbar } from './chat-scrollbar.js';
import { setupSources } from './source-popovers.js?v=context-2';
import { adjacentDemo, demoGroups, demos, getDemoGroup } from './demo-scenarios.js?v=context-2';
import { searchReply, limitedReply, loadingStatus, answerSources, adaptationPrompts, exercise, feedbackFor, intentFor, materials, prompts, returnsSearchReply } from './model.js?v=context-2';
import { panel, shell } from './views.js?v=context-2';
import { showSearchWhenReady } from './search-wait.js';
import { normalizeSearchQuery } from './search-query.js';

const pageField = document.querySelector('#demo-page');
const app = document.querySelector('#app');
const initialUrl = new URL(location.href);
const legacyScenario = initialUrl.searchParams.get('scenario');
const redirects = new Map([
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
  if (legacyScenario === 'context-scroll') initialUrl.searchParams.set('draft', 'long');
  if (legacyScenario === 'context-long') initialUrl.searchParams.set('message', 'long');
  if (legacyScenario === 'context-sources') initialUrl.searchParams.set('screen', 'course');
  history.replaceState(history.state, '', initialUrl);
}
let params = new URLSearchParams(location.search);
const searchLatency = new Map([['fast', 250], ['slow', 2500]]).get(params.get('speed')) ?? 720;
const screens = ['home', 'adaptation', 'track', 'catalog', 'library', ...Object.keys(materials).filter(key => key !== 'followup')];
const initialPage = params.get('screen');
const presentedReplies = new WeakSet();
const state = {
  page: screens.includes(initialPage) ? initialPage : 'home',
  open: false, source: false, draft: '', query: '', request: null, chat: null, opener: null,
  failNext: params.get('scenario') === 'retry'
};

setupSources(app);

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

let renderedPage;
function render({ resetChat = false, focus = false, scroll = false, target, animateReply = false } = {}) {
  scrollObserver?.disconnect();
  disposeScrollbar?.();
  disposeComposer?.();
  const sectionName = { track: 'Моё обучение', library: 'База знаний', catalog: 'Каталог', adaptation: 'Адаптация' }[state.page];
  pageField.querySelector('option:disabled')?.remove();
  if (sectionName) {
    const current = new Option(sectionName + ' · без материала', state.page);
    current.disabled = true;
    pageField.add(current);
  }
  pageField.value = state.page;
  const previousConversation = document.querySelector('#chat-scroll');
  const previousScroll = resetChat ? 0 : previousConversation?.scrollTop ?? state.chat?.scroll ?? 0;
  const previousGroups = focus && !resetChat ? Array.from(app.querySelectorAll('.prompt-group'), group => group.open) : [];
  const menuQuery = app.querySelector('.menu-search input')?.value ?? '';
  const reveal = new Set();
  if (state.open) {
    for (const message of state.chat.messages) {
      if (message.role !== 'assistant' || message.loading) continue;
      if (animateReply && !presentedReplies.has(message)) reveal.add(message);
      presentedReplies.add(message);
    }
  }
  const chatPanel = state.open ? panel(state.chat, {
    draft: state.draft, pending: Boolean(state.request), entering: !previousConversation, reveal
  }) : null;
  const currentPanel = app.querySelector('#assistant-panel');
  if (chatPanel && currentPanel && renderedPage === state.page) {
    currentPanel.outerHTML = chatPanel;
  } else {
    app.innerHTML = shell(state.page, {
      panel: chatPanel, query: state.query, source: state.source, hasChat: Boolean(state.chat)
    });
    renderedPage = state.page;
  }
  app.querySelectorAll('.prompt-group').forEach((group, index) => {
    if (previousGroups.length) group.open = previousGroups[index];
  });
  const menuField = app.querySelector('.menu-search input');
  if (menuField && menuQuery) {
    menuField.value = menuQuery;
    menuField.dispatchEvent(new Event('input', { bubbles: true }));
  }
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
  url.hash = state.page === 'home' ? '' : state.page;
  history[push ? 'pushState' : 'replaceState']({ page: state.page, source: state.source, open: state.open }, '', url);
}

function showPage(page) {
  if (!screens.includes(page)) return;
  if (state.open) state.chat.scroll = document.querySelector('#chat-scroll').scrollTop;
  if (state.chat && page !== state.page) enterPage(state.chat, page);
  state.page = page;
  state.query = '';
  state.source = false;
  updateHistory(true);
  render();
  app.scrollTop = 0;
  window.scrollTo(0, 0);
}

function openEntry(mode, context = null, draft = '', welcomeGroup, demoId) {
  state.request = null;
  state.chat = { mode, context, welcomeGroup, hasAdaptation: params.get('scenario') !== 'without-adaptation' && getDemoGroup(params.get('scenario')).id !== 'context', studied: new Set(), messages: [], pending: null, attempt: 0, scroll: 0, topic: 'returns', adaptationRole: params.get('role') || 'employee' };
  state.open = true;
  state.source = false;
  if (Object.hasOwn(contextIcons, state.page)) enterPage(state.chat, state.page);
  if (Object.hasOwn(contextExamples, demoId)) contextExamples[demoId](state.chat, params.get('message') === 'long');
  state.draft = draft;
  updateHistory();
  render({ resetChat: true, focus: mode === 'search', target: mode === 'search' ? undefined : '#assistant-panel' });
}

function say(text, other = {}) {
  state.chat.messages.push({ role: 'assistant', text, ...other });
}

function user(text) {
  state.chat.messages.push(userTurn(state.chat, text));
}

function showReply() {
  if (!state.open) return;
  render({ scroll: true, focus: true, animateReply: true });
  const message = state.chat.messages.at(-1);
  document.querySelector('#announce').textContent = message ? [message.title, message.text, ...(message.steps || [])].filter(Boolean).join('. ') : '';
}

function practiceQuestion() {
  const chat = state.chat;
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
    chat.exerciseSource = chat.topic === 'client' ? 'followup' : ['inventory', 'article', 'coursefile', 'kbfile', 'pdf'].includes(material) ? material : 'lesson';
  }
  chat.attempt += 1;
  say(practiceQuestion(), { title: chat.attempt === 1 ? 'Тренировка' : 'Тренировка · Попытка ' + chat.attempt });
}

function answerTutor(kind, material) {
  if (!material) {
    say('Что хотите разобрать? Укажите тему или пришлите фрагмент материала.');
    return;
  }
  state.chat.studied.add(material);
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
      kbfile: 'Уточните дату покупки и проверьте сумму по записи в журнале продаж.'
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
      ['video', 'scorm', 'webinar', 'audio', 'survey', 'assignment', 'test', 'training'].includes(material)) {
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
    case 'explain':
    case 'example':
      answerTutor(kind, material);
      break;
    case 'practice':
      chat.attempt = 0;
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
      say(chat.topic === 'inventory' ? 'Сравните фактический остаток с учётным.' : chat.topic === 'client' ? 'Попробуйте задать вопрос, на который клиент сможет ответить своими словами.' : chat.attempt === 1 ? exercise.hint : exercise.nextHint, { title: 'Подсказка' });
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

function submit(value, forced) {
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
  const kind = forced || linkIntent || (followUp ? 'answer' : intentFor(query, chat.mode, chat.pending));
  if (['adaptation', 'results', 'explain', 'example', 'practice', 'answer'].includes(kind)) chat.pending = null;
  user(text);
  state.draft = '';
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
  const control = event.target.closest('[data-action]');
  if (!control) return;
  if (control.hasAttribute('data-material-preview')) return;
  const [action, detail, option] = control.dataset.action.split(':');
  const message = state.chat?.messages[Number(detail)];
  if (!state.open && (action === 'entry' || action === 'return')) {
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
    case 'page': showPage(detail); break;
    case 'return':
      state.open = true;
      updateHistory();
      render({ target: '#chat-scroll' });
      break;
    case 'entry':
      if (detail === 'new') { openEntry('general'); break; }
      if (detail === 'general' && state.open) {
        document.querySelector('[data-action="close"]').click();
        break;
      }
      if (state.chat && (detail === 'general' || Object.hasOwn(contextIcons, detail) || detail === 'search')) {
        state.open = true;
        updateHistory();
        render({ target: '#chat-scroll' });
      } else if (Object.hasOwn(contextIcons, detail)) {
        openEntry('general');
      } else if (detail === 'catalog') {
        openEntry('search', null, state.query);
      } else {
        openEntry(detail === 'search' ? 'search' : 'general');
      }
      break;
    case 'mode': openEntry(detail); break;
    case 'close':
      state.chat.scroll = document.querySelector('#chat-scroll').scrollTop;
      state.open = false;
      updateHistory();
      render();
      const opener = state.opener && document.querySelector(state.opener);
      (opener || document.querySelector('.header-actions button'))?.focus({ preventScroll: true });
      break;
    case 'prompt': setDraft(prompts[detail]); break;
    case 'draft': {
      const drafts = { description: 'Найди материал по ', instruction: 'Найди инструкцию по ', learning: 'Найди обучение по ', collection: 'Собери материалы по теме ', plan: 'Помоги составить план действий по ' };
      setDraft(drafts[detail]);
      break;
    }
    case 'adapt': submit(adaptationPrompts[detail], 'adaptation'); break;
    case 'clear-query': state.query = ''; render({ target: '#local-search input' }); break;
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

app.addEventListener('input', event => {
  if (event.target.matches('.menu-search input')) {
    const query = event.target.value.trim().toLowerCase();
    for (const entry of app.querySelectorAll('.menu-entry')) {
      entry.hidden = !entry.textContent.toLowerCase().includes(query);
    }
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
  if (event.key === 'Escape' && state.open) document.querySelector('[data-action="close"]').click();
});
app.addEventListener('submit', event => {
  event.preventDefault();
  if (event.target.id === 'chat-form') submit(state.draft);
  if (event.target.id === 'local-search') {
    state.query = new FormData(event.target).get('query');
    render({ target: '#local-search input' });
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
  if (state.chat && event.state.page !== state.page) enterPage(state.chat, event.state.page);
  state.page = event.state.page;
  state.source = event.state.source;
  state.open = Boolean(event.state.open && state.chat);
  if (previous !== scenario) updateHistory();
  render({ target: state.open ? '#chat-scroll' : undefined });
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
  const { page, open, source, draft, request } = state;
  try {
    sessionStorage.setItem(snapshotKey, JSON.stringify({ url: location.href, chat, page, open, source, draft, request }));
  } catch (error) {
    console.warn('Не удалось сохранить диалог', error);
  }
});

const hashPage = location.hash.slice(1);
if (screens.includes(hashPage)) state.page = hashPage;
if (hashPage === 'source-fragment' && materials[state.page]) state.source = true;
updateHistory();
render();

const scenario = params.get('scenario');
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
  document.querySelector('#page-control').hidden = group.id !== 'context';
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
  document.querySelector('#announce').textContent = '';
  const [mode, question, context, welcomeGroup] = demos[id];
  if (mode === 'home') {
    Object.assign(state, { open: false, source: false, chat: null, request: null, draft: '' });
    updateHistory();
    render();
    window.scrollTo?.(0, 0);
    return;
  }
  if (context) state.page = context;
  if (id === 'context-history' && params.get('message') === 'long') state.page = 'longArticle';
  if (id === 'context-article' && Object.hasOwn(contextIcons, params.get('screen'))) state.page = params.get('screen');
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
  history.pushState({ page: state.page, source: false, open: true }, '', url);
  syncToolbar(id);
  startDemo(id);
}

sectionField.addEventListener('change', () => {
  const group = toolbarGroups.find(item => item.id === sectionField.value);
  if (group) openDemo(group.scenarios[0][0]);
});
scenarioField.addEventListener('change', () => openDemo(scenarioField.value));
const pages = ['home', ...Object.keys(contextIcons)];
pageField.replaceChildren(...pages.map(id => new Option(id === 'home' ? 'Главная · без материала'
  : materials[id].type + ' · ' + materials[id].title, id)));
pageField.addEventListener('change', () => showPage(pageField.value));
syncToolbar(scenario);
if (restored) {
  Object.assign(state, { chat: restored.chat, draft: restored.draft, open: restored.open, source: restored.source, page: restored.page });
  updateHistory();
  render();
  if (restored.request) requestReply(restored.request.kind, restored.request.text, restored.request.material);
} else if (Object.hasOwn(demos, scenario)) startDemo(scenario);
