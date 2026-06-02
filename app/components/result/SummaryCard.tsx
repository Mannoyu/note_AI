// app/components/result/SummaryCard.tsx

import { IconSummary } from "../icons";

export default function SummaryCard({ text }: { text: string }) {
  return (
    <div className="card-nb card-summary">
      <h3 className="flex items-center gap-1.5 font-display font-bold text-xs uppercase tracking-wider mb-2 text-neon">
        <IconSummary /> SUMMARY
      </h3>
      <p className="text-sm text-text-dim leading-relaxed">{text}</p>
    </div>
  );
}
