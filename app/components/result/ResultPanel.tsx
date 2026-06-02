// app/components/result/ResultPanel.tsx

import SummaryCard from "./SummaryCard";
import SupplementCard from "./SupplementCard";
import QuizCard from "./QuizCard";
import LoadingSpinner from "../shared/LoadingSpinner";
import EmptyState from "../shared/EmptyState";
import ErrorMessage from "../shared/ErrorMessage";
import { IconSparkle } from "../icons";
import { AIMode, QuizItem } from "@/app/lib/types";

export default function ResultPanel({
  mode,
  summary,
  supplement,
  quiz,
  error,
}: {
  mode: AIMode;
  summary: string;
  supplement: string;
  quiz: QuizItem[];
  error?: string;
}) {
  const hasResults = summary || supplement || quiz.length > 0;
  const isLoading = mode === "summarizing" || mode === "quiz";

  return (
    <div className="flex flex-col gap-4">
      <div className="label-nb flex items-center gap-2">
        :: ANALYSIS ::
        <span className="flex-1 h-0.5 bg-border" />
      </div>

      {error && !isLoading && (
        <ErrorMessage message={error} />
      )}

      {isLoading ? (
        <LoadingSpinner text={mode === "summarizing" ? "AI SUMMARIZING..." : "GENERATING QUIZ..."} />
      ) : !hasResults && !error ? (
        <EmptyState
          icon={<IconSparkle size={40} />}
          title="NO RESULTS YET"
          description="Write some notes and click AI Summarize to see results here"
        />
      ) : (
        <>
          {summary && <SummaryCard text={summary} />}
          {supplement && <SupplementCard text={supplement} />}
          {quiz.length > 0 && <QuizCard items={quiz} />}
        </>
      )}
    </div>
  );
}
