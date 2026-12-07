export default function ConfirmModal({ open, title, text, confirmLabel = "Hapus", busy, onConfirm, onCancel }) {
  if (!open) return null;

  return (
    <div className="modal-backdrop-soft" onClick={onCancel} role="dialog" aria-modal="true">
      <div className="card-soft modal-card p-4" onClick={(e) => e.stopPropagation()}>
        <h5>{title}</h5>
        <p className="text-muted-soft">{text}</p>
        <div className="d-flex justify-content-end gap-2">
          <button className="btn btn-outline-secondary rounded-pill" onClick={onCancel} disabled={busy}>Batal</button>
          <button className="btn btn-danger rounded-pill px-4" onClick={onConfirm} disabled={busy}>
            {busy ? "Memproses..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}