"use client";

import { Note } from "@/app/lib/types";
import { IconX } from "../icons";
import useDismissibleLayer from "../shared/useDismissibleLayer";

interface NoteDetailDrawerProps {
  note: Note;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export default function NoteDetailDrawer({ note, onClose, onEdit, onDelete }: NoteDetailDrawerProps) {
  useDismissibleLayer({ onClose });

  return (
    <div className="fixed inset-0 z-40 flex justify-end" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60" />
      <aside
        aria-label="Note details"
        className="relative z-50 flex h-full w-full max-w-[520px] flex-col overflow-y-auto border-l-2 border-border bg-surface p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="label-nb mb-1">NOTE DETAILS</div>
            <h2 className="truncate font-display text-sm font-bold tracking-wider text-text-primary">
              {note.title}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close note details"
            className="cursor-pointer border-none bg-transparent p-0 text-text-muted transition-colors hover:text-text-primary"
            onClick={onClose}
          >
            <IconX />
          </button>
        </div>

        <div className="mb-4 font-mono text-xs text-text-muted">
          Created at {new Date(note.createdAt).toLocaleString("zh-CN")}
        </div>

        <div className="mb-4">
          <div className="label-nb mb-1">CONTENT</div>
          <pre className="whitespace-pre-wrap border-2 border-border bg-input p-3 font-mono text-sm text-text-dim">
            {note.content}
          </pre>
        </div>

        {note.images.length > 0 && (
          <div className="mb-4">
            <div className="label-nb mb-2">ATTACHMENTS ({note.images.length})</div>
            <div className="flex flex-col gap-3">
              {note.images.map((image) => (
                <div key={image.id} className="border-2 border-border bg-input p-3">
                  <div className="mb-1 break-all font-mono text-xs text-text-primary">{image.name}</div>
                  <div className="text-xs text-text-dim whitespace-pre-line">
                    {image.ocrText || "No OCR text captured for this image."}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {note.summary && (
          <div className="mb-4">
            <div className="label-nb mb-1 text-neon">SUMMARY</div>
            <p className="whitespace-pre-line text-sm leading-relaxed text-text-dim">{note.summary}</p>
          </div>
        )}

        {note.supplement && (
          <div className="mb-4">
            <div className="label-nb mb-1" style={{ color: "var(--cyan-accent)" }}>
              SUPPLEMENT
            </div>
            <p className="whitespace-pre-line text-sm leading-relaxed text-text-dim">{note.supplement}</p>
          </div>
        )}

        {note.quiz.length > 0 && (
          <div className="mb-4">
            <div className="label-nb mb-2" style={{ color: "var(--purple-accent)" }}>
              QUIZ
            </div>
            <div className="flex flex-col gap-3">
              {note.quiz.map((question, index) => (
                <div key={question.id}>
                  <div className="font-display text-sm font-bold text-text-primary">
                    Q{index + 1}: {question.question}
                  </div>
                  <div className="mt-1 whitespace-pre-line font-mono text-xs text-neon">
                    Answer: {question.answer}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-auto flex flex-col gap-3 pt-4">
          <button type="button" className="btn-nb btn-nb-primary w-full" onClick={onEdit}>
            Edit / Backfill To Home
          </button>
          <button
            type="button"
            className="btn-nb w-full"
            onClick={onDelete}
            style={{ borderColor: "#ff1744", color: "#ff1744" }}
          >
            Delete This Note
          </button>
        </div>
      </aside>
    </div>
  );
}
