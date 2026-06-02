// app/history/page.tsx
"use client";

import { useState, useEffect } from "react";
import Navbar from "@/app/components/Navbar";
import SettingsModal from "@/app/components/SettingsModal";
import SearchBar from "@/app/components/history/SearchBar";
import NoteList from "@/app/components/history/NoteList";
import ConfirmDialog from "@/app/components/shared/ConfirmDialog";
import { Note, Settings } from "@/app/lib/types";
import { getAllNotes, deleteNote } from "@/app/lib/db";

const DEFAULT_SETTINGS: Settings = {
  deepseekApiKey: process.env.NEXT_PUBLIC_DEEPSEEK_API_KEY || "",
  ocrProvider: "baidu",
  ocrApiKey: process.env.NEXT_PUBLIC_BAIDU_OCR_API_KEY || "",
  ocrSecretKey: process.env.NEXT_PUBLIC_BAIDU_OCR_SECRET_KEY || "",
  theme: "dark",
};

export default function HistoryPage() {
  const [search, setSearch] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Note | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);

  useEffect(() => {
    getAllNotes().then((list) => setNotes(list.sort((a, b) => b.createdAt - a.createdAt)));
  }, []);

  const filtered = notes.filter(
    (n) =>
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.content.toLowerCase().includes(search.toLowerCase())
  );

  async function handleDelete(note: Note) {
    await deleteNote(note.id);
    setNotes((prev) => prev.filter((n) => n.id !== note.id));
    setDeleteTarget(null);
    setSelectedNote(null);
  }

  return (
    <>
      <Navbar onOpenSettings={() => setSettingsOpen(true)} />
      <SettingsModal
        open={settingsOpen}
        settings={settings}
        onClose={() => setSettingsOpen(false)}
        onSave={(s) => {
          setSettings(s);
          localStorage.setItem("notes-settings", JSON.stringify(s));
        }}
      />

      <div className="max-w-[800px] mx-auto p-6">
        <h1 className="font-display font-bold text-lg uppercase tracking-wider mb-6 text-text-primary">
          HISTORY
        </h1>

        <div className="mb-6">
          <SearchBar value={search} onChange={setSearch} />
        </div>

        <NoteList notes={filtered} onSelect={setSelectedNote} />

        {/* Note detail drawer */}
        {selectedNote && (
          <div className="fixed inset-0 z-40 flex justify-end" onClick={() => setSelectedNote(null)}>
            <div className="absolute inset-0 bg-black/60" />
            <div
              className="relative w-full max-w-[500px] bg-surface border-l-2 border-border p-6 overflow-y-auto z-50"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display font-bold uppercase tracking-wider text-sm text-text-primary">
                  {selectedNote.title}
                </h2>
                <button
                  onClick={() => setSelectedNote(null)}
                  className="text-text-muted hover:text-text-primary text-xl leading-none cursor-pointer bg-transparent border-none"
                >
                  ✕
                </button>
              </div>

              <div className="font-mono text-xs text-text-muted mb-4">
                {new Date(selectedNote.createdAt).toLocaleString("zh-CN")}
              </div>

              <div className="mb-4">
                <div className="label-nb mb-1">CONTENT</div>
                <pre className="font-mono text-sm text-text-dim whitespace-pre-wrap bg-input p-3 border-2 border-border">
                  {selectedNote.content}
                </pre>
              </div>

              {selectedNote.summary && (
                <div className="mb-4">
                  <div className="label-nb mb-1 text-neon">SUMMARY</div>
                  <p className="text-sm text-text-dim">{selectedNote.summary}</p>
                </div>
              )}

              {selectedNote.supplement && (
                <div className="mb-4">
                  <div className="label-nb mb-1" style={{ color: "var(--cyan-accent)" }}>SUPPLEMENT</div>
                  <p className="text-sm text-text-dim whitespace-pre-line">{selectedNote.supplement}</p>
                </div>
              )}

              {selectedNote.quiz.length > 0 && (
                <div className="mb-4">
                  <div className="label-nb mb-1" style={{ color: "var(--purple-accent)" }}>QUIZ</div>
                  {selectedNote.quiz.map((q, i) => (
                    <div key={q.id} className="mb-2">
                      <div className="font-display font-bold text-sm text-text-primary">Q{i + 1}: {q.question}</div>
                      <div className="font-mono text-xs text-neon mt-0.5">→ {q.answer}</div>
                    </div>
                  ))}
                </div>
              )}

              <button
                onClick={() => {
                  setDeleteTarget(selectedNote);
                }}
                className="btn-nb w-full mt-4"
                style={{ borderColor: '#ff1744', color: '#ff1744' }}
              >
                DELETE NOTE
              </button>
            </div>
          </div>
        )}

        <ConfirmDialog
          open={!!deleteTarget}
          title="DELETE NOTE"
          message="This action cannot be undone. Delete this note permanently?"
          onConfirm={() => handleDelete(deleteTarget!)}
          onCancel={() => setDeleteTarget(null)}
        />
      </div>
    </>
  );
}
