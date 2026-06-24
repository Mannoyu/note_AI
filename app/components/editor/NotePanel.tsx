// app/components/editor/NotePanel.tsx

import MarkdownEditor from "./MarkdownEditor";
import ImageUploader from "./ImageUploader";
import ActionButtons from "./ActionButtons";
import { IconCalendar, IconClock, IconEdit } from "../icons";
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
  onStartFresh,
  canStartFresh = false,
  ocrBusy,
  workspaceLabel,
  workspaceTitle,
  workspaceDetail,
  statusMessage,
  statusTone = "muted",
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
  onStartFresh: () => void;
  canStartFresh?: boolean;
  ocrBusy?: Set<string>;
  workspaceLabel: string;
  workspaceTitle: string;
  workspaceDetail: string;
  statusMessage?: string;
  statusTone?: "muted" | "success" | "warning";
}) {
  const today = new Date();
  const hasPendingOcr = (ocrBusy?.size ?? 0) > 0;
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

      <div className="border-2 border-border bg-input px-4 py-3">
        <div className="mb-1 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-text-muted">
          <IconEdit size={13} />
          {workspaceLabel}
        </div>
        <div className="break-words text-sm font-semibold text-text-primary">{workspaceTitle}</div>
        <div className="mt-1 flex items-center gap-1.5 font-mono text-xs text-text-dim">
          <IconClock size={13} />
          {workspaceDetail}
        </div>
      </div>

      {statusMessage && (
        <div
          className={`border-l-2 pl-3 font-mono text-[11px] uppercase tracking-wider ${
            statusTone === "success"
              ? "border-neon text-neon"
              : statusTone === "warning"
                ? "border-[#f59e0b] text-[#f59e0b]"
                : "border-border text-text-muted"
          }`}
        >
          {statusMessage}
        </div>
      )}

      <MarkdownEditor value={content} onChange={onContentChange} />

      <ImageUploader images={images} onAdd={onAddImage} onRemove={onRemoveImage} ocrBusy={ocrBusy} />

      <ActionButtons
        mode={mode}
        hasPendingOcr={hasPendingOcr}
        onSummarize={onSummarize}
        onQuiz={onQuiz}
        onSave={onSave}
        onStartFresh={onStartFresh}
        canStartFresh={canStartFresh}
      />
    </div>
  );
}
