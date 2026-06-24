"use client";

import { useMemo, useState } from "react";
import { applyTheme } from "@/app/lib/settings";
import { Settings } from "@/app/lib/types";
import { IconX } from "./icons";
import useDismissibleLayer from "./shared/useDismissibleLayer";

interface Props {
  settings: Settings;
  onClose: () => void;
  onSave: (settings: Settings) => void;
}

export default function SettingsModal({ settings: initial, onClose, onSave }: Props) {
  const normalizedInitial = useMemo<Settings>(
    () => (initial.ocrProvider === "tencent" ? { ...initial, ocrProvider: "baidu" } : initial),
    [initial]
  );
  const [form, setForm] = useState<Settings>(normalizedInitial);

  function handleClose() {
    applyTheme(normalizedInitial.theme);
    onClose();
  }

  useDismissibleLayer({ onClose: handleClose });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={handleClose}>
      <div
        className="card-nb mx-4 max-h-[90vh] w-full max-w-md overflow-y-auto"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-sm font-bold tracking-wider text-text-primary">SETTINGS</h2>
          <button
            type="button"
            aria-label="Close settings"
            className="cursor-pointer border-none bg-transparent p-0 text-text-muted transition-colors hover:text-text-primary"
            onClick={handleClose}
          >
            <IconX />
          </button>
        </div>

        <div className="mb-5">
          <label className="label-nb mb-1.5 block">DeepSeek API Key</label>
          <input
            type="password"
            value={form.deepseekApiKey}
            onChange={(event) => setForm({ ...form, deepseekApiKey: event.target.value })}
            placeholder="Enter DeepSeek API key"
            className="w-full border-2 border-border bg-input p-2.5 font-mono text-sm text-text-primary outline-none transition-colors placeholder:text-text-muted focus:border-neon"
          />
        </div>

        <div className="mb-5">
          <label className="label-nb mb-1.5 block">OCR Provider</label>
          <div className="flex gap-0">
            {(["baidu", "tencent"] as const).map((provider) => {
              const disabled = provider === "tencent";

              return (
                <button
                  key={provider}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    if (!disabled) {
                      setForm({ ...form, ocrProvider: provider });
                    }
                  }}
                  className={`flex-1 border-2 p-2.5 font-display text-xs font-semibold tracking-wider transition-colors ${
                    form.ocrProvider === provider
                      ? "border-neon bg-neon text-black"
                      : disabled
                        ? "cursor-not-allowed border-border bg-transparent text-text-muted opacity-60"
                        : "cursor-pointer border-border bg-transparent text-text-dim hover:border-text-primary"
                  }`}
                >
                  {provider === "baidu" ? "Baidu OCR" : "Tencent OCR (Unavailable)"}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-text-muted">
            The server currently accepts only Baidu OCR. Tencent stays visible only to explain legacy
            settings.
          </p>
        </div>

        <div className="mb-5">
          <label className="label-nb mb-1.5 block">OCR API Key</label>
          <input
            type="password"
            value={form.ocrApiKey}
            onChange={(event) => setForm({ ...form, ocrApiKey: event.target.value })}
            placeholder="Enter OCR API key"
            className="w-full border-2 border-border bg-input p-2.5 font-mono text-sm text-text-primary outline-none transition-colors placeholder:text-text-muted focus:border-neon"
          />
        </div>

        <div className="mb-5">
          <label className="label-nb mb-1.5 block">OCR Secret Key</label>
          <input
            type="password"
            value={form.ocrSecretKey}
            onChange={(event) => setForm({ ...form, ocrSecretKey: event.target.value })}
            placeholder="Enter OCR secret key"
            className="w-full border-2 border-border bg-input p-2.5 font-mono text-sm text-text-primary outline-none transition-colors placeholder:text-text-muted focus:border-neon"
          />
        </div>

        <div className="mb-6">
          <label className="label-nb mb-1.5 block">Theme</label>
          <div className="flex gap-0">
            {(["dark", "light"] as const).map((theme) => (
              <button
                key={theme}
                type="button"
                onClick={() => {
                  setForm({ ...form, theme });
                  applyTheme(theme);
                }}
                className={`flex-1 cursor-pointer border-2 p-2.5 font-display text-xs font-semibold tracking-wider transition-colors ${
                  form.theme === theme
                    ? "border-neon bg-neon text-black"
                    : "border-border bg-transparent text-text-dim hover:border-text-primary"
                }`}
              >
                {theme === "dark" ? "Dark" : "Light"}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          <button type="button" className="btn-nb flex-1" onClick={handleClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn-nb btn-nb-primary flex-1"
            onClick={() => {
              onSave(form.ocrProvider === "tencent" ? { ...form, ocrProvider: "baidu" } : form);
              onClose();
            }}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
