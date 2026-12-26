import { materials, returnsSearchReply, exercise } from './model.js?v=dialog-3';

export const contextIcons = {
  strategy: 'file', talkVideo: 'video',
  feedbackGuide: 'article', interviewGuide: 'article', conflictGuide: 'article',
  interview: 'course', chinese: 'course', conflicts: 'course',
  followup: 'article', details: 'article', missing: 'article', feedbackCourse: 'course', service: 'program', sbi: 'article', mistakes: 'article', recap: 'article',
  feedback: 'article', course: 'course', program: 'program', article: 'article', coursefile: 'file',
  intro: 'video', overview: 'video', criticism: 'video', video: 'video', audio: 'audio', scorm: 'scorm', lesson: 'article', webinar: 'webinar',
  training: 'training', test: 'test', survey: 'survey', assignment: 'assignment',
  inventory: 'article', kbfile: 'file', rules: 'article', pdf: 'file', returnsMemo: 'file',
  negotiation: 'course', negotiationProgram: 'program', longArticle: 'article'
};

export function enterPage(chat, page) {
  chat.pageMaterial = Object.hasOwn(contextIcons, page) ? page : null;
  chat.welcomeGroup = chat.pageMaterial ? 'tutor' : ['track', 'catalog', 'library'].includes(page) ? 'search' : '';
  if (!chat.pageMaterial || page === chat.removed) return;
  chat.removed = null;
  chat.context = page;
}

export function userTurn(chat, text) {
  const previous = chat.messages.findLast(message => message.role === 'user');
  const context = chat.context || null;
  return { role: 'user', text, context, showContext: Boolean(context && previous?.context !== context) };
}

// Ссылки в демонстрации разрешаются только в пределах локального каталога.
export function resolveLink(text, base) {
  const match = text.match(/https?:\/\/[^\s<>«»]+/i);
  if (!match) return undefined;
  let url;
  try {
    url = new URL(match[0].replace(/[.,!?)]+$/, ''));
  } catch {
    return false;
  }
  const root = new URL('.', base);
  // Ссылка из примера Figma сопоставляется локальной статье без сетевого запроса.
  if (url.href === 'https://lnd.skillaz.ru/documents/all/12/article/348') return 'feedback';
  if (url.origin !== root.origin) return false;
  const isDocument = url.pathname === root.pathname + 'material.html';
  if (!isDocument && ![root.pathname, root.pathname + 'index.html'].includes(url.pathname)) return false;
  const id = isDocument ? url.searchParams.get('id') : url.searchParams.get('screen') || url.hash.slice(1);
  return Object.hasOwn(contextIcons, id) ? id : false;
}

export const longDraft = 'Помоги разобраться, как правильно оформить возврат товара, если покупатель потерял чек и не помнит точную дату покупки. Он говорит, что покупал товар примерно две недели назад и оплачивал его банковской картой. При этом у него сохранилась история операций в мобильном приложении банка.';
const longMessage = [
  'Помоги разобраться с возвратом товара, если покупатель потерял чек.',
  'Сегодня ко мне обратился клиент, который хочет вернуть куртку. Говорит, что купил её несколько дней назад, но дома понял, что она ему не подходит по размеру.',
  'Куртка в хорошем состоянии, все бирки на месте. Клиент говорит, что не носил её, но чек найти не может.',
  'Он помнит только, что покупал куртку примерно неделю назад и оплачивал банковской картой. При этом он не уверен, что совершал покупку именно в нашем магазине.',
  'Подскажи, как мне найти его покупку в системе, какие данные нужно уточнить у клиента и что делать, если найти операцию не получится.'
].join('\n\n');

function exchange(chat, text, response) {
  chat.messages.push(userTurn(chat, text), { role: 'assistant', ...response });
}

export const contextExamples = {
  'context-history'(chat, expandedExample) {
    if (expandedExample) {
      exchange(chat, longMessage, { text: 'Уточните примерную дату и сумму покупки. Проверьте операции за этот период. Если покупку найти не удалось, обратитесь к старшему кассиру.' });
      return;
    }
    enterPage(chat, 'course');
    exchange(chat, 'Дай упражнение', { text: exercise.question });
    exchange(chat, 'Дай подсказку', { text: exercise.hint });
    enterPage(chat, 'coursefile');
    exchange(chat, 'Объясни первый пункт', { text: 'Уточните дату покупки. Если покупатель её не помнит, спросите, в какие дни он мог быть в магазине.' });
  },
  'context-search'(chat) {
    exchange(chat, 'Найди материал по возвратам', returnsSearchReply('short'));
  },
  'context-unavailable'(chat) {
    enterPage(chat, 'course');
    exchange(chat, 'Дай упражнение', { text: 'Этот материал больше недоступен. Пришлите ссылку на другой материал или опишите тему.' });
    chat.messages[0].unavailable = true;
    chat.context = null;
  }
};

export function contextDraft(id, base) {
  switch (id) {
    case 'context-switch': return new URL(base).searchParams.get('draft') === 'long' ? longDraft : 'Объясни, как найти покупку без чека';
    case 'context-link': return 'Дай упражнение по этому курсу ' + new URL('?screen=negotiation', base).href;
    case 'context-broken': return 'Объясни этот материал ' + new URL('?screen=missing', base).href;
    default: return '';
  }
}

export function removeContext(chat) {
  chat.removed = chat.context;
  chat.context = null;
}
