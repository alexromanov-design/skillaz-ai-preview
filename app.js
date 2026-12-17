import { attachScrollbar } from './chat-scrollbar.js';
import { setupSources } from './source-popovers.js';
import { adjacentDemo, demoGroups, demos, getDemoGroup } from './demo-scenarios.js';
import { clarificationChoice, searchReply, limitedReply, loadingStatus, answerSources, adaptationPrompts, exercise, feedbackFor, intentFor, materials, prompts, returnsSearchReply } from './model.js';
import { panel, shell } from './views.js';
import { showSearchWhenReady } from './search-wait.js';
import { normalizeSearchQuery } from './search-query.js';

const app = document.querySelector('#app');
const initialUrl = new URL(location.href);
const legacyScenario = initialUrl.searchParams.get('scenario');
if (legacyScenario === 'answer-many') {
  initialUrl.searchParams.set('scenario', 'answer');
  history.replaceState(history.state, '', initialUrl);
}
let params = new URLSearchParams(location.search);
const searchLatency = new Map([['fast', 250], ['slow', 2500]]).get(params.get('speed')) ?? 720;
const screens = ['home', 'adaptation', 'track', 'catalog', 'library', ...Object.keys(materials).filter(key => key !== 'followup')];
const initialPage = params.get('screen');
const presentedReplies = new WeakSet();
const state = {
  page: screens.includes(initialPage) ? initialPage : 'home',
  open: false, source: false, draft: '', query: '', choosing: false, request: null, chat: null, opener: null,
  failNext: params.get('scenario') === 'retry'
};

setupSources(app);

