import { panel } from './views.js';
import { answer } from './clarification-answer.js';
import { returnsSearchReply } from './model.js?v=entries-1';
import { attachScrollbar } from './chat-scrollbar.js';

const scenarios = [
  ['open', 'Без вариантов ответа', 'Ответьте своими словами. Например, напишите «Покупатель потерял чек».'],
  ['chips', 'С чипами', 'Выберите один из вариантов или напишите свой ответ в поле ввода.'],
  ['choice', 'Выбор варианта', 'Нажмите «Возврат без чека». Выбранный вариант сразу отправится от вашего имени.'],
  ['write', 'Свой ответ', 'Отправьте заготовку или измените её. Можно попросить видео, статью или памятку.', 'Хочу видео, где показывают возврат на кассе'],
  ['history', 'Вопрос в истории', 'Прокрутите переписку вверх. Вопрос остался над ответом сотрудника, а чипы исчезли.'],
  ['switch', 'Смена темы', 'Отправьте новый запрос, оставив уточняющий вопрос без ответа. Диалог продолжится в этом же окне.', 'Найди обучение по переговорам с клиентами']
];
const nav = document.querySelector('nav');
const preview = document.querySelector('#preview');
const choices = returnsSearchReply().clarification;
const user = text => ({ role: 'user', text });
const bot = data => ({ role: 'assistant', ...data });
const question = () => bot({
  text: 'Что именно вас интересует в возвратах?',
  actions: choices.map(([key, label]) => [label, 'choose:' + key])
});
let messages, dispose, current;

function draw(draft = '', animate = false) {
  dispose?.();
  const reveal = new Set(animate ? [messages.at(-1)] : []);
  preview.innerHTML = panel({ messages }, { draft, reveal });
  preview.querySelectorAll('.turn-actions').forEach(row => row.className = 'prompt-chips');
  preview.querySelectorAll('a[data-action^="source:"]').forEach(link => {
    link.href = 'index.html' + link.getAttribute('href');
    link.target = '_blank';
    link.rel = 'noopener';
  });
  const scroll = preview.querySelector('#chat-scroll');
  const field = preview.querySelector('textarea');
  function resize() {
    field.style.height = 'auto';
    field.style.height = Math.min(132, field.scrollHeight) + 'px';
    preview.querySelector('.send').disabled = !field.value.trim();
  }
  field.oninput = resize;
  resize();
  field.onkeydown = event => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      field.form.requestSubmit();
    }
  };
  field.form.onsubmit = event => {
    event.preventDefault();
    send(field.value.trim());
  };
  dispose = attachScrollbar(scroll);
  scroll.scrollTop = scroll.scrollHeight;
  if (animate) field.focus({ preventScroll: true });
}

function send(text, key) {
  if (!text) return;
  delete messages.at(-1).actions;
  if (messages.at(-1).clarification) messages.at(-1).clarified = true;
  messages.push(user(text), bot(key ? returnsSearchReply(key) : answer(text)));
  draw('', true);
}

function start(id) {
  const scenario = scenarios.find(([key]) => key === id) || scenarios[1];
  current = scenario[0];
  history.replaceState(null, '', '#' + current);
  for (const button of nav.children) button.setAttribute('aria-pressed', button.value === current);
  document.querySelector('#tip').textContent = scenario[2];
  messages = [user('Найди материалы по возвратам'), question()];
  if (current === 'open') messages = [user('Найди инструкцию'), bot({ text: 'Что вы хотите сделать? Опишите ситуацию, и я поищу инструкцию.' })];
  if (current === 'choice') messages[1] = bot(returnsSearchReply());
  if (current === 'history') {
    messages[1] = bot({ ...returnsSearchReply(), clarified: true });
    messages.push(user('Возврат онлайн-заказа'), bot(returnsSearchReply('online')));
  }
  draw(scenario[3]);
}

preview.onclick = async event => {
  const control = event.target.closest('[data-action]');
  if (!control) return;
  const [action, detail, option] = control.dataset.action.split(':');
  const message = messages[detail];
  if (action === 'choose' || action === 'topic') send(control.textContent, action === 'choose' ? detail : null);
  if (action === 'refine') send(control.textContent, option);
  if (action === 'show-results') {
    message.expanded = true;
    const top = preview.querySelector('#chat-scroll').scrollTop;
    draw(preview.querySelector('textarea').value);
    preview.querySelector('#chat-scroll').scrollTop = top;
  }
  if (action === 'copy') {
    try {
      await navigator.clipboard.writeText(message.text);
      control.title = 'Скопировано';
    } catch { control.title = 'Не удалось скопировать'; }
  }
  if (action === 'like' || action === 'dislike') {
    message.rating = message.rating === action ? null : action;
    for (const button of control.parentElement.querySelectorAll('[aria-pressed]')) {
      button.setAttribute('aria-pressed', button.dataset.action.split(':')[0] === message.rating);
    }
  }
};
scenarios.forEach(([key, label], index) => {
  const button = document.createElement('button');
  button.value = key;
  button.innerHTML = '<span>0' + (index + 1) + '</span>' + label;
  button.onclick = () => start(key);
  nav.append(button);
});
document.querySelector('#reset').onclick = () => start(current);
window.onhashchange = () => start(location.hash.slice(1));
start(location.hash.slice(1));
