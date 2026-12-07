import { useState } from "react";
import useFetch from "../../hooks/useFetch";
import useToast from "../../hooks/useToast";
import {
  getAlbumsAdmin, createAlbum, updateAlbum, deleteAlbum,
  getAdminGalleries, createGallery, updateGallery, deleteGallery,
} from "../../services/adminService";
import { getErrorMessage } from "../../services/api";
import { formatDateShort } from "../../utils/format";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import EmptyState from "../../components/common/EmptyState";
import Toast from "../../components/common/Toast";
import ConfirmModal from "../../components/common/ConfirmModal";
import ImageInput from "../../components/common/ImageInput";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const YT = /^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\//i;
const EMPTY_ALBUM = { title: "", description: "", event_date: "" };
const EMPTY_ITEM = { type: "foto", caption: "", video_url: "" };

function validateAlbum(v, file) {
  const e = {};
  if (!v.title.trim()) e.title = "Nama album wajib diisi.";
  if (file && !TYPES.includes(file.type)) e.cover = "Sampul harus berformat JPG, PNG, atau WEBP.";
  else if (file && file.size > 4 * 1024 * 1024) e.cover = "Ukuran sampul maksimal 4 MB.";
  return e;
}

function validateItem(v, files) {
  const e = {};
  if (v.type === "foto") {
    if (files.length === 0) e.image = "Pilih minimal satu foto.";
    else if (files.some((f) => !TYPES.includes(f.type))) e.image = "Semua foto harus berformat JPG, PNG, atau WEBP.";
    else if (files.some((f) => f.size > 4 * 1024 * 1024)) e.image = "Setiap foto maksimal 4 MB.";
  } else if (!v.video_url.trim()) {
    e.video_url = "Tautan YouTube wajib diisi.";
  } else if (!YT.test(v.video_url.trim())) {
    e.video_url = "Tautan harus dari YouTube.";
  }
  if (v.caption.length > 200) e.caption = "Keterangan maksimal 200 karakter.";
  return e;
}

