export const icon = (name, extra = '') => `<span class="icon ${extra}" aria-hidden="true" style="--icon:url('assets/${name}.svg')"></span>`;
export const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
export const button = (label, action, options = {}) => {
  const { variant = 'secondary', glyph, suffix, sparkle = false, small = false, iconOnly = false, tooltip = false, xs = false, pressed } = options;
  const name = escape(label);
  const preview = options.preview ? ` data-material-preview="${escape(options.preview)}"` : '';
  const toggle = pressed === undefined ? '' : ` aria-pressed="${pressed}"`;
  return `<button type="button" class="button ${variant}${xs ? ' xs' : small ? ' small' : ''}${iconOnly ? ' square' : ''}${tooltip ? ' has-tooltip' : ''}" data-action="${action}"${toggle}${preview}${iconOnly ? ` aria-label="${name}"${tooltip ? '' : ` title="${name}"`}` : ''}>${glyph ? (sparkle ? `<span class="paired-icon">${icon(glyph)}${icon('sg-astrostar-outlined', 'sparkle')}</span>` : icon(glyph)) : ''}${iconOnly ? '' : name}${suffix ? icon(suffix, 'suffix') : ''}${tooltip ? `<span class="tooltip-s" aria-hidden="true">${name}</span>` : ''}</button>`;
};
