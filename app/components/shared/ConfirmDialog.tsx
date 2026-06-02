// app/components/shared/ConfirmDialog.tsx

export default function ConfirmDialog({
  open,
  title,
  message,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={onCancel}>
      <div className="card-nb max-w-sm w-full mx-4" onClick={(e) => e.stopPropagation()}>
        <h3 className="font-display font-bold uppercase text-sm mb-2">{title}</h3>
        <p className="text-text-dim text-sm mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="btn-nb flex-1">CANCEL</button>
          <button
            onClick={onConfirm}
            className="btn-nb flex-1"
            style={{ borderColor: '#ff1744', color: '#ff1744' }}
          >
            CONFIRM
          </button>
        </div>
      </div>
    </div>
  );
}
