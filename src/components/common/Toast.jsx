export default function Toast({ toast, onClose }) {
  if (!toast) return null;

  return (
    <div className="toast-box">
      <div className={`alert alert-${toast.type} d-flex justify-content-between align-items-center mb-0 shadow`} role="alert">
        <span>{toast.text}</span>
        <button type="button" className="btn-close ms-3" onClick={onClose} aria-label="Tutup"></button>
      </div>
    </div>
  );
}