export default function GalleryManage() {
  const toast = useToast();
  const albums = useFetch(getAlbumsAdmin);

  const [openAlbum, setOpenAlbum] = useState(null); // album yang sedang dibuka
  const items = useFetch(
    () => (openAlbum ? getAdminGalleries(openAlbum.id) : Promise.resolve({ data: [] })),
    [openAlbum?.id]
  );

  // Form album
  const [aForm, setAForm] = useState(null);
  const [aFile, setAFile] = useState(null);
  const [aEditId, setAEditId] = useState(null);
  const [aCover, setACover] = useState(null);
  const [aErrors, setAErrors] = useState({});

  // Form item
  const [iForm, setIForm] = useState(null);
  const [iFiles, setIFiles] = useState([]);
  const [iErrors, setIErrors] = useState({});

  const [edit, setEdit] = useState(null); // { id, caption, album_id }
  const [saving, setSaving] = useState(false);
  const [target, setTarget] = useState(null); // { kind: "album" | "item", data }
  const [busy, setBusy] = useState(false);

  /* ---------- Album ---------- */
  const openCreateAlbum = () => {
    setAForm(EMPTY_ALBUM); setAFile(null); setACover(null); setAEditId(null); setAErrors({});
  };
  const openEditAlbum = (a) => {
    setAForm({ title: a.title, description: a.description || "", event_date: a.event_date || "" });
    setAFile(null); setACover(a.cover_url); setAEditId(a.id); setAErrors({});
  };

  const onSubmitAlbum = async (e) => {
    e.preventDefault();
    const errs = validateAlbum(aForm, aFile);
    setAErrors(errs);
    if (Object.keys(errs).length) return;

    const fd = new FormData();
    fd.append("title", aForm.title.trim());
    fd.append("description", aForm.description.trim());
    if (aForm.event_date) fd.append("event_date", aForm.event_date);
    if (aFile) fd.append("cover", aFile);

    setSaving(true);
    try {
      const res = aEditId ? await updateAlbum(aEditId, fd) : await createAlbum(fd);
      toast.success(res.message);
      setAForm(null);
      albums.reload();
      if (openAlbum && aEditId === openAlbum.id) setOpenAlbum(res.data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  /* ---------- Item (foto/video) ---------- */
  const openCreateItem = () => { setIForm(EMPTY_ITEM); setIFiles([]); setIErrors({}); };

  const onSubmitItem = async (e) => {
    e.preventDefault();
    const errs = validateItem(iForm, iFiles);
    setIErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      if (iForm.type === "foto") {
        // Satu permintaan per foto; keterangan dipakai untuk semuanya
        for (const file of iFiles) {
          const fd = new FormData();
          fd.append("album_id", openAlbum.id);
          fd.append("type", "foto");
          fd.append("caption", iForm.caption.trim());
          fd.append("image", file);
          await createGallery(fd);
        }
        toast.success(`${iFiles.length} foto berhasil ditambahkan.`);
      } else {
        const fd = new FormData();
        fd.append("album_id", openAlbum.id);
        fd.append("type", "video");
        fd.append("caption", iForm.caption.trim());
        fd.append("video_url", iForm.video_url.trim());
        await createGallery(fd);
        toast.success("Video berhasil ditambahkan.");
      }
      setIForm(null);
      items.reload();
      albums.reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
      items.reload();
      albums.reload();
    } finally {
      setSaving(false);
    }
  };

  const onSaveEdit = async (e) => {
    e.preventDefault();
    if (edit.caption.length > 200) return;
    setSaving(true);
    try {
      await updateGallery(edit.id, {
        caption: edit.caption.trim() || null,
        album_id: edit.album_id,
      });
      toast.success("Data berhasil diperbarui.");
      setEdit(null);
      items.reload();
      albums.reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async () => {
    setBusy(true);
    try {
      if (target.kind === "album") {
        await deleteAlbum(target.data.id);
        toast.success("Album dan isinya dihapus.");
        if (openAlbum?.id === target.data.id) setOpenAlbum(null);
      } else {
        await deleteGallery(target.data.id);
        toast.success("Item dihapus.");
        items.reload();
      }
      setTarget(null);
      albums.reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  /* ---------- Tampilan ---------- */
  return (
    <>
      {!openAlbum ? (
        <>
          <div className="admin-heading d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div>
              <h2>Galeri</h2>
              <p className="text-muted-soft mb-0">Kelompokkan foto dan video dalam album kegiatan.</p>
            </div>
            <button className="btn-gold" onClick={openCreateAlbum}>
              <i className="bi bi-plus-lg me-1"></i>Buat Album
            </button>
          </div>

          {albums.loading && <Loader />}
          {albums.error && <ErrorMessage message={albums.error} onRetry={albums.reload} />}

          {!albums.loading && !albums.error && albums.data && (
            albums.data.data.length === 0
              ? <div className="card-soft"><EmptyState icon="bi-images" title="Belum ada album" text="Klik Buat Album, misalnya Natal 2026 atau Bazar." /></div>
              : <div className="row g-3">
                  {albums.data.data.map((a) => (
                    <div className="col-6 col-md-4 col-xl-3" key={a.id}>
                      <div className="card-soft gallery-item h-100 d-flex flex-column">
                        <button type="button" className="album-admin-cover" onClick={() => setOpenAlbum(a)}>
                          {a.cover_url
                            ? <img src={a.cover_url} alt={a.title} loading="lazy" />
                            : <div className="album-empty"><i className="bi bi-images"></i></div>}
                        </button>
                        <div className="p-2 flex-grow-1">
                          <strong>{a.title}</strong>
                          <div className="small text-muted-soft">
                            {a.items_count} item{a.event_date ? ` · ${formatDateShort(a.event_date)}` : ""}
                          </div>
                        </div>
                        <div className="d-flex gap-1 p-2 pt-0">
                          <button className="btn btn-sm btn-outline-secondary rounded-pill flex-grow-1" onClick={() => setOpenAlbum(a)}>
                            <i className="bi bi-folder2-open"></i> Buka
                          </button>
                          <button className="btn btn-sm btn-outline-secondary rounded-pill" onClick={() => openEditAlbum(a)} aria-label="Ubah album">
                            <i className="bi bi-pencil"></i>
                          </button>
                          <button className="btn btn-sm btn-outline-danger rounded-pill" onClick={() => setTarget({ kind: "album", data: a })} aria-label="Hapus album">
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
          )}
        </>
      ) : (
        <>
          <div className="admin-heading d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div>
              <button className="btn btn-sm btn-outline-secondary rounded-pill mb-2" onClick={() => setOpenAlbum(null)}>
                <i className="bi bi-arrow-left me-1"></i>Semua album
              </button>
              <h2>{openAlbum.title}</h2>
              <p className="text-muted-soft mb-0">Foto dan video dalam album ini.</p>
            </div>
            <button className="btn-gold" onClick={openCreateItem}>
              <i className="bi bi-plus-lg me-1"></i>Tambah Foto/Video
            </button>
          </div>

          {items.loading && <Loader />}
          {items.error && <ErrorMessage message={items.error} onRetry={items.reload} />}

          {!items.loading && !items.error && items.data && (
            items.data.data.length === 0
              ? <div className="card-soft"><EmptyState icon="bi-images" title="Album masih kosong" text="Klik Tambah Foto/Video untuk mengisi album." /></div>
              : <div className="row g-3">
                  {items.data.data.map((g) => (
                    <div className="col-6 col-md-4 col-xl-3" key={g.id}>
                      <div className="card-soft gallery-item h-100 d-flex flex-column">
                        {g.type === "foto"
                          ? <img src={g.image_url} alt={g.caption || "Foto"} className="gallery-admin-thumb" loading="lazy" />
                          : <a href={g.video_url} target="_blank" rel="noreferrer" className="gallery-admin-thumb img-placeholder">
                              <i className="bi bi-play-circle"></i>
                            </a>}
                        <div className="p-2 flex-grow-1">
                          <span className={`badge-status ${g.type === "foto" ? "badge-status-selesai" : "badge-status-didukung"}`}>
                            {g.type === "foto" ? "Foto" : "Video"}
                          </span>
                          <p className="small mt-2 mb-0 text-clamp">{g.caption || <em className="text-muted-soft">Tanpa keterangan</em>}</p>
                        </div>
                        <div className="d-flex gap-1 p-2 pt-0">
                          <button className="btn btn-sm btn-outline-secondary rounded-pill flex-grow-1"
                            onClick={() => setEdit({ id: g.id, caption: g.caption || "", album_id: g.album_id })}>
                            <i className="bi bi-pencil"></i> Ubah
                          </button>
                          <button className="btn btn-sm btn-outline-danger rounded-pill" onClick={() => setTarget({ kind: "item", data: g })} aria-label="Hapus">
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
          )}
        </>
      )}

      {/* Modal album */}
      {aForm && (
        <div className="modal-backdrop-soft" onClick={() => setAForm(null)} role="dialog" aria-modal="true">
          <div className="card-soft modal-card p-4" onClick={(e) => e.stopPropagation()}>
            <h5 className="mb-3">{aEditId ? "Ubah Album" : "Buat Album"}</h5>
            <form onSubmit={onSubmitAlbum} noValidate>
              <div className="mb-3">
                <label htmlFor="a-title" className="form-label fw-semibold">Nama Album</label>
                <input id="a-title" className={`form-control ${aErrors.title ? "is-invalid" : ""}`}
                  value={aForm.title} maxLength={150} placeholder="Contoh: Natal 2026"
                  onChange={(e) => { setAForm({ ...aForm, title: e.target.value }); setAErrors({ ...aErrors, title: undefined }); }} />
                {aErrors.title && <div className="invalid-feedback">{aErrors.title}</div>}
              </div>
              <div className="mb-3">
                <label htmlFor="a-date" className="form-label fw-semibold">Tanggal Kegiatan (opsional)</label>
                <input id="a-date" type="date" className="form-control" value={aForm.event_date}
                  onChange={(e) => setAForm({ ...aForm, event_date: e.target.value })} />
              </div>
              <div className="mb-3">
                <label htmlFor="a-desc" className="form-label fw-semibold">Deskripsi (opsional)</label>
                <textarea id="a-desc" rows="2" className="form-control" value={aForm.description} maxLength={1000}
                  onChange={(e) => setAForm({ ...aForm, description: e.target.value })} />
              </div>
              <ImageInput id="a-cover" label="Sampul (opsional)" currentUrl={aCover} file={aFile} error={aErrors.cover}
                onChange={(f) => { setAFile(f); setAErrors({ ...aErrors, cover: undefined }); }}
                hint="Kosongkan agar memakai foto pertama di album. Disarankan rasio 4:5." />
              <div className="d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-outline-secondary rounded-pill" onClick={() => setAForm(null)} disabled={saving}>Batal</button>
                <button type="submit" className="btn-gold" disabled={saving}>{saving ? "Menyimpan..." : "Simpan"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal tambah foto/video */}
      {iForm && (
        <div className="modal-backdrop-soft" onClick={() => setIForm(null)} role="dialog" aria-modal="true">
          <div className="card-soft modal-card p-4" onClick={(e) => e.stopPropagation()}>
            <h5 className="mb-3">Tambah ke "{openAlbum.title}"</h5>
            <form onSubmit={onSubmitItem} noValidate>
              <div className="mb-3">
                <label htmlFor="i-type" className="form-label fw-semibold">Jenis</label>
                <select id="i-type" className="form-select" value={iForm.type}
                  onChange={(e) => { setIForm({ ...iForm, type: e.target.value }); setIFiles([]); setIErrors({}); }}>
                  <option value="foto">Foto</option>
                  <option value="video">Video (YouTube)</option>
                </select>
              </div>

              {iForm.type === "foto" ? (
                <div className="mb-3">
                  <label htmlFor="i-files" className="form-label fw-semibold">Foto (boleh pilih banyak)</label>
                  <input id="i-files" type="file" multiple accept="image/png,image/jpeg,image/webp"
                    className={`form-control ${iErrors.image ? "is-invalid" : ""}`}
                    onChange={(e) => { setIFiles([...e.target.files]); setIErrors({ ...iErrors, image: undefined }); }} />
                  {iErrors.image && <div className="invalid-feedback">{iErrors.image}</div>}
                  <div className="form-text">
                    {iFiles.length > 0 ? `${iFiles.length} foto dipilih. ` : ""}JPG, PNG, atau WEBP, maksimal 4 MB per foto. Disarankan potret 4:5 (contoh 1080x1350).
                  </div>
                </div>
              ) : (
                <div className="mb-3">
                  <label htmlFor="i-video" className="form-label fw-semibold">Tautan YouTube</label>
                  <input id="i-video" className={`form-control ${iErrors.video_url ? "is-invalid" : ""}`}
                    value={iForm.video_url} placeholder="https://www.youtube.com/watch?v=..."
                    onChange={(e) => { setIForm({ ...iForm, video_url: e.target.value }); setIErrors({ ...iErrors, video_url: undefined }); }} />
                  {iErrors.video_url && <div className="invalid-feedback">{iErrors.video_url}</div>}
                </div>
              )}

              <div className="mb-4">
                <label htmlFor="i-caption" className="form-label fw-semibold">Keterangan (opsional)</label>
                <input id="i-caption" className={`form-control ${iErrors.caption ? "is-invalid" : ""}`}
                  value={iForm.caption} maxLength={200}
                  onChange={(e) => setIForm({ ...iForm, caption: e.target.value })} />
                {iErrors.caption && <div className="invalid-feedback">{iErrors.caption}</div>}
              </div>

              <div className="d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-outline-secondary rounded-pill" onClick={() => setIForm(null)} disabled={saving}>Batal</button>
                <button type="submit" className="btn-gold" disabled={saving}>{saving ? "Mengunggah..." : "Simpan"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal ubah keterangan / pindah album */}
      {edit && (
        <div className="modal-backdrop-soft" onClick={() => setEdit(null)} role="dialog" aria-modal="true">
          <div className="card-soft modal-card p-4" onClick={(e) => e.stopPropagation()}>
            <h5 className="mb-3">Ubah Item</h5>
            <form onSubmit={onSaveEdit}>
              <div className="mb-3">
                <label htmlFor="e-caption" className="form-label fw-semibold">Keterangan</label>
                <input id="e-caption" className="form-control" value={edit.caption} maxLength={200}
                  onChange={(e) => setEdit({ ...edit, caption: e.target.value })} />
              </div>
              <div className="mb-4">
                <label htmlFor="e-album" className="form-label fw-semibold">Pindahkan ke album</label>
                <select id="e-album" className="form-select" value={edit.album_id || ""}
                  onChange={(e) => setEdit({ ...edit, album_id: Number(e.target.value) })}>
                  {albums.data?.data.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
                </select>
              </div>
              <div className="d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-outline-secondary rounded-pill" onClick={() => setEdit(null)} disabled={saving}>Batal</button>
                <button type="submit" className="btn-gold" disabled={saving}>{saving ? "Menyimpan..." : "Simpan"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(target)}
        title={target?.kind === "album" ? "Hapus album?" : "Hapus item?"}
        text={
          target?.kind === "album"
            ? `Album "${target.data.title}" beserta ${target.data.items_count} item di dalamnya akan dihapus permanen.`
            : "Item ini akan dihapus permanen."
        }
        busy={busy}
        onConfirm={onDelete}
        onCancel={() => setTarget(null)}
      />
      <Toast toast={toast.toast} onClose={toast.close} />
    </>
  );
}