const STORAGE_KEY = 'scpoker_seen_items';

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch {
    return new Set();
  }
}

function save(set) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]));
  } catch {
    // ignore storage errors
  }
}

// In-memory cache — stays in sync with localStorage.
let _seen = load();

/**
 * Returns the stable ID for a shop item (joker or voucher).
 * Uses the constructor name — locale-independent and stable across sessions.
 */
export function itemId(item) {
  return item.constructor.name;
}

/** Mark one or more items as seen. Persists immediately. */
export function markSeen(...items) {
  let changed = false;
  for (const item of items) {
    const id = itemId(item);
    if (!_seen.has(id)) {
      _seen.add(id);
      changed = true;
    }
  }
  if (changed) save(_seen);
}

/** Returns true if the item has ever been seen in the shop. */
export function isSeen(item) {
  return _seen.has(itemId(item));
}

/** Reload from localStorage (call after a reset if needed). */
export function reloadSeen() {
  _seen = load();
}
