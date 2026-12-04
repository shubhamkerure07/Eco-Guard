import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      className="fixed inset-0 z-[65] bg-black/50 flex items-center justify-center p-4"
    >
      <div className="bg-white border border-[#D5DCD2] rounded-sm max-w-md w-full overflow-hidden shadow-xl">
        <div className="px-5 py-3.5 bg-[#FBFBF8] border-b border-[#D5DCD2] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle
              className={`w-4 h-4 ${danger ? 'text-[#8C3325]' : 'text-[#D49A42]'}`}
            />
            <h2 id="confirm-dialog-title" className="font-display text-base font-bold text-[#173D32]">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="text-[#526057] hover:text-[#173D32]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <p className="text-sm text-[#4A554E] leading-relaxed">{message}</p>
          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onCancel}
              disabled={busy}
              className="px-4 py-2 text-xs font-medium border border-[#D5DCD2] rounded-sm hover:border-[#173D32]"
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={busy}
              className={`px-4 py-2 text-xs font-semibold text-white rounded-sm disabled:opacity-60 ${
                danger
                  ? 'bg-[#8C3325] hover:bg-[#73281C]'
                  : 'bg-[#173D32] hover:bg-[#32745A]'
              }`}
            >
              {busy ? 'Processing...' : confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
