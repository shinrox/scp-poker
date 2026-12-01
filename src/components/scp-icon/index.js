import { ICONS_SPRITE } from '../../core/utils/paths.js';
/**
 * scp-icon — local SVG sprite icon, accepts any CSS length for size.
 *
 * Attributes:
 *   icon     {string}  icon name in the sprite sheet
 *   sprite   {string}  path to the .svg sprite file
 *   size     {string}  any CSS length (1em, 1.5rem, 24px) OR named token
 *                      xs=0.75em  sm=1em  md=1.25em  lg=1.5em  xl=2em  2xl=2.5em  3xl=3em
 *                      Default: 1em
 *   rotate   {string}  rotation in degrees (default: 0)
 *   label    {string}  aria-label (adds role="img")
 */

const NAMED_SIZES = {
  xs: '0.75em',
  sm: '1em',
  md: '1.25em',
  lg: '1.5em',
  xl: '2em',
  '2xl': '2.5em',
  '3xl': '3em',
};

// Module-level cache: sprite URL → Promise<Map<id, svgPathContent>>
const spriteCache = new Map();

function loadSprite(url) {
  if (spriteCache.has(url)) return spriteCache.get(url);

  const promise = fetch(url)
    .then(r => r.text())
    .then(text => {
      const parser = new DOMParser();
      const doc = parser.parseFromString(text, 'image/svg+xml');
      const map = new Map();
      doc.querySelectorAll('symbol[id], g[id]').forEach(el => {
        map.set(el.id, {
          content: el.innerHTML,
          viewBox: el.getAttribute('viewBox') || '0 0 256 256',
        });
      });
      return map;
    })
    .catch(() => new Map());

  spriteCache.set(url, promise);
  return promise;
}

class SCPIcon extends HTMLElement {
  static observedAttributes = ['icon', 'sprite', 'size', 'rotate', 'label'];

  #abortController = null;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this._render();
  }

  disconnectedCallback() {
    this.#abortController?.abort();
  }

  attributeChangedCallback() {
    if (this.isConnected) this._render();
  }

  _resolveSize(raw) {
    if (!raw) return '1em';
    if (NAMED_SIZES[raw]) return NAMED_SIZES[raw];
    if (/^\d+(\.\d+)?$/.test(raw)) return `${raw}px`;
    return raw;
  }

  _render() {
    this.#abortController?.abort();
    this.#abortController = new AbortController();
    const { signal } = this.#abortController;

    const icon   = this.getAttribute('icon') || '';
    const sprite = this.getAttribute('sprite') || `${ICONS_SPRITE}`;
    const size   = this._resolveSize(this.getAttribute('size'));
    const rotate = this.getAttribute('rotate') || '0';
    const label  = this.getAttribute('label');

    loadSprite(sprite).then(map => {
      if (signal.aborted) return;

      const entry     = map.get(icon);
      const viewBox   = entry?.viewBox ?? '0 0 256 256';
      const content   = entry?.content ?? '';
      const transform = rotate !== '0' ? `rotate(${rotate}deg)` : 'none';
      const ariaAttrs = label
        ? `role="img" aria-label="${label}"`
        : `aria-hidden="true"`;

      this.shadowRoot.innerHTML = `
        <style>
          :host {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: ${size};
            height: ${size};
            flex-shrink: 0;
            line-height: 1;
            vertical-align: middle;
          }
          svg {
            display: block;
            width: 100%;
            height: 100%;
            fill: currentColor;
            transform: ${transform};
          }
        </style>
        <svg ${ariaAttrs} viewBox="${viewBox}" focusable="false">${content}</svg>
      `;
    });
  }
}

if (!customElements.get('scp-icon')) {
  customElements.define('scp-icon', SCPIcon);
}

export default SCPIcon;
