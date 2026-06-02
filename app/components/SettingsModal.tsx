"use client";

import { useState, useEffect } from "react";
import { Settings } from "@/app/lib/types";
import { IconX } from "./icons";

interface Props {
  open: boolean;
  settings: Settings;
  onClose: () => void;
  onSave: (s: Settings) => void;
}

export default function SettingsModal({ open, settings: initial, onClose, onSave }: Props) {
  const [form, setForm] = useState<Settings>(initial);

  useEffect(() => {
    setForm(initial);
  }, [initial]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={onClose}>
      <div
        className="card-nb max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display font-bold uppercase tracking-wider text-sm">SETTINGS</h2>
          <button onClick={onClose} className="text-text-muted hover:text-text-primary transition-colors cursor-pointer bg-transparent border-none p-0">
            <IconX />
          </button>
        </div>

        {/* DeepSeek API Key */}
        <div className="mb-5">
          <label className="label-nb block mb-1.5">DeepSeek API Key</label>
          <input
            type="password"
            value={form.deepseekApiKey}
            onChange={(e) => setForm({ ...form, deepseekApiKey: e.target.value })}
            placeholder="sk-xxxxxxxxxxxxxxxx"
            className="w-full p-2.5 bg-input border-2 border-border font-mono text-sm text-text-primary outline-none focus:border-neon transition-colors placeholder:text-text-muted"
          />
        </div>

        {/* OCR Provider */}
        <div className="mb-5">
          <label className="label-nb block mb-1.5">OCR Provider</label>
          <div className="flex gap-0">
            {(["baidu", "tencent"] as const).map((p) => (
              <button
                key={p}
                onClick={() => setForm({ ...form, ocrProvider: p })}
                className={`flex-1 p-2.5 font-display font-semibold text-xs uppercase tracking-wider cursor-pointer border-2 transition-colors ${
                  form.ocrProvider === p
                    ? "bg-neon text-black border-neon"
                    : "bg-transparent text-text-dim border-border hover:border-text-primary"
                }`}
              >
                {p === "baidu" ? "Baidu OCR" : "Tencent OCR"}
              </button>
            ))}
          </div>
        </div>

        {/* OCR API Key */}
        <div className="mb-5">
          <label className="label-nb block mb-1.5">OCR API Key</label>
          <input
            type="password"
            value={form.ocrApiKey}
            onChange={(e) => setForm({ ...form, ocrApiKey: e.target.value })}
            placeholder="Baidu OCR API Key..."
            className="w-full p-2.5 bg-input border-2 border-border font-mono text-sm text-text-primary outline-none focus:border-neon transition-colors placeholder:text-text-muted"
          />
        </div>

        {/* OCR Secret Key (Baidu) */}
        <div className="mb-5">
          <label className="label-nb block mb-1.5">OCR Secret Key</label>
          <input
            type="password"
            value={form.ocrSecretKey}
            onChange={(e) => setForm({ ...form, ocrSecretKey: e.target.value })}
            placeholder="Baidu OCR Secret Key..."
            className="w-full p-2.5 bg-input border-2 border-border font-mono text-sm text-text-primary outline-none focus:border-neon transition-colors placeholder:text-text-muted"
          />
        </div>

        {/* Theme */}
        <div className="mb-6">
          <label className="label-nb block mb-1.5">Theme</label>
          <div className="flex gap-0">
            {(["dark", "light"] as const).map((t) => (
              <button
                key={t}
                onClick={() => {
                  setForm({ ...form, theme: t });
                  document.documentElement.setAttribute("data-theme", t);
                }}
                className={`flex-1 p-2.5 font-display font-semibold text-xs uppercase tracking-wider cursor-pointer border-2 transition-colors ${
                  form.theme === t
                    ? "bg-neon text-black border-neon"
                    : "bg-transparent text-text-dim border-border hover:border-text-primary"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button onClick={onClose} className="btn-nb flex-1">CANCEL</button>
          <button
            onClick={() => {
              onSave(form);
              onClose();
            }}
            className="btn-nb btn-nb-primary flex-1"
          >
            SAVE
          </button>
        </div>
      </div>
    </div>
  );
}
