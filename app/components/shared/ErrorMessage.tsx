// app/components/shared/ErrorMessage.tsx

export default function ErrorMessage({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="card-nb text-center py-8" style={{ borderColor: '#ff1744' }}>
      <div className="text-[#ff1744] text-lg font-bold mb-2">ERROR</div>
      <p className="text-text-dim text-sm mb-4">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-nb" style={{ borderColor: '#ff1744', color: '#ff1744' }}>
          RETRY
        </button>
      )}
    </div>
  );
}
