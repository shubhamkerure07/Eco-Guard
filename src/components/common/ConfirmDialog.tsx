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
      className="fixed inset-0 z-[65] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="bg-[var(--card)] text-[var(--foreground)] border border-[var(--border)] rounded-xl max-w-md w-full overflow-hidden shadow-2xl">
        <div className="px-5 py-3.5 bg-[var(--muted)] border-b border-[var(--border)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle
              className={`w-4 h-4 ${danger ? 'text-[#e57368]' : 'text-[#d49a42]'}`}
            />
            <h2 id="confirm-dialog-title" className="text-base font-bold">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">{message}</p>
          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onCancel}
              disabled={busy}
              className="px-4 py-2 text-xs font-medium border border-[var(--border)] rounded-lg hover:bg-[var(--muted)]"
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={busy}
              className={`px-4 py-2 text-xs font-semibold rounded-lg disabled:opacity-60 ${
                danger
                  ? 'bg-[#b73b2e] text-white hover:bg-[#9c2f24]'
                  : 'bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] hover:opacity-90'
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
