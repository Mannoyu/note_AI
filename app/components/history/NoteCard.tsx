// app/components/history/NoteCard.tsx

import { Note } from "@/app/lib/types";
import { IconCalendar, IconSummary } from "../icons";

export default function NoteCard({
  note,
  onClick,
}: {
  note: Note;
  onClick: () => void;
}) {
  const date = new Date(note.createdAt);
  const dateStr = date.toLocaleDateString("zh-CN", { year: "numeric", month: "2-digit", day: "2-digit" });

  return (
    <div
      onClick={onClick}
      className="card-nb cursor-pointer hover:border-neon group"
    >
      <div className="flex items-start justify-between mb-2">
        <h3 className="font-display font-bold text-sm text-text-primary group-hover:text-neon transition-colors">
          {note.title}
        </h3>
        <span className="font-mono text-xs text-text-muted flex items-center gap-1 flex-shrink-0 ml-2">
          <IconCalendar size={12} /> {dateStr}
        </span>
      </div>
      <p className="text-xs text-text-dim line-clamp-2 mb-2 font-mono leading-relaxed">
        {note.content.slice(0, 120)}
        {note.content.length > 120 ? "..." : ""}
      </p>
      {note.summary && (
        <div className="flex items-center gap-1 text-xs text-neon font-mono">
          <IconSummary size={12} /> HAS SUMMARY
        </div>
      )}
    </div>
  );
}
