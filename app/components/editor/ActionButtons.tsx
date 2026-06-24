// app/components/editor/ActionButtons.tsx

import { IconFileText, IconQuiz, IconSave, IconSparkle } from "../icons";
import { AIMode } from "@/app/lib/types";

export default function ActionButtons({
  mode,
  hasPendingOcr = false,
  onSummarize,
  onQuiz,
  onSave,
  onStartFresh,
  canStartFresh = false,
}: {
  mode: AIMode;
  hasPendingOcr?: boolean;
  onSummarize: () => void;
  onQuiz: () => void;
  onSave: () => void;
  onStartFresh: () => void;
  canStartFresh?: boolean;
}) {
  const isBusy = mode !== "idle";
  const disableActions = isBusy || hasPendingOcr;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-0">
        <button
          onClick={onSummarize}
          disabled={disableActions}
          className="btn-nb btn-nb-primary flex-1 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <IconSparkle />
          {mode === "summarizing" ? "..." : "AI SUMMARIZE"}
        </button>
        <button
          onClick={onQuiz}
          disabled={disableActions}
          className="btn-nb flex-1 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <IconQuiz />
          {mode === "quiz" ? "..." : "QUIZ"}
        </button>
        <button
          onClick={onSave}
          disabled={disableActions}
          className="btn-nb btn-nb-ghost flex-1 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <IconSave />
          {mode === "saving" ? "..." : "SAVE"}
        </button>
      </div>
      <button
        onClick={onStartFresh}
        disabled={isBusy || !canStartFresh}
        className="btn-nb btn-nb-ghost w-full disabled:cursor-not-allowed disabled:opacity-50"
      >
        <IconFileText />
        NEW NOTE
      </button>
      {hasPendingOcr && (
        <p className="font-mono text-[11px] text-text-muted">
          Wait for OCR to finish before summarizing, quizzing, or saving.
        </p>
      )}
    </div>
  );
}
