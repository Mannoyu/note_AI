// app/components/result/QuizCard.tsx

import { IconHelp } from "../icons";
import { QuizItem } from "@/app/lib/types";

export default function QuizCard({ items }: { items: QuizItem[] }) {
  return (
    <div className="card-nb card-quiz">
      <h3 className="flex items-center gap-1.5 font-display font-bold text-xs uppercase tracking-wider mb-3" style={{ color: "var(--purple-accent)" }}>
        <IconHelp /> QUIZ ({items.length} ITEMS)
      </h3>
      {items.map((item, i) => (
        <div key={item.id} className={`py-3 ${i > 0 ? "border-t border-border" : "pt-0"}`}>
          <div className="font-display font-bold text-sm text-text-primary mb-1.5">
            Q{i + 1} — {item.question}
          </div>
          {item.type === "choice" && item.options && (
            <div className="flex flex-col gap-0.5 mb-1.5">
              {item.options.map((opt, j) => {
                const label = String.fromCharCode(65 + j);
                const isCorrectAnswer = opt === item.answer || opt.startsWith(item.answer.split(" — ")[0]);
                return (
                  <div
                    key={j}
                    className={`font-mono text-xs py-0.5 px-2 ${isCorrectAnswer ? "text-neon font-semibold" : "text-text-dim"}`}
                  >
                    [{label}] {opt}{isCorrectAnswer ? " ✓" : ""}
                  </div>
                );
              })}
            </div>
          )}
          <div className="inline-block font-mono text-xs text-neon font-semibold px-2 py-1" style={{ background: "var(--neon-soft)" }}>
            → {item.answer}
          </div>
        </div>
      ))}
    </div>
  );
}
