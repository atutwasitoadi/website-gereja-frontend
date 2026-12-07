import { useState } from "react";
import useFetch from "../../hooks/useFetch";
import useToast from "../../hooks/useToast";
import { getAdminNews, createNews, updateNews, deleteNews } from "../../services/adminService";
import { getErrorMessage } from "../../services/api";
import { formatDateShort } from "../../utils/format";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import EmptyState from "../../components/common/EmptyState";
import Pagination from "../../components/common/Pagination";
import Toast from "../../components/common/Toast";
import ConfirmModal from "../../components/common/ConfirmModal";
import ImageInput from "../../components/common/ImageInput";

const EMPTY = { title: "", excerpt: "", content: "", published_at: "" };
const MAX_SIZE = 2 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

function validate(v, file) {
  const e = {};
  if (!v.title.trim()) e.title = "Judul wajib diisi.";
  if (!v.content.trim()) e.content = "Isi berita wajib diisi.";
  if (v.excerpt.length > 300) e.excerpt = "Ringkasan maksimal 300 karakter.";
  if (file && !TYPES.includes(file.type)) e.image = "Gambar harus berformat JPG, PNG, atau WEBP.";
  else if (file && file.size > MAX_SIZE) e.image = "Ukuran gambar maksimal 2 MB.";
  return e;
}

export default function NewsManage() {
  const [page, setPage] = useState(1);
  const { data, loading, error, reload } = useFetch(() => getAdminNews(page), [page]);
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
  const openEdit = (n) => {
    setForm({
      title: n.title,
      excerpt: n.excerpt || "",
      content: n.content || "",
      published_at: n.published_at ? String(n.published_at).slice(0, 10) : "",
    });
    setFile(null); setCurrentUrl(n.image_url); setEditId(n.id); setErrors({});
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
    fd.append("title", form.title.trim());
    fd.append("excerpt", form.excerpt.trim());
    fd.append("content", form.content.trim());
    if (form.published_at) fd.append("published_at", form.published_at);
    if (file) fd.append("image", file);

    setSaving(true);
    try {
      if (editId) await updateNews(editId, fd);
      else await createNews(fd);
      toast.success(editId ? "Berita berhasil diperbarui." : "Berita berhasil ditambahkan.");
      closeForm();
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async () => {
    setBusy(true);
    try {
      await deleteNews(target.id);
      toast.success("Berita dihapus.");
      setTarget(null);
      if (data.data.length === 1 && page > 1) setPage(page - 1);
      else reload();
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const isScheduled = (n) => n.published_at && new Date(n.published_at) > new Date();

  return (
    <>
      <div className="admin-heading d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <h2>Berita</h2>
          <p className="text-muted-soft mb-0">Berita dan kegiatan yang tampil di website jemaat.</p>
        </div>
        <button className="btn-gold" onClick={openCreate}>
          <i className="bi bi-plus-lg me-1"></i>Tambah Berita
        </button>
      </div>

      {loading && <Loader />}
      {error && <ErrorMessage message={error} onRetry={reload} />}

      {!loading && !error && data && (
        data.data.length === 0
          ? <div className="card-soft"><EmptyState icon="bi-newspaper" title="Belum ada berita" text="Klik Tambah Berita untuk menulis berita pertama." /></div>
          : <>
              <div className="card-soft table-wrap">
                <table className="table table-admin align-middle mb-0">
                  <thead>
                    <tr><th>Gambar</th><th>Judul</th><th>Publikasi</th><th>Status</th><th className="text-end">Aksi</th></tr>
                  </thead>
                  <tbody>
                    {data.data.map((n) => (
                      <tr key={n.id}>
                        <td>
                          {n.image_url
                            ? <img src={n.image_url} alt="" className="thumb-sm" />
                            : <div className="thumb-sm thumb-empty"><i className="bi bi-image"></i></div>}
                        </td>
                        <td><strong>{n.title}</strong></td>
                        <td>{formatDateShort(n.published_at)}</td>
                        <td>
                          {isScheduled(n)
                            ? <span className="badge-status badge-status-didukung">Terjadwal</span>
                            : <span className="badge-status badge-status-selesai">Terbit</span>}
                        </td>
                        <td className="text-end actions-cell">
                          <button className="btn btn-sm btn-outline-secondary rounded-pill me-1" onClick={() => openEdit(n)}>
                            <i className="bi bi-pencil"></i> Edit
                          </button>
                          <button className="btn btn-sm btn-outline-danger rounded-pill" onClick={() => setTarget(n)}>
                            <i className="bi bi-trash"></i>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={data.meta.current_page} lastPage={data.meta.last_page} onChange={setPage} />
            </>
      )}

      {form && (
        <div className="modal-backdrop-soft" onClick={closeForm} role="dialog" aria-modal="true">
          <div className="card-soft modal-card modal-wide p-4" onClick={(e) => e.stopPropagation()}>
            <h5 className="mb-3">{editId ? "Edit Berita" : "Tambah Berita"}</h5>
            <form onSubmit={onSubmit} noValidate>
              <div className="mb-3">
                <label htmlFor="title" className="form-label fw-semibold">Judul</label>
                <input id="title" name="title" className={`form-control ${errors.title ? "is-invalid" : ""}`}
                  value={form.title} onChange={onChange} maxLength={200} />
                {errors.title && <div className="invalid-feedback">{errors.title}</div>}
              </div>

              <div className="mb-3">
                <label htmlFor="excerpt" className="form-label fw-semibold">Ringkasan (opsional)</label>
                <textarea id="excerpt" name="excerpt" rows="2" className={`form-control ${errors.excerpt ? "is-invalid" : ""}`}
                  value={form.excerpt} onChange={onChange} maxLength={300} />
                {errors.excerpt && <div className="invalid-feedback">{errors.excerpt}</div>}
                <div className="form-text text-end">{form.excerpt.length}/300</div>
              </div>

              <div className="mb-3">
                <label htmlFor="content" className="form-label fw-semibold">Isi Berita</label>
                <textarea id="content" name="content" rows="8" className={`form-control ${errors.content ? "is-invalid" : ""}`}
                  value={form.content} onChange={onChange} />
                {errors.content && <div className="invalid-feedback">{errors.content}</div>}
              </div>

              <div className="row g-3">
                <div className="col-md-5">
                  <label htmlFor="published_at" className="form-label fw-semibold">Tanggal Publikasi</label>
                  <input id="published_at" name="published_at" type="date" className="form-control"
                    value={form.published_at} onChange={onChange} />
                  <div className="form-text">Kosongkan untuk terbit hari ini. Tanggal mendatang = terjadwal.</div>
                </div>
                <div className="col-md-7">
                  <ImageInput
                    id="image" label="Gambar (opsional)" currentUrl={currentUrl}
                    file={file} onChange={(f) => { setFile(f); setErrors({ ...errors, image: undefined }); }}
                    hint="JPG, PNG, atau WEBP. Maksimal 2 MB." error={errors.image}
                  />
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2 mt-2">
                <button type="button" className="btn btn-outline-secondary rounded-pill" onClick={closeForm} disabled={saving}>Batal</button>
                <button type="submit" className="btn-gold" disabled={saving}>{saving ? "Menyimpan..." : "Simpan"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(target)}
        title="Hapus berita?"
        text={target ? `Berita "${target.title}" akan dihapus permanen.` : ""}
        busy={busy}
        onConfirm={onDelete}
        onCancel={() => setTarget(null)}
      />
      <Toast toast={toast.toast} onClose={toast.close} />
    </>
  );
}