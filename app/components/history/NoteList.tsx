// app/components/history/NoteList.tsx

import { Note } from "@/app/lib/types";
import NoteCard from "./NoteCard";
import EmptyState from "../shared/EmptyState";
import { IconSummary } from "../icons";

function groupByDate(notes: Note[]): Map<string, Note[]> {
  const map = new Map<string, Note[]>();
  notes.forEach((n) => {
    const key = new Date(n.createdAt).toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    const existing = map.get(key) || [];
    existing.push(n);
    map.set(key, existing);
  });
  return map;
}

export default function NoteList({
  notes,
  onSelect,
}: {
  notes: Note[];
  onSelect: (note: Note) => void;
}) {
  if (notes.length === 0) {
    return (
      <EmptyState
        icon={<IconSummary size={40} />}
        title="NO NOTES YET"
        description="Saved notes will appear here. Go back to the editor to create one."
      />
    );
  }

  const grouped = groupByDate(notes);

  return (
    <div className="flex flex-col gap-4">
      {Array.from(grouped.entries()).map(([date, items]) => (
        <div key={date}>
          <div className="label-nb mb-2">{date}</div>
          <div className="flex flex-col gap-2">
            {items.map((note) => (
              <NoteCard key={note.id} note={note} onClick={() => onSelect(note)} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
