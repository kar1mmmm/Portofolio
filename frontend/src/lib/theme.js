const THEME_STORAGE_KEY = 'fp-theme-v4';

export function getInitialTheme() {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.getAttribute('data-bs-theme');
    if (attr === 'dark' || attr === 'light') return attr;
  }
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Abaikan jika storage dibatasi browser
  }
  return 'dark';
}

export function applyTheme(theme) {
  const normalized = theme === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-bs-theme', normalized);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, normalized);
  } catch {
    // Abaikan jika storage tidak tersedia
  }
  return normalized;
}
