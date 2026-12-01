// All values resolved at build time by Vite.
// Import from here instead of using import.meta.env.BASE_URL directly.

export const BASE_URL = import.meta.env.BASE_URL; // '/' in dev, '/scpoker/' in prod
export const BASE_PATH = BASE_URL.replace(/\/$/, ''); // '/scpoker' — no trailing slash
export const ICONS_SPRITE = `${BASE_URL}icons/scp-icons.svg`;
export const PDS_ROOT = `${window.location.origin}${BASE_URL}assets/pds/`;
export const PDS_COMPONENTS = `${PDS_ROOT}components/`;
