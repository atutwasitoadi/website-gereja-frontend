import { useState } from "react";
import useFetch from "../../hooks/useFetch";
import useToast from "../../hooks/useToast";
import { getMembers, createMember, updateMember, deleteMember } from "../../services/adminService";
import { getErrorMessage } from "../../services/api";
import { useProfile } from "../../context/ProfileContext";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import EmptyState from "../../components/common/EmptyState";
import Toast from "../../components/common/Toast";
import ConfirmModal from "../../components/common/ConfirmModal";
import ImageInput from "../../components/common/ImageInput";

const EMPTY = { name: "", position: "", sort_order: "" };
const TYPES = ["image/jpeg", "image/png", "image/webp"];

function validate(v, file) {
  const e = {};
  if (!v.name.trim()) e.name = "Nama wajib diisi.";
  if (!v.position.trim()) e.position = "Jabatan wajib diisi.";
  if (v.sort_order !== "" && !/^\d+$/.test(String(v.sort_order))) e.sort_order = "Urutan harus berupa angka.";
  if (file && !TYPES.includes(file.type)) e.photo = "Foto harus berformat JPG, PNG, atau WEBP.";
  else if (file && file.size > 2 * 1024 * 1024) e.photo = "Ukuran foto maksimal 2 MB.";
  return e;
}

export default function OrganizationManage() {
  const { data, loading, error, reload } = useFetch(getMembers);
  const { refresh } = useProfile();
  const toast = useToast();

  const [form, setForm] = useState(null);
  const [file, setFile] = useState(null);
  const [currentUrl, setCurrentUrl] = useState(null);
  const [editId, setEditId] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const openCreate = () => {
    setForm(EMPTY); setFile(null); setCurrentUrl(null); setEditId(null); setErrors({});
  };
  const openEdit = (m) => {
    setForm({ name: m.name, position: m.position, sort_order: String(m.sort_order) });
    setFile(null); setCurrentUrl(m.photo_url); setEditId(m.id); setErrors({});
  };
  const closeForm = () => { setForm(null); setEditId(null); };

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: undefined });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(form, file);
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const fd = new FormData();
    fd.append("name", form.name.trim());
    fd.append("position", form.position.trim());
    if (form.sort_order !== "") fd.append("sort_order", form.sort_order);
    if (file) fd.append("photo", file);

    setSaving(true);
    try {
      if (editId) await updateMember(editId, fd);
      else await createMember(fd);
      toast.success(editId ? "Data berhasil diperbarui." : "Anggota berhasil ditambahkan.");
      closeForm();
      reload();
      refresh();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async () => {
    setBusy(true);
    try {
      await deleteMember(target.id);
      toast.success("Anggota dihapus.");
      setTarget(null);
      reload();
      refresh();
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="admin-heading d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <h2>Struktur Organisasi</h2>
          <p className="text-muted-soft mb-0">Tampil di halaman Tentang Gereja, diurutkan dari angka terkecil.</p>
        </div>
        <button className="btn-gold" onClick={openCreate}>
          <i className="bi bi-plus-lg me-1"></i>Tambah Anggota
        </button>
      </div>

      {loading && <Loader />}
      {error && <ErrorMessage message={error} onRetry={reload} />}

      {!loading && !error && data && (
        data.data.length === 0
          ? <div className="card-soft"><EmptyState icon="bi-people" title="Belum ada anggota" text="Klik Tambah Anggota untuk memulai." /></div>
          : <div className="card-soft table-wrap">
              <table className="table table-admin align-middle mb-0">
                <thead>
                  <tr><th>Urutan</th><th>Foto</th><th>Nama</th><th>Jabatan</th><th className="text-end">Aksi</th></tr>
                </thead>
                <tbody>
                  {data.data.map((m) => (
                    <tr key={m.id}>
                      <td>{m.sort_order}</td>
                      <td>
                        {m.photo_url
                          ? <img src={m.photo_url} alt="" className="thumb-round" />
                          : <div className="thumb-round thumb-empty"><i className="bi bi-person"></i></div>}
                      </td>
                      <td><strong>{m.name}</strong></td>
                      <td>{m.position}</td>
                      <td className="text-end actions-cell">
                        <button className="btn btn-sm btn-outline-secondary rounded-pill me-1" onClick={() => openEdit(m)}>
                          <i className="bi bi-pencil"></i> Edit
                        </button>
                        <button className="btn btn-sm btn-outline-danger rounded-pill" onClick={() => setTarget(m)}>
                          <i className="bi bi-trash"></i>
                        </button>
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
            <h5 className="mb-3">{editId ? "Edit Anggota" : "Tambah Anggota"}</h5>
            <form onSubmit={onSubmit} noValidate>
              <div className="mb-3">
                <label htmlFor="name" className="form-label fw-semibold">Nama</label>
                <input id="name" name="name" className={`form-control ${errors.name ? "is-invalid" : ""}`}
                  value={form.name} onChange={onChange} maxLength={100} />
                {errors.name && <div className="invalid-feedback">{errors.name}</div>}
              </div>
              <div className="mb-3">
                <label htmlFor="position" className="form-label fw-semibold">Jabatan</label>
                <input id="position" name="position" className={`form-control ${errors.position ? "is-invalid" : ""}`}
                  value={form.position} onChange={onChange} maxLength={100} />
                {errors.position && <div className="invalid-feedback">{errors.position}</div>}
              </div>
              <div className="mb-3">
                <label htmlFor="sort_order" className="form-label fw-semibold">Urutan (opsional)</label>
                <input id="sort_order" name="sort_order" inputMode="numeric"
                  className={`form-control ${errors.sort_order ? "is-invalid" : ""}`}
                  value={form.sort_order} onChange={onChange} placeholder="1" />
                {errors.sort_order && <div className="invalid-feedback">{errors.sort_order}</div>}
                <div className="form-text">Angka kecil tampil lebih dulu. Kosongkan untuk ditaruh di akhir.</div>
              </div>
              <ImageInput id="photo" label="Foto (opsional)" currentUrl={currentUrl} file={file} error={errors.photo}
                onChange={(f) => { setFile(f); setErrors({ ...errors, photo: undefined }); }}
                hint="JPG, PNG, atau WEBP. Maksimal 2 MB." />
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
        title="Hapus anggota?"
        text={target ? `${target.name} akan dihapus dari struktur organisasi.` : ""}
        busy={busy}
        onConfirm={onDelete}
        onCancel={() => setTarget(null)}
      />
      <Toast toast={toast.toast} onClose={toast.close} />
    </>
  );
}