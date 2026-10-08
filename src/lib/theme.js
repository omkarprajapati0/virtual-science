export const THEME_KEY = 'labverse-theme';
export const validTheme = value => value === 'light' || value === 'dark';
export function readTheme(storage) {
  try { const value = storage.getItem(THEME_KEY); return validTheme(value) ? value : null; } catch { return null; }
}
export function resolveTheme(preference, systemDark) { return validTheme(preference) ? preference : systemDark ? 'dark' : 'light'; }
export function saveTheme(storage, theme) {
  if (!validTheme(theme)) return false;
  try { storage.setItem(THEME_KEY, theme); return true; } catch { return false; }
}
