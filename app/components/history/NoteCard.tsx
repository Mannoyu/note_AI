// app/components/history/NoteCard.tsx

import { Note } from "@/app/lib/types";
import { IconBulb, IconClock, IconQuiz, IconSummary } from "../icons";

export default function NoteCard({
  note,
  onClick,
  selectionMode = false,
  selected = false,
}: {
  note: Note;
  onClick: () => void;
  selectionMode?: boolean;
  selected?: boolean;
}) {
  const updatedAt = new Date(note.updatedAt);
  const updatedDate = updatedAt.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const updatedTime = updatedAt.toLocaleTimeString("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const aiTags = [
    note.summary ? "summary" : null,
    note.supplement ? "supplement" : null,
    note.quiz.length > 0 ? "quiz" : null,
  ].filter(Boolean) as Array<"summary" | "supplement" | "quiz">;

  return (
    <div
      onClick={onClick}
      className={`card-nb cursor-pointer group ${
        selected
          ? "border-neon"
          : selectionMode
            ? "border-text-muted/60 hover:border-text-primary"
            : "hover:border-neon"
      }`}
    >
      <div className="mb-2 flex items-start justify-between gap-3">
        <div className="min-w-0">
          {selectionMode && (
            <div
              className={`mb-1 inline-flex border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                selected ? "border-neon bg-neon text-black" : "border-border text-text-muted"
              }`}
            >
              {selected ? "Selected" : "Select"}
            </div>
          )}
          <h3 className="min-w-0 font-display font-bold text-sm text-text-primary transition-colors group-hover:text-neon">
          {note.title}
          </h3>
        </div>
        <div className="flex flex-shrink-0 flex-col items-end gap-0.5 font-mono text-[11px] text-text-muted">
          <span className="flex items-center gap-1">
            <IconClock size={12} /> {updatedTime}
          </span>
          <span>{updatedDate}</span>
        </div>
      </div>
      <p className="mb-3 line-clamp-2 font-mono text-xs leading-relaxed text-text-dim">
        {note.content.slice(0, 120)}
        {note.content.length > 120 ? "..." : ""}
      </p>
      <div className="flex flex-wrap gap-2">
        {aiTags.length > 0 ? (
          <>
            {aiTags.includes("summary") && (
              <div className="flex items-center gap-1 border border-neon/40 px-2 py-1 font-mono text-[11px] uppercase tracking-wider text-neon">
                <IconSummary size={12} /> Summary
              </div>
            )}
            {aiTags.includes("supplement") && (
              <div className="flex items-center gap-1 border px-2 py-1 font-mono text-[11px] uppercase tracking-wider text-[var(--cyan-accent)]">
                <IconBulb size={12} /> Supplement
              </div>
            )}
            {aiTags.includes("quiz") && (
              <div className="flex items-center gap-1 border px-2 py-1 font-mono text-[11px] uppercase tracking-wider text-[var(--purple-accent)]">
                <IconQuiz size={12} /> Quiz
              </div>
            )}
          </>
        ) : (
          <div className="flex items-center gap-1 border border-border px-2 py-1 font-mono text-[11px] uppercase tracking-wider text-text-muted">
            No AI results
          </div>
        )}
      </div>
    </div>
  );
}
