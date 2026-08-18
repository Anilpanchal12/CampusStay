const PREFIX = 'hostelhub_';

export const storage = {
  get(key) {
    try {
      const item = localStorage.getItem(PREFIX + key);
      return item ? JSON.parse(item) : null;
    } catch { return null; }
  },
  set(key, value) {
    try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch {}
  },
  remove(key) {
    try { localStorage.removeItem(PREFIX + key); } catch {}
  },
  clear() {
    Object.keys(localStorage)
      .filter(k => k.startsWith(PREFIX))
      .forEach(k => localStorage.removeItem(k));
  },
};

export function getTheme() {
  return storage.get('theme') || 'light';
}

export function setTheme(theme) {
  storage.set('theme', theme);
}

export function getStudentStates() {
  return storage.get('st_states') || {};
}

export function setStudentStates(states) {
  storage.set('st_states', states);
}