let scrollObserver, disposeScrollbar;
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
    draft: state.draft, pending: Boolean(state.request), choosing: state.choosing, entering: !previousConversation, reveal
  }) : null;
  const currentPanel = app.querySelector('#assistant-panel');
  if (chatPanel && currentPanel && renderedPage === state.page) {
    currentPanel.outerHTML = chatPanel;
  } else {
    app.innerHTML = shell(state.page, {
      entry: params.get('scenario'), panel: chatPanel, query: state.query, source: state.source, hasChat: Boolean(state.chat)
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

function showPage(page, viaSource = false) {
  if (state.open) {
    state.chat.scroll = document.querySelector('#chat-scroll').scrollTop;
    state.open = false;
    state.choosing = false;
    updateHistory();
    if (viaSource) history.replaceState({ ...history.state, open: true }, '');
  }
  state.page = page;
  state.query = '';
  state.source = viaSource || (state.source && Boolean(state.chat));
  updateHistory(true);
  render();
  app.scrollTop = 0;
  window.scrollTo(0, 0);
  if (viaSource) {
    document.querySelector('#source-fragment')?.scrollIntoView({ block: 'nearest' });
    document.querySelector('[data-action="return"]')?.focus({ preventScroll: true });
  }
}

function openEntry(mode, context = null, draft = '', welcomeGroup) {
  state.request = null;
  state.chat = { mode, context, welcomeGroup, hasAdaptation: params.get('scenario') !== 'without-adaptation', studied: new Set(), messages: [], pending: null, attempt: 0, scroll: 0, topic: 'returns', adaptationRole: params.get('role') || 'employee' };
  state.open = true;
  state.source = false;
  state.choosing = false;
  state.draft = draft;
  updateHistory();
  render({ resetChat: true, focus: mode === 'search', target: mode === 'search' ? undefined : '#assistant-panel [data-action="close"]' });
}

function say(text, other = {}) {
  state.chat.messages.push({ role: 'assistant', text, ...other });
}

function user(text) {
  state.chat.messages.push({ role: 'user', text });
}

function showReply() {
  render({ scroll: true, focus: true, animateReply: true });
  const message = state.chat.messages.at(-1);
  document.querySelector('#announce').textContent = message ? [message.title, message.text, ...(message.steps || [])].filter(Boolean).join('. ') : '';
}

function practiceQuestion() {
  const chat = state.chat;
  if (chat.topic === 'client') return chat.attempt === 1
    ? 'Клиент сказал «Я подумаю» и собирается уйти. Какой вопрос вы зададите, чтобы понять причину?'
    : 'Клиент ответил «Для меня это дорого». Что вы уточните в следующем вопросе?';
  return chat.attempt === 1 ? exercise.question : exercise.next;
}

function beginPractice() {
  const chat = state.chat;
  chat.pending = 'exercise';
  if (chat.attempt === 0) {
    chat.exerciseSource = chat.topic === 'client' ? 'followup' : chat.context === 'article' ? 'article' : 'lesson';
  }
  chat.attempt += 1;
  say(practiceQuestion(), { title: chat.attempt === 1 ? 'Тренировка' : 'Тренировка · Попытка ' + chat.attempt });
}

function answerTutor(kind) {
  const chat = state.chat;
  if (['video', 'scorm'].includes(chat.context)) {
    const current = materials[chat.context];
    say('Доступно только описание. Откройте материал или выберите текстовый источник, по которому я смогу объяснить тему.', {
      actions: [[current.open, 'source:' + chat.context], ['Выбрать материал', 'pick-context']]
    });
    return;
  }
  if (!chat.context || chat.context === 'course') {
    say('Что хотите разобрать? Напишите тему или выберите материал.', { actions: [['Выбрать материал', 'pick-context']] });
    return;
  }
  chat.studied.add(chat.context);
  if (kind === 'explain') {
    say('Если чека нет, начните с поиска покупки. Спросите дату и найдите запись в кассе. Если записей несколько, сверьте сумму или товар.', {
      ids: [chat.context], compact: true
    });
  } else {
    say('Условный пример. Покупатель помнит, что купил товар в субботу. Вы находите в кассе несколько покупок за этот день и уточняете сумму, чтобы выбрать нужную.', {
      ids: [chat.context], compact: true
    });
  }
}

function reply(kind, text) {
  const chat = state.chat;
  switch (kind) {
    case 'results': {
      const result = searchReply(text, params.get('scenario') === 'materials' ? 'short' : 'all');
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
      answerTutor(kind);
      break;
    case 'practice':
      chat.attempt = 0;
      if (['video', 'scorm'].includes(chat.context)) {
        answerTutor('explain');
      } else if (['lesson', 'article'].includes(chat.context) || /возврат|чек|касс/.test(text.toLowerCase())) {
        chat.topic = 'returns';
        beginPractice();
      } else if (/отказ|клиент/.test(text.toLowerCase())) {
        chat.topic = 'client';
        beginPractice();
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
      say('Для этой темы у меня пока нет упражнения. Опишите ситуацию с возвратом или отказом клиента либо выберите материал.', { actions: [['Выбрать материал', 'pick-context']] });
      break;
    case 'hint':
      say(chat.topic === 'client' ? 'Попробуйте задать вопрос, на который клиент сможет ответить своими словами.' : chat.attempt === 1 ? exercise.hint : exercise.nextHint, { title: 'Подсказка' });
      say(practiceQuestion());
      break;
    case 'feedback': {
      chat.pending = 'review';
      say(feedbackFor(text, chat.attempt, chat.topic), { title: 'Разбор ответа', ids: [chat.exerciseSource], compact: true, sourceLabel: 'Открыть материал',
        actions: [['Попробовать ещё раз', 'repeat'], ['Завершить тренировку', 'finish']] });
      break;
    }
    case 'adaptation':
      say(chat.adaptationRole === 'manager'
        ? 'Выберите сотрудника, чтобы обсудить его план адаптации.'
        : 'Какой шаг плана хотите разобрать? Напишите название задачи или что сейчас вызывает вопрос.');
      break;
  }
}

async function requestReply(kind, text) {
  if (state.request) return;
  const chat = state.chat;
  const request = { kind, text };
  state.request = request;
  const loading = loadingStatus(kind, chat, text);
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
    reply(kind, text);
  }
  showReply();
}

function refineSearch(message, option, text) {
  message.clarified = true;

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
    const choice = clarificationChoice(previous.clarification, text);
    if (choice) return refineSearch(previous, choice, text);
    previous.clarified = true;
    if (/видео|вебинар|памятк|файл|стать|инструкц|аудио/i.test(text) && !/переговор|как |другого магазин/i.test(text)) {
      forced = 'results';
    }
  }
  const kind = forced || intentFor(query, chat.mode, chat.pending);
  user(text);
  state.draft = '';
  if (kind === 'adaptation') {
    reply(kind, text);
    showReply();
    return;
  }
  requestReply(kind, query);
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
  if (control.matches('a[data-action^="source:"]')) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
  }
  const [action, detail, option] = control.dataset.action.split(':');
  const message = state.chat?.messages[Number(detail)];
  if (!state.open && (action === 'entry' || action === 'return')) {
    const region = control.closest('.widget-top') ? '.widget-top ' : '';
    state.opener = region + '[data-action="' + control.dataset.action + '"]';
  }
  if (state.request && ['repeat', 'finish', 'apply-context', 'remove-context', 'pick-context'].includes(action)) return;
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
    case 'source': showPage(materials[detail].destination || detail, true); break;
    case 'return':
      state.open = true;
      updateHistory();
      render({ target: '#chat-scroll' });
      break;
    case 'entry':
      if (detail === 'general' && state.open) {
        document.querySelector('[data-action="close"]').click();
        break;
      }
      if (state.chat && (detail === 'general' || (detail === 'search' && state.chat.mode === 'search'))) {
        state.open = true;
        updateHistory();
        render({ target: '#chat-scroll' });
      } else if (['lesson', 'article', 'pdf', 'video', 'scorm', 'course'].includes(detail)) {
        openEntry('tutor', detail);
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
      state.choosing = false;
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
    case 'adapt': openEntry('adaptation'); submit(adaptationPrompts[detail], 'adaptation'); break;
    case 'clear-query': state.query = ''; render({ target: '#local-search input' }); break;
    case 'pick-context':
      state.choosing = !state.choosing;
      render({ target: state.choosing ? '#context-picker' : '[data-action="pick-context"]' });
      break;
    case 'apply-context': {
      const field = document.querySelector('#context-picker');
      if (!field.value) { field.focus(); break; }
      state.chat.context = field.value;
      state.choosing = false;
      if (state.chat.messages.length) say('Теперь работаем с материалом «' + materials[field.value].title + '».');
      showReply();
      break;
    }
    case 'remove-context':
      state.chat.context = null;
      state.choosing = false;
      if (state.chat.messages.length) say('Контекст убран. Можете задать вопрос на другую тему.');
      showReply();
      break;
    case 'quick': submit({ explain: 'Объясни проще', example: 'Покажи пример', practice: 'Хочу потренироваться' }[detail], detail); break;
    case 'goal': submit(detail === 'cause' ? 'Хочу научиться выяснять причину отказа' : 'Хочу лучше отвечать на возражения', 'recommend'); break;
    case 'hint':
      submit('Дайте подсказку', 'hint');
      break;
    case 'repeat': requestReply('repeat', ''); break;
    case 'finish':
      state.chat.pending = null;
      say('Тренировка завершена. Разбор останется в диалоге.');
      showReply();
      break;
    case 'retry':
      if (state.chat.retry && !state.request) requestReply(state.chat.retry.kind, state.chat.retry.text);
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
  app.querySelector('.send').disabled = Boolean(state.request) || !state.draft.trim();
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
  state.page = event.state.page;
  state.source = event.state.source;
  state.open = Boolean(event.state.open && state.chat);
  if (previous !== scenario) updateHistory();
  render({ target: state.open ? '#chat-scroll' : undefined });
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
  const options = group.scenarios.map(([key, label]) => new Option(label, key));
  const selected = options.some(option => option.value === id);
  if (!selected) options.unshift(new Option('Выбрать сценарий', ''));
  scenarioField.replaceChildren(...options);
  scenarioField.value = selected ? id : '';
  for (const [button, direction] of arrows) {
    button.disabled = !adjacentDemo(scenarioField.value, direction);
  }
}

function startClarification(id) {
  const open = id === 'clarify-open';
  user(open ? 'Найди инструкцию' : 'Найди материалы по возвратам');
  if (open) {
    say('Что вы хотите сделать? Опишите ситуацию, и я поищу инструкцию.', { clarification: [] });
  } else {
    const results = returnsSearchReply();
    if (id === 'clarify-history') say(results.text, results);
    else say('Что именно вас интересует в возвратах?', { clarification: results.clarification });
  }
  const question = state.chat.messages.at(-1);
  if (id === 'clarify-choice') return refineSearch(question, 'receipt', 'Возврат без чека');
  if (id === 'clarify-history') {
    question.clarified = true;
    user('Возврат онлайн-заказа');
    reply('refinement', 'online');
  }
  if (id === 'clarify-write') state.draft = 'Хочу видео, где показывают возврат на кассе';
  if (id === 'clarify-switch') state.draft = 'Найди обучение по переговорам с клиентами';
  render({ focus: true, scroll: id === 'clarify-history' });
}

function startDemo(id) {
  app.scrollTop = 0;
  state.failNext = id === 'retry';
  state.opener = null;
  document.querySelector('#announce').textContent = '';
  const [mode, question, context, welcomeGroup] = demos[id];
  if (mode === 'home') {
    Object.assign(state, { open: false, source: false, chat: null, request: null, draft: '', choosing: false });
    updateHistory();
    render();
    window.scrollTo?.(0, 0);
    return;
  }
  openEntry(mode, context, '', welcomeGroup);
  if (id.startsWith('clarify-')) return startClarification(id);
  if (question) submit(question);
}

function openDemo(id) {
  if (!Object.hasOwn(demos, id)) return;
  const url = new URL(location.href);
  url.hash = '';
  url.searchParams.delete('screen');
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
syncToolbar(scenario);
if (Object.hasOwn(demos, scenario)) startDemo(scenario);
