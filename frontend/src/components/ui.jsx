"use client";

import { AlertTriangle, LoaderCircle, SearchX, X } from "lucide-react";

export function Modal({ title, subtitle, children, onClose, wide = false }) {
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className={`modal-card ${wide ? "wide" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="modal-header">
          <div>
            <h2 id="modal-title">{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close">
            <X size={19} />
          </button>
        </header>
        {children}
      </section>
    </div>
  );
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel = "Confirm",
  onConfirm,
  onClose,
  danger = true,
}) {
  return (
    <Modal title={title} onClose={onClose}>
      <div className="confirm-copy">
        <span className={danger ? "danger-icon" : "warning-icon"}>
          <AlertTriangle size={22} />
        </span>
        <p>{message}</p>
      </div>
      <div className="modal-actions">
        <button className="button secondary" onClick={onClose}>
          Cancel
        </button>
        <button
          className={`button ${danger ? "danger" : "primary"}`}
          onClick={onConfirm}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export function Field({
  label,
  hint,
  error,
  as = "input",
  children,
  ...props
}) {
  const Component = as;
  return (
    <label className={`field ${error ? "has-error" : ""}`}>
      <span className="field-label">{label}</span>
      {children || <Component {...props} />}
      {error ? (
        <small className="field-error">{error}</small>
      ) : hint ? (
        <small>{hint}</small>
      ) : null}
    </label>
  );
}

export function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <header className="page-header">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </header>
  );
}

export function LoadingState({ cards = 3 }) {
  return (
    <div className="skeleton-grid" aria-label="Loading">
      {Array.from({ length: cards }).map((_, index) => (
        <div className="skeleton-card" key={index}>
          <span />
          <strong />
          <i />
        </div>
      ))}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state-card error-state">
      <AlertTriangle size={28} />
      <h3>Couldn’t load this section</h3>
      <p>{message || "We couldn’t load this information. Please try again."}</p>
      {onRetry && (
        <button className="button secondary" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, message, action, icon: Icon = SearchX }) {
  return (
    <div className="state-card empty-state">
      <span className="state-icon">
        <Icon size={24} />
      </span>
      <h3>{title}</h3>
      <p>{message}</p>
      {action}
    </div>
  );
}

export function SubmitButton({ busy, children, className = "primary" }) {
  return (
    <button className={`button ${className}`} disabled={busy} type="submit">
      {busy && <LoaderCircle className="spin" size={17} />}
      {children}
    </button>
  );
}

export function StatusBadge({ children, tone = "neutral" }) {
  return <span className={`status-badge ${tone}`}>{children}</span>;
}
