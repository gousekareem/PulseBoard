import { Children, cloneElement, useEffect, useId } from 'react';
import { STATUS_STYLES, SEVERITY_STYLES } from '../utils/format';

export const StatusBadge = ({ status }) => (
  <span
    className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium capitalize ${STATUS_STYLES[status] || 'bg-slate-100'}`}
  >
    {status}
  </span>
);
export const SeverityBadge = ({ severity }) => (
  <span className={`inline-block rounded px-2 py-0.5 text-xs font-bold ${SEVERITY_STYLES[severity] || 'bg-slate-200'}`}>
    {severity}
  </span>
);

export const Skeleton = ({ rows = 3 }) => (
  <div className="space-y-3" aria-busy="true" aria-label="Loading">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="h-12 animate-pulse rounded-md bg-slate-200" />
    ))}
  </div>
);

export const ErrorState = ({ error, onRetry }) => (
  <div className="card border-red-200 bg-red-50 text-sm text-red-800" role="alert">
    <p>{error?.userMessage || error?.message || 'Failed to load data'}</p>
    {onRetry && (
      <button className="btn-ghost mt-2" onClick={onRetry}>
        Retry
      </button>
    )}
  </div>
);

export const EmptyState = ({ title, hint, action }) => (
  <div className="card py-10 text-center">
    <p className="font-medium">{title}</p>
    {hint && <p className="mt-1 text-sm text-slate-500">{hint}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg bg-white p-5 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-900" aria-label="Close">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ConfirmDialog({ title, message, confirmLabel = 'Confirm', onConfirm, onCancel, busy }) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p className="text-sm text-slate-600">{message}</p>
      <div className="mt-5 flex justify-end gap-2">
        <button className="btn-ghost" onClick={onCancel}>
          Cancel
        </button>
        <button className="btn-danger" onClick={onConfirm} disabled={busy}>
          {busy ? 'Working…' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export function Field({ label, error, children }) {
  const id = useId();
  const child = Children.only(children);
  return (
    <div>
      <label className="label" htmlFor={id}>
        {label}
      </label>
      {cloneElement(child, { id, 'aria-invalid': error ? true : undefined })}
      {error && <p className="field-error">{error.message || error}</p>}
    </div>
  );
}

export function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  return (
    <div className="mt-4 flex items-center justify-between text-sm">
      <button className="btn-ghost" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Previous
      </button>
      <span>
        Page {page} of {pages}
      </span>
      <button className="btn-ghost" disabled={page >= pages} onClick={() => onChange(page + 1)}>
        Next
      </button>
    </div>
  );
}
