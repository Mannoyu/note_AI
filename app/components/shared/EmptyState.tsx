// app/components/shared/EmptyState.tsx
import React from "react";

export default function EmptyState({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center gap-3">
      <div className="text-text-muted opacity-30 mb-1">{icon}</div>
      <h3 className="font-display font-bold text-text-dim uppercase tracking-wider text-sm">{title}</h3>
      <p className="font-mono text-xs text-text-muted max-w-xs">{description}</p>
    </div>
  );
}
