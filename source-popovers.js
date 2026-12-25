import { openSource } from './source-viewer.js?v=targets-1';

const gutter = 12;
const gap = 4;

function place(popup) {
  const anchor = popup.previousElementSibling.getBoundingClientRect();
  const panel = popup.closest('.assistant-panel').getBoundingClientRect();
  const above = anchor.top - panel.top - gutter - gap;
  const below = panel.bottom - anchor.bottom - gutter - gap;
  popup.style.maxHeight = Math.min(320, Math.max(above, below)) + 'px';
  const width = popup.offsetWidth;
  const left = Math.min(panel.right - gutter - width, anchor.left + (anchor.width - width) / 2);
  popup.style.left = Math.max(panel.left + gutter, left) + 'px';
  const top = popup.offsetHeight <= below || below >= above
    ? anchor.bottom + gap : anchor.top - gap - popup.offsetHeight;
  popup.style.top = top + 'px';
}

export function setupSources(app, onFileAction) {
  let restoring = false;
  let preview;
  let hideTimer;
  function hide() {
    clearTimeout(hideTimer);
    if (preview?.matches(':popover-open')) preview.hidePopover();
    preview = null;
  }

  function show(event) {
    if (restoring && !event.target.closest('dialog.source-viewer')) return;
    const trigger = event.target.closest('[data-preview]');
    if (!trigger && !event.target.closest('.source-popover[popover="manual"]')) return;
    clearTimeout(hideTimer);
    if (!trigger || app.querySelector('.step-list:popover-open')) return;
    const popup = trigger.nextElementSibling;
    if (popup === preview) return;
    hide();
    preview = popup;
    popup.showPopover();
    place(popup);
  }

  for (const type of ['pointerover', 'focusin']) app.addEventListener(type, show);
  for (const type of ['pointerout', 'focusout']) {
    app.addEventListener(type, event => {
      if (!event.target.closest('[data-preview], .source-popover[popover="manual"]')) return;
      clearTimeout(hideTimer);
      hideTimer = setTimeout(hide, 140);
    });
  }
  app.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (preview?.matches(':popover-open')) {
      hide();
      event.stopImmediatePropagation();
    } else if (app.querySelector('.step-list:popover-open')) {
      event.stopImmediatePropagation();
    }
  }, true);
  app.addEventListener('beforetoggle', event => {
    if (event.target.matches('.step-list') && event.newState === 'open') hide();
  }, true);
  app.addEventListener('toggle', event => {
    const target = event.target;
    if (target.matches('.step-list:popover-open')) place(target);
  }, true);
  function closeFloating() {
    hide();
    app.querySelector('.step-list:popover-open')?.hidePopover();
  }
  app.addEventListener('click', event => {
    const link = event.target.closest('[data-material-preview]');
    if (!link) {
      if (event.target.closest('a.source-row, a.citation')) closeFloating();
      return;
    }
    if (event.button || (link.href && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey))) return;
    event.preventDefault();
    const trigger = link.closest('.source-popover')?.previousElementSibling || link;
    closeFloating();
    const nested = link.closest('dialog.source-viewer');
    const dialog = openSource(link, trigger, onFileAction ? app : document.body, onFileAction);
    if (!dialog || nested) return;
    restoring = true;
    dialog.addEventListener('close', () => { restoring = false; });
  });
  app.addEventListener('scroll', event => {
    if (event.target.id === 'chat-scroll') closeFloating();
  }, true);
  window.addEventListener('resize', () => {
    const popup = app.querySelector('.source-popover:popover-open');
    if (popup) place(popup);
  });
}
