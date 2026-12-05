import { useEffect, useId, useRef } from 'react';
import { Button } from './Button.jsx';
import styles from './ConfirmDialog.module.css';

/**
 * A real modal question (native <dialog>: focus is trapped, Esc cancels,
 * the page behind is inert). Used before actions that cannot be undone.
 */
export function ConfirmDialog({ open, title, body, confirmLabel, cancelLabel, tone = 'danger', busy = false, error = null, onConfirm, onCancel }) {
  const ref = useRef(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal?.();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onCancel();
      }}
    >
      <h2 id={titleId} className={styles.title}>
        {title}
      </h2>
      {body && <p className={styles.body}>{body}</p>}
      {error && <p className={styles.error} role="alert">{error}</p>}
      <div className={styles.actions}>
        <Button variant={tone} loading={busy} onClick={onConfirm}>
          {confirmLabel}
        </Button>
        <Button variant="secondary" disabled={busy} onClick={onCancel}>
          {cancelLabel}
        </Button>
      </div>
    </dialog>
  );
}
