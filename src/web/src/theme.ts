export type Theme = "light" | "dark";

const STORAGE_KEY = "hust-loop-theme";
const LIGHT_THEME_COLOR = "#ffffff";
const DARK_THEME_COLOR = "#121212";
let sessionTheme: Theme | null = null;

const lightMedia =
  typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-color-scheme: light)")
    : null;

function storedTheme(): Theme | null {
  if (sessionTheme !== null) return sessionTheme;

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === "light" || saved === "dark" ? saved : null;
  } catch {
    return null;
  }
}

export function currentTheme(): Theme {
  return storedTheme() ?? (lightMedia?.matches ? "light" : "dark");
}

export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  meta?.setAttribute("content", theme === "light" ? LIGHT_THEME_COLOR : DARK_THEME_COLOR);
}

export function toggleTheme(): Theme {
  const next: Theme = currentTheme() === "light" ? "dark" : "light";
  try {
    localStorage.setItem(STORAGE_KEY, next);
    sessionTheme = null;
  } catch {
    sessionTheme = next;
  }
  applyTheme(next);
  return next;
}

export function initTheme(onChange: (theme: Theme) => void): () => void {
  function updateTheme(theme: Theme): void {
    applyTheme(theme);
    onChange(theme);
  }

  function onSystemThemeChange(event: MediaQueryListEvent): void {
    if (storedTheme() === null) updateTheme(event.matches ? "light" : "dark");
  }

  updateTheme(currentTheme());
  lightMedia?.addEventListener("change", onSystemThemeChange);
  return () => lightMedia?.removeEventListener("change", onSystemThemeChange);
}
