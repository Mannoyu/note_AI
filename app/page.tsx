"use client";

import { useState } from "react";
import Navbar from "./components/Navbar";
import SettingsModal from "./components/SettingsModal";
import NotePanel from "./components/editor/NotePanel";
import ResultPanel from "./components/result/ResultPanel";
import { ImageItem, Settings, AIMode, QuizItem } from "./lib/types";
import { saveNote } from "./lib/db";

const DEFAULT_SETTINGS: Settings = {
  deepseekApiKey: process.env.NEXT_PUBLIC_DEEPSEEK_API_KEY || "",
  ocrProvider: "baidu",
  ocrApiKey: process.env.NEXT_PUBLIC_BAIDU_OCR_API_KEY || "",
  ocrSecretKey: process.env.NEXT_PUBLIC_BAIDU_OCR_SECRET_KEY || "",
  theme: "dark",
};

export default function HomePage() {
  const [content, setContent] = useState("");
  const [images, setImages] = useState<ImageItem[]>([]);
  const [mode, setMode] = useState<AIMode>("idle");
  const [summary, setSummary] = useState("");
  const [supplement, setSupplement] = useState("");
  const [quiz, setQuiz] = useState<QuizItem[]>([]);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);

  const [error, setError] = useState("");
  const [ocrBusy, setOcrBusy] = useState<Set<string>>(new Set());

  async function handleAddImage(img: ImageItem) {
    const newImages = [...images, img];
    setImages(newImages);

    // Auto OCR
    setOcrBusy((prev) => new Set(prev).add(img.id));
    try {
      const res = await fetch("/api/ocr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: img.dataUrl }),
      });
      const data = await res.json();
      setImages((prev) =>
        prev.map((i) => (i.id === img.id ? { ...i, ocrText: data.text || (res.ok ? "" : `OCR 失败: ${data.error}`) } : i))
      );
    } catch {
      setImages((prev) =>
        prev.map((i) => (i.id === img.id ? { ...i, ocrText: "OCR 请求失败" } : i))
      );
    } finally {
      setOcrBusy((prev) => {
        const next = new Set(prev);
        next.delete(img.id);
        return next;
      });
    }
  }

  async function handleSummarize() {
    if (!content.trim() && images.length === 0) {
      setError("请先输入笔记内容或上传图片");
      return;
    }
    setError("");
    setMode("summarizing");
    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, images }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "请求失败");
      setSummary(data.summary);
      setSupplement(data.supplement);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "AI 总结失败");
    } finally {
      setMode("idle");
    }
  }

  async function handleQuiz() {
    if (!content.trim() && images.length === 0) {
      setError("请先输入笔记内容或上传图片");
      return;
    }
    setError("");
    setMode("quiz");
    try {
      const res = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, summary }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "请求失败");
      setQuiz(data.quiz);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "AI 出题失败");
    } finally {
      setMode("idle");
    }
  }

  async function handleSave() {
    if (!content.trim() && images.length === 0) {
      setError("没有内容可保存");
      return;
    }
    setError("");
    setMode("saving");
    try {
      const title = content.trim().split("\n")[0].replace(/^#+\s*/, "").slice(0, 80) || "Untitled";
      const now = Date.now();
      await saveNote({
        id: crypto.randomUUID(),
        title,
        content,
        images,
        summary,
        supplement,
        quiz,
        createdAt: now,
        updatedAt: now,
      });
      // Toast stays for 1.5s
      await new Promise((r) => setTimeout(r, 1500));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "保存失败");
    } finally {
      setMode("idle");
    }
  }

  function handleSaveSettings(s: Settings) {
    setSettings(s);
    localStorage.setItem("notes-settings", JSON.stringify(s));
  }

  return (
    <>
      <Navbar onOpenSettings={() => setSettingsOpen(true)} />
      <SettingsModal
        open={settingsOpen}
        settings={settings}
        onClose={() => setSettingsOpen(false)}
        onSave={handleSaveSettings}
      />

      <div className="flex h-[calc(100vh-52px)] max-w-[1480px] mx-auto flex-col md:flex-row">
        {/* Left panel */}
        <div className="flex-1 p-6 overflow-y-auto border-b-2 md:border-b-0 md:border-r-2 border-border flex flex-col gap-4">
          <NotePanel
            content={content}
            onContentChange={setContent}
            images={images}
            onAddImage={handleAddImage}
            onRemoveImage={(id) => setImages(images.filter((i) => i.id !== id))}
            mode={mode}
            onSummarize={handleSummarize}
            onQuiz={handleQuiz}
            onSave={handleSave}
            ocrBusy={ocrBusy}
          />
        </div>

        {/* Right panel */}
        <div className="flex-1 p-6 overflow-y-auto bg-root">
          <ResultPanel mode={mode} summary={summary} supplement={supplement} quiz={quiz} error={error} />
        </div>
      </div>

      {/* Toast-like status bar */}
      {mode === "saving" && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 px-6 py-2.5 font-mono text-xs font-semibold tracking-wider uppercase z-50 animate-pulse border-2 bg-elevated"
             style={{ borderColor: "var(--neon)" }}>
          &gt;&gt;&gt; SAVED TO LOCAL STORAGE
        </div>
      )}
    </>
  );
}
