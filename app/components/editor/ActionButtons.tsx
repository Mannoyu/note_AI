// app/components/editor/ActionButtons.tsx

import { IconSparkle, IconQuiz, IconSave } from "../icons";
import { AIMode } from "@/app/lib/types";

export default function ActionButtons({
  mode,
  onSummarize,
  onQuiz,
  onSave,
}: {
  mode: AIMode;
  onSummarize: () => void;
  onQuiz: () => void;
  onSave: () => void;
}) {
  const isBusy = mode !== "idle";

  return (
    <div className="flex gap-0">
      <button
        onClick={onSummarize}
        disabled={isBusy}
        className="btn-nb btn-nb-primary flex-1"
      >
        <IconSparkle />
        {mode === "summarizing" ? "..." : "AI SUMMARIZE"}
      </button>
      <button
        onClick={onQuiz}
        disabled={isBusy}
        className="btn-nb flex-1"
      >
        <IconQuiz />
        QUIZ
      </button>
      <button onClick={onSave} className="btn-nb btn-nb-ghost flex-1">
        <IconSave />
        SAVE
      </button>
    </div>
  );
}
