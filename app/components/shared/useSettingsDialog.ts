"use client";

import { useCallback, useState } from "react";
import { loadSettings, persistSettings } from "@/app/lib/settings";
import { Settings } from "@/app/lib/types";

export default function useSettingsDialog() {
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const [settingsOpen, setSettingsOpen] = useState(false);

  const openSettings = useCallback(() => {
    setSettings(loadSettings());
    setSettingsOpen(true);
  }, []);

  const closeSettings = useCallback(() => {
    setSettingsOpen(false);
  }, []);

  const saveSettings = useCallback((nextSettings: Settings) => {
    setSettings(persistSettings(nextSettings));
  }, []);

  return {
    settings,
    settingsOpen,
    openSettings,
    closeSettings,
    saveSettings,
  };
}
