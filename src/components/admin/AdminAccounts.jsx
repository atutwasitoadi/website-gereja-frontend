import { useState } from "react";
import useFetch from "../../hooks/useFetch";
import { getAdmins, createAdmin, deleteAdmin } from "../../services/adminService";
import { getErrorMessage } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import Loader from "../common/Loader";
import ErrorMessage from "../common/ErrorMessage";
import ConfirmModal from "../common/ConfirmModal";

const EMPTY = { name: "", email: "", password: "", password_confirmation: "" };

function validate(v) {
  const e = {};
  if (!v.name.trim()) e.name = "Nama wajib diisi.";
  if (!v.email.trim()) e.email = "Email wajib diisi.";
  else if (!/^\S+@\S+\.\S+$/.test(v.email)) e.email = "Format email tidak valid.";
  if (v.password.length < 8) e.password = "Password minimal 8 karakter.";
  if (v.password_confirmation !== v.password) e.password_confirmation = "Konfirmasi tidak cocok.";
  return e;
}

export default function AdminAccounts({ onNotify }) {
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch(getAdmins);

  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const openCreate = () => { setForm(EMPTY); setErrors({}); };
  const closeForm = () => setForm(null);

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: undefined });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      const res = await createAdmin({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        password_confirmation: form.password_confirmation,
      });
      onNotify("success", res.message);
      closeForm();
      reload();
    } catch (err) {
      onNotify("error", getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async () => {
    setBusy(true);
    try {
      const res = await deleteAdmin(target.id);
      onNotify("success", res.message);
      setTarget(null);
      reload();
    } catch (err) {
      onNotify("error", getErrorMessage(err));
      setTarget(null);
    } finally {
      setBusy(false);
    }
  };

  const field = (name, label, type = "text", auto) => (
    <div className="mb-3">
      <label htmlFor={`adm-${name}`} className="form-label fw-semibold">{label}</label>
      <input id={`adm-${name}`} name={name} type={type} autoComplete={auto}
        className={`form-control ${errors[name] ? "is-invalid" : ""}`}
        value={form[name]} onChange={onChange} />
      {errors[name] && <div className="invalid-feedback">{errors[name]}</div>}
    </div>
  );

  return (
    <div className="card-soft p-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h5 className="mb-0">Akun Admin</h5>
        <button type="button" className="btn-gold" onClick={openCreate}>
          <i className="bi bi-person-plus me-1"></i>Tambah Admin
        </button>
      </div>

      {loading && <Loader />}
      {error && <ErrorMessage message={error} onRetry={reload} />}

      {!loading && !error && data && (
        <div className="table-wrap">
          <table className="table table-admin align-middle mb-0">
            <thead>
              <tr><th>Nama</th><th>Email</th><th className="text-end">Aksi</th></tr>
            </thead>
            <tbody>
              {data.data.map((a) => (
                <tr key={a.id}>
                  <td>
                    <strong>{a.name}</strong>
                    {a.id === user?.id && <span className="badge-status badge-status-selesai ms-2">Anda</span>}
                  </td>
                  <td>{a.email}</td>
                  <td className="text-end actions-cell">
                    {a.id !== user?.id && (
                      <button type="button" className="btn btn-sm btn-outline-danger rounded-pill" onClick={() => setTarget(a)}>
                        <i className="bi bi-trash"></i> Hapus
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {form && (
        <div className="modal-backdrop-soft" onClick={closeForm} role="dialog" aria-modal="true">
          <div className="card-soft modal-card p-4" onClick={(e) => e.stopPropagation()}>
            <h5 className="mb-3">Tambah Akun Admin</h5>
            <form onSubmit={onSubmit} noValidate>
              {field("name", "Nama", "text", "off")}
              {field("email", "Email", "email", "off")}
              {field("password", "Password (minimal 8 karakter)", "password", "new-password")}
              {field("password_confirmation", "Ulangi Password", "password", "new-password")}
              <div className="d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-outline-secondary rounded-pill" onClick={closeForm} disabled={saving}>Batal</button>
                <button type="submit" className="btn-gold" disabled={saving}>{saving ? "Menyimpan..." : "Simpan"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(target)}
        title="Hapus akun admin?"
        text={target ? `Akun ${target.name} (${target.email}) akan dihapus dan tidak bisa login lagi.` : ""}
        busy={busy}
        onConfirm={onDelete}
        onCancel={() => setTarget(null)}
      />
    </div>
  );
}