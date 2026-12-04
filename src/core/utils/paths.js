// All values resolved at build time by Vite.
// Import from here instead of using import.meta.env.BASE_URL directly.

export const BASE_URL = import.meta.env.BASE_URL; // '/' in dev, '/scp-poker/' in prod
export const BASE_PATH = BASE_URL.replace(/\/$/, ''); // '/scp-poker' — no trailing slash
export const ICONS_SPRITE = `${BASE_URL}icons/scp-icons.svg`;

// window is only available in the browser — not in Node/Vitest.
const _origin = typeof window !== 'undefined' ? window.location.origin : '';
export const PDS_ROOT = `${_origin}${BASE_URL}assets/pds/`;
export const PDS_COMPONENTS = `${PDS_ROOT}components/`;
