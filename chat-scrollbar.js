// Skillgrid, scroll bar · vertical. Только ручная прокрутка открывает полосу.
const hideDelay = 1000;
const scrollKeys = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '];

export function attachScrollbar(view) {
  const footer = view.nextElementSibling;
  const track = document.createElement('div');
  const thumb = document.createElement('div');
  track.className = 'chat-scrollbar';
  track.setAttribute('aria-hidden', 'true');
  track.append(thumb);
  footer.after(track);
  view.classList.add('scroll-host');
  const controller = new AbortController();
  const options = { signal: controller.signal };
  let timer, drag, travel, overflow;
  let manual = false;

  function hide() {
    clearTimeout(timer);
    manual = false;
    track.classList.remove('is-visible');
  }
  function scheduleHide() {
    clearTimeout(timer);
    if (!drag && !track.matches(':hover')) timer = setTimeout(hide, hideDelay);
  }
  function reveal() {
    if (track.hidden) return;
    track.classList.add('is-visible');
    scheduleHide();
  }
  function position() {
    const progress = overflow > 0 ? Math.max(0, Math.min(1, view.scrollTop / overflow)) : 0;
    thumb.style.transform = 'translateY(' + progress * travel + 'px)';
  }
  function measure() {
    const height = footer.offsetTop - view.offsetTop;
    overflow = view.scrollHeight - view.clientHeight;
    track.hidden = overflow <= 0 || height <= 8;
    if (track.hidden) return hide();
    track.style.top = view.offsetTop + 'px';
    track.style.height = height + 'px';
    const length = height - 2 * parseFloat(getComputedStyle(track).paddingTop);
    const size = length * view.clientHeight / view.scrollHeight;
    thumb.style.height = size + 'px';
    travel = length - size;
    position();
  }

  function userScroll() {
    manual = true;
    reveal();
  }
  view.addEventListener('wheel', event => {
    if (!event.ctrlKey && event.deltaY) userScroll();
  }, options);
  view.addEventListener('touchmove', userScroll, options);
  view.addEventListener('keydown', event => {
    if (event.target === view && scrollKeys.includes(event.key)) userScroll();
  }, options);
  view.addEventListener('scroll', () => {
    position();
    if (manual) scheduleHide();
  }, options);
  footer.addEventListener('click', hide, options);
  track.onpointerenter = () => clearTimeout(timer);
  track.onpointerleave = scheduleHide;
  track.onwheel = event => {
    if (event.ctrlKey) return;
    event.preventDefault();
    const scale = event.deltaMode === 1 ? 20 : event.deltaMode === 2 ? view.clientHeight : 1;
    view.scrollTop += event.deltaY * scale;
  };
  track.onpointerdown = event => {
    if (event.button !== 0 || !event.isPrimary) return;
    event.preventDefault();
    const rect = thumb.getBoundingClientRect();
    if (event.clientY < rect.top || event.clientY > rect.bottom) {
      view.scrollTop += event.clientY < rect.top ? -view.clientHeight : view.clientHeight;
      return;
    }
    drag = { y: event.clientY, top: view.scrollTop };
    track.setPointerCapture(event.pointerId);
    track.classList.add('is-pressed');
    clearTimeout(timer);
  };
  track.onpointermove = event => {
    if (drag && travel > 0) view.scrollTop = drag.top + (event.clientY - drag.y) * overflow / travel;
  };
  track.onlostpointercapture = () => {
    drag = null;
    track.classList.remove('is-pressed');
    scheduleHide();
  };
  const observer = new ResizeObserver(measure);
  observer.observe(view);
  observer.observe(view.firstElementChild);
  observer.observe(footer);
  measure();
  return () => {
    controller.abort();
    observer.disconnect();
    clearTimeout(timer);
    track.remove();
  };
}
