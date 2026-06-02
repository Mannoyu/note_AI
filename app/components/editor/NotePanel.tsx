// app/components/editor/NotePanel.tsx

import MarkdownEditor from "./MarkdownEditor";
import ImageUploader from "./ImageUploader";
import ActionButtons from "./ActionButtons";
import { IconCalendar } from "../icons";
import { ImageItem, AIMode } from "@/app/lib/types";

export default function NotePanel({
  content,
  onContentChange,
  images,
  onAddImage,
  onRemoveImage,
  mode,
  onSummarize,
  onQuiz,
  onSave,
  ocrBusy,
}: {
  content: string;
  onContentChange: (v: string) => void;
  images: ImageItem[];
  onAddImage: (img: ImageItem) => void;
  onRemoveImage: (id: string) => void;
  mode: AIMode;
  onSummarize: () => void;
  onQuiz: () => void;
  onSave: () => void;
  ocrBusy?: Set<string>;
}) {
  const today = new Date();
  const dateStr = today
    .toISOString()
    .slice(0, 10)
    .replace(/-/g, ".")
    .concat(` _ ${today.toLocaleDateString("en-US", { weekday: "long" }).toUpperCase()}`);

  return (
    <div className="flex flex-col gap-4">
      <div className="font-mono text-xs font-medium text-neon tracking-wider uppercase flex items-center gap-1.5 py-0.5 border-b border-neon-soft">
        <IconCalendar /> {dateStr}
      </div>

      <MarkdownEditor value={content} onChange={onContentChange} />

      <ImageUploader images={images} onAdd={onAddImage} onRemove={onRemoveImage} ocrBusy={ocrBusy} />

      <ActionButtons mode={mode} onSummarize={onSummarize} onQuiz={onQuiz} onSave={onSave} />
    </div>
  );
}
