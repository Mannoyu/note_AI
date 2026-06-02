"use client";

import { useState } from "react";
import Navbar from "./components/Navbar";
import SettingsModal from "./components/SettingsModal";
import NotePanel from "./components/editor/NotePanel";
import ResultPanel from "./components/result/ResultPanel";
import { ImageItem, Settings, AIMode, QuizItem } from "./lib/types";
import { MOCK_SUMMARY, MOCK_SUPPLEMENT, MOCK_QUIZ } from "./lib/mock-data";

const DEFAULT_SETTINGS: Settings = {
  deepseekApiKey: "",
  ocrProvider: "baidu",
  ocrApiKey: "",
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

  function handleSummarize() {
    setMode("summarizing");
    // Mock: simulate 1.5s delay then show mock data
    setTimeout(() => {
      setSummary(MOCK_SUMMARY);
      setSupplement(MOCK_SUPPLEMENT);
      setMode("idle");
    }, 1500);
  }

  function handleQuiz() {
    setMode("quiz");
    setTimeout(() => {
      setQuiz(MOCK_QUIZ);
      setMode("idle");
    }, 1200);
  }

  function handleSave() {
    setMode("saving");
    setTimeout(() => {
      setMode("idle");
    }, 500);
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
            onAddImage={(img) => setImages([...images, img])}
            onRemoveImage={(id) => setImages(images.filter((i) => i.id !== id))}
            mode={mode}
            onSummarize={handleSummarize}
            onQuiz={handleQuiz}
            onSave={handleSave}
          />
        </div>

        {/* Right panel */}
        <div className="flex-1 p-6 overflow-y-auto bg-root">
          <ResultPanel mode={mode} summary={summary} supplement={supplement} quiz={quiz} />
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
