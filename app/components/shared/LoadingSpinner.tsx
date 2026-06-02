// app/components/shared/LoadingSpinner.tsx

export default function LoadingSpinner({ text = "PROCESSING..." }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-text-muted">
      <div className="w-8 h-8 border-2 border-border border-t-neon animate-spin" />
      <span className="font-mono text-xs tracking-widest uppercase">{text}</span>
    </div>
  );
}
