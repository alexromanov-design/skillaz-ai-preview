// Высота строки и отступы заданы в .input-text textarea.
export function setupComposer(view, draft) {
  const field = view.parentElement.querySelector('#composer-input');
  const track = field.nextElementSibling;
  const thumb = track.firstElementChild;
  const send = view.parentElement.querySelector('.send');
  const lineHeight = parseFloat(getComputedStyle(field).lineHeight);
  const maxHeight = parseFloat(getComputedStyle(field).maxHeight);
  let timer;
  function position() {
    const height = field.clientHeight;
    const full = field.scrollHeight;
    track.hidden = full <= height;
    if (track.hidden) return;
    const length = height * height / full;
    thumb.style.height = length + 'px';
    thumb.style.transform = 'translateY(' + field.scrollTop * height / full + 'px)';
  }
  function resize() {
    const bottom = view.scrollHeight - view.scrollTop - view.clientHeight < 3;
    const scroll = field.scrollTop;
    const reading = view.scrollTop;
    field.style.height = 'auto';
    field.style.height = Math.min(maxHeight, field.scrollHeight) + 'px';
    field.scrollTop = field.selectionStart === field.value.length ? field.scrollHeight : scroll;
    view.scrollTop = bottom && view.querySelector('.conversation') ? view.scrollHeight : reading;
    position();
    for (const text of view.querySelectorAll('.user-text')) {
      text.nextElementSibling.hidden = text.scrollHeight <= 10 * lineHeight;
    }
  }
  field.addEventListener('input', () => {
    send.disabled = !field.value.trim() || field.form.hasAttribute('aria-busy');
    resize();
  });
  field.addEventListener('scroll', () => {
    position();
    track.classList.add('scrolling');
    clearTimeout(timer);
    timer = setTimeout(() => track.classList.remove('scrolling'), 700);
  });
  thumb.onpointerdown = event => {
    thumb.setPointerCapture(event.pointerId);
    const start = event.clientY;
    const top = field.scrollTop;
    thumb.onpointermove = move => {
      field.scrollTop = top + (move.clientY - start) * field.scrollHeight / track.getBoundingClientRect().height;
    };
    thumb.onlostpointercapture = () => { thumb.onpointermove = null; };
  };
  field.value = draft;
  field.setSelectionRange(draft.length, draft.length);
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(field.parentElement);
  observer.observe(view);
  document.fonts.ready.then(() => { if (field.isConnected) resize(); });
  return () => { observer.disconnect(); clearTimeout(timer); };
}
