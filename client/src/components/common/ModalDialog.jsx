import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

/**
 * Accessible native modal dialog wrapper using top-layer showModal(),
 * Esc handling, and optional light-dismiss backdrop fallback.
 */
export const ModalDialog = ({
  open,
  onClose,
  title,
  subtitle = '',
  headerActions = null,
  maxWidthClass = 'max-w-lg',
  printable = false,
  children,
}) => {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Safari fallback for closedby="any" light dismiss without mutating body overflow
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    const handlePointerDown = (e) => {
      pressedOutside = isOutside(e);
    };

    const handlePointerUp = (e) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, []);

  const handleClose = () => {
    if (dialogRef.current) {
      dialogRef.current.returnValue = '';
    }
    onClose?.();
  };

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby={titleId}
      onClose={handleClose}
      className={`m-auto w-[calc(100%-2rem)] ${maxWidthClass} rounded-2xl border border-brand-subtle bg-white p-0 text-ink-primary shadow-2xl overflow-hidden max-h-[90vh] ${
        printable ? 'printable-dialog' : ''
      }`}
    >
      <div className="flex flex-col max-h-[90vh]">
        <div className="px-5 py-4 border-b border-brand-subtle bg-brand-cream/50 flex items-center justify-between gap-3 no-print">
          <div className="min-w-0">
            <h1 id={titleId} className="font-serif text-lg font-bold text-brand-forest truncate">
              {title}
            </h1>
            {subtitle && <p className="text-[11px] text-ink-secondary mt-0.5">{subtitle}</p>}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {headerActions}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close modal"
              className="p-1.5 rounded-lg text-ink-secondary hover:text-brand-forest hover:bg-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto flex-1">{children}</div>
      </div>
    </dialog>
  );
};

export default ModalDialog;
