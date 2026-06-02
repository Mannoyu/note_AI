// app/components/result/SupplementCard.tsx

import { IconBulb } from "../icons";

export default function SupplementCard({ text }: { text: string }) {
  return (
    <div className="card-nb card-supplement">
      <h3 className="flex items-center gap-1.5 font-display font-bold text-xs uppercase tracking-wider mb-2" style={{ color: "var(--cyan-accent)" }}>
        <IconBulb /> SUPPLEMENT
      </h3>
      <p className="text-sm text-text-dim leading-relaxed whitespace-pre-line">{text}</p>
    </div>
  );
}
