import { OcrProvider, Settings } from "./types";

export const SETTINGS_STORAGE_KEY = "notes-settings";
export const THEME_STORAGE_KEY = "theme";

export const DEFAULT_SETTINGS: Settings = {
  deepseekApiKey: "",
  ocrProvider: "baidu",
  ocrApiKey: "",
  ocrSecretKey: "",
  theme: "dark",
};

function isTheme(value: unknown): value is Settings["theme"] {
  return value === "dark" || value === "light";
}

function isOcrProvider(value: unknown): value is OcrProvider {
  return value === "baidu" || value === "tencent";
}

export function normalizeSettings(value?: Partial<Settings> | null): Settings {
  return {
    ...DEFAULT_SETTINGS,
    ...value,
    theme: isTheme(value?.theme) ? value.theme : DEFAULT_SETTINGS.theme,
    ocrProvider: isOcrProvider(value?.ocrProvider)
      ? value.ocrProvider
      : DEFAULT_SETTINGS.ocrProvider,
  };
}

export function loadSettings(): Settings {
  if (typeof window === "undefined") {
    return DEFAULT_SETTINGS;
  }

  try {
    const storedSettings = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    const parsed = storedSettings ? (JSON.parse(storedSettings) as Partial<Settings>) : null;

    return normalizeSettings({
      ...parsed,
      theme: isTheme(storedTheme) ? storedTheme : parsed?.theme,
    });
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function applyTheme(theme: Settings["theme"]) {
  if (typeof window === "undefined") {
    return;
  }

  document.documentElement.setAttribute("data-theme", theme);
  window.localStorage.setItem(THEME_STORAGE_KEY, theme);
}

export function persistSettings(settings: Settings) {
  const normalized = normalizeSettings(settings);

  if (typeof window !== "undefined") {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(normalized));
    applyTheme(normalized.theme);
  }

  return normalized;
}

export function toggleStoredTheme() {
  const currentSettings = loadSettings();
  const nextTheme = currentSettings.theme === "dark" ? "light" : "dark";
  persistSettings({ ...currentSettings, theme: nextTheme });
  return nextTheme;
}
