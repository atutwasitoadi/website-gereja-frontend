import { useState } from "react";
import useFetch from "../../hooks/useFetch";
import useToast from "../../hooks/useToast";
import {
  getAdminSchedules, createSchedule, updateSchedule, deleteSchedule, saveProgram,
} from "../../services/adminService";
import { getErrorMessage } from "../../services/api";
import { formatTime } from "../../utils/format";
import {
  KINDS, kindLabel, EXTRA_LABELS, MONTH_NAMES, currentMonth, shiftMonth, formatDayLong,
} from "../../utils/schedule";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import EmptyState from "../../components/common/EmptyState";
import Toast from "../../components/common/Toast";
import ConfirmModal from "../../components/common/ConfirmModal";

const MIMBAR_FIELDS = ["theme", "material", "preacher", "extra"];
const FIELDS_BY_KIND = {
  minggu: MIMBAR_FIELDS,
  hari_raya: MIMBAR_FIELDS,
  kkr: ["theme", "material", "preacher", "purpose", "extra"],
};
const DEFAULT_FIELDS = ["theme", "material", "worship_leader", "preacher", "intercessor"];
const SUNDAY_EXTRA = ["sm_kecil", "sm_besar", "pra_remaja", "remaja", "backing_vokal", "parkir"];
const EXTRA_BY_KIND = { minggu: SUNDAY_EXTRA, hari_raya: SUNDAY_EXTRA, kkr: ["dilkas"] };

const visibleFields = (kind) => FIELDS_BY_KIND[kind] || DEFAULT_FIELDS;

const EMPTY = {
  kind: "minggu", title: "Ibadah Minggu", date: "", is_off: false,
  start_time: "", end_time: "", location: "",
  theme: "", material: "", preacher: "", worship_leader: "", intercessor: "", purpose: "",
  daily_reading: "", description: "", extra: {},
};

const str = (v) => (v == null ? "" : String(v));

function toForm(s) {
  return {
    kind: s.kind || "minggu", title: str(s.title), date: str(s.date).slice(0, 10), is_off: Boolean(s.is_off),
    start_time: formatTime(s.start_time), end_time: formatTime(s.end_time), location: str(s.location),
    theme: str(s.theme), material: str(s.material), preacher: str(s.preacher),
    worship_leader: str(s.worship_leader), intercessor: str(s.intercessor), purpose: str(s.purpose),
    daily_reading: str(s.daily_reading), description: str(s.description), extra: { ...(s.extra || {}) },
  };
}

function validate(v) {
  const e = {};
  if (!v.title.trim()) e.title = "Nama kegiatan wajib diisi.";
  if (!v.date) e.date = "Tanggal wajib diisi.";
  if (v.end_time && !v.start_time) e.start_time = "Isi jam mulai jika jam selesai diisi.";
  if (v.end_time && v.start_time && v.end_time <= v.start_time) {
    e.end_time = "Jam selesai harus setelah jam mulai.";
  }
  return e;
}

function toPayload(f) {
  const vis = visibleFields(f.kind);
  const clean = (v) => (v.trim() ? v.trim() : null);

  const payload = {
    kind: f.kind, title: f.title.trim(), date: f.date, is_off: f.is_off,
    start_time: f.start_time || null, end_time: f.end_time || null,
    location: clean(f.location), daily_reading: clean(f.daily_reading), description: clean(f.description),
  };
  ["theme", "material", "preacher", "worship_leader", "intercessor", "purpose"].forEach((k) => {
    payload[k] = vis.includes(k) ? clean(f[k]) : null;
  });

  const extra = {};
  if (vis.includes("extra")) {
    (EXTRA_BY_KIND[f.kind] || []).forEach((k) => {
      const v = str(f.extra[k]).trim();
      if (v) extra[k] = v;
    });
  }
  payload.extra = Object.keys(extra).length ? extra : null;
  return payload;
}

export default function ScheduleManage() {
  const [month, setMonth] = useState(currentMonth());
  const { data, loading, error, reload } = useFetch(() => getAdminSchedules(month), [month]);
  const toast = useToast();
  const [y, m] = month.split("-").map(Number);

  const [form, setForm] = useState(null);
  const [editId, setEditId] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [prog, setProg] = useState(null);
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const openCreate = () => { setForm({ ...EMPTY, extra: {} }); setEditId(null); setErrors({}); };
  const openEdit = (s) => { setForm(toForm(s)); setEditId(s.id); setErrors({}); };
  const openDuplicate = (s) => {
    setForm({ ...toForm(s), date: "" });
    setEditId(null);
    setErrors({});
  };
  const closeForm = () => { setForm(null); setEditId(null); };

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: undefined });
  };
  const onExtra = (key, value) => setForm({ ...form, extra: { ...form.extra, [key]: value } });

  const onKind = (e) => {
    const next = e.target.value;
    const title = form.title === "" || form.title === kindLabel(form.kind) ? kindLabel(next) : form.title;
    setForm({ ...form, kind: next, title });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      const payload = toPayload(form);
      if (editId) await updateSchedule(editId, payload);
      else await createSchedule(payload);
      toast.success(editId ? "Jadwal berhasil diperbarui." : "Jadwal berhasil ditambahkan.");
      closeForm();
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const onSaveProgram = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const clean = (v) => (str(v).trim() ? str(v).trim() : null);
      const res = await saveProgram(month, {
        edition: clean(prog.edition), theme: clean(prog.theme),
        purpose: clean(prog.purpose), prayer_focus: clean(prog.prayer_focus),
      });
      toast.success(res.message);
      setProg(null);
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
      await deleteSchedule(target.id);
      toast.success("Jadwal dihapus.");
      setTarget(null);
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const show = (f) => form && visibleFields(form.kind).includes(f);
  const mimbar = form && (form.kind === "minggu" || form.kind === "hari_raya");
  const themeLabel = form && (["minggu", "hari_raya", "kkr"].includes(form.kind) ? "Tema" : "Sub Tema");
  const program = data?.program;

  const textField = (name, label, props = {}) => (
    <div className="mb-3">
      <label htmlFor={name} className="form-label fw-semibold">{label}</label>
      <input id={name} name={name} className="form-control" value={form[name]} onChange={onChange} {...props} />
    </div>
  );

  return (
    <>
      <div className="admin-heading d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <h2>Jadwal Ibadah</h2>
          <p className="text-muted-soft mb-0">Kegiatan otomatis tampil di website jemaat.</p>
        </div>
        <button className="btn-gold" onClick={openCreate}>
          <i className="bi bi-plus-lg me-1"></i>Tambah Kegiatan
        </button>
      </div>

      <div className="d-flex align-items-center gap-2 mb-3">
        <button className="btn btn-outline-secondary rounded-circle" onClick={() => setMonth(shiftMonth(month, -1))} aria-label="Bulan sebelumnya">
          <i className="bi bi-chevron-left"></i>
        </button>
        <h4 className="mb-0 month-label text-center">{MONTH_NAMES[m - 1]} {y}</h4>
        <button className="btn btn-outline-secondary rounded-circle" onClick={() => setMonth(shiftMonth(month, 1))} aria-label="Bulan berikutnya">
          <i className="bi bi-chevron-right"></i>
        </button>
      </div>

      {loading && <Loader />}
      {error && <ErrorMessage message={error} onRetry={reload} />}

      {!loading && !error && data && (
        <>
          <div className="card-soft p-3 mb-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div>
              <small className="text-muted-soft">Tema bulan ini{program?.edition ? ` · Edisi ${program.edition}` : ""}</small>
              <div className="fw-semibold">{program?.theme || <em className="text-muted-soft">Belum diatur</em>}</div>
            </div>
            <button
              className="btn btn-sm btn-outline-secondary rounded-pill"
              onClick={() => setProg({
                edition: str(program?.edition), theme: str(program?.theme),
                purpose: str(program?.purpose), prayer_focus: str(program?.prayer_focus),
              })}
            >
              <i className="bi bi-pencil me-1"></i>{program ? "Ubah Tema Bulan" : "Atur Tema Bulan"}
            </button>
          </div>

          {data.data.length === 0 ? (
            <div className="card-soft"><EmptyState icon="bi-calendar-x" title="Belum ada kegiatan" text="Klik Tambah Kegiatan untuk bulan ini." /></div>
          ) : (
            <div className="card-soft table-wrap">
              <table className="table table-admin align-middle mb-0">
                <thead>
                  <tr><th>Tanggal</th><th>Jenis</th><th>Kegiatan</th><th>Jam</th><th className="text-end">Aksi</th></tr>
                </thead>
                <tbody>
                  {data.data.map((s) => (
                    <tr key={s.id}>
                      <td>{formatDayLong(s.date)}</td>
                      <td><span className="kind-badge">{kindLabel(s.kind)}</span></td>
                      <td>
                        <strong>{s.title}</strong>
                        {s.is_off && <span className="badge-status badge-status-baru ms-2">Libur</span>}
                        {s.theme && <div className="small text-muted-soft">{s.theme}</div>}
                      </td>
                      <td>{s.start_time ? `${formatTime(s.start_time)}${s.end_time ? ` - ${formatTime(s.end_time)}` : ""}` : "-"}</td>
                      <td className="text-end actions-cell">
                        <button className="btn btn-sm btn-outline-secondary rounded-pill me-1" onClick={() => openEdit(s)}>
                          <i className="bi bi-pencil"></i> Edit
                        </button>
                        <button className="btn btn-sm btn-outline-secondary rounded-pill me-1" onClick={() => openDuplicate(s)} title="Duplikat" aria-label="Duplikat">
                          <i className="bi bi-files"></i>
                        </button>
                        <button className="btn btn-sm btn-outline-danger rounded-pill" onClick={() => setTarget(s)} aria-label="Hapus">
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {form && (
        <div className="modal-backdrop-soft" onClick={closeForm} role="dialog" aria-modal="true">
          <div className="card-soft modal-card modal-wide p-4" onClick={(e) => e.stopPropagation()}>
            <h5 className="mb-3">{editId ? "Edit Kegiatan" : "Tambah Kegiatan"}</h5>
            <form onSubmit={onSubmit} noValidate>
              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label htmlFor="kind" className="form-label fw-semibold">Jenis Kegiatan</label>
                  <select id="kind" name="kind" className="form-select" value={form.kind} onChange={onKind}>
                    {KINDS.map((k) => <option key={k.key} value={k.key}>{k.label}</option>)}
                  </select>
                </div>
                <div className="col-md-6">
                  <label htmlFor="date" className="form-label fw-semibold">Tanggal</label>
                  <input id="date" name="date" type="date" className={`form-control ${errors.date ? "is-invalid" : ""}`}
                    value={form.date} onChange={onChange} />
                  {errors.date && <div className="invalid-feedback">{errors.date}</div>}
                </div>
              </div>

              <div className="mb-2">
                <label htmlFor="title" className="form-label fw-semibold">Nama Kegiatan</label>
                <input id="title" name="title" className={`form-control ${errors.title ? "is-invalid" : ""}`}
                  value={form.title} onChange={onChange} maxLength={150} />
                {errors.title && <div className="invalid-feedback">{errors.title}</div>}
              </div>
              <div className="form-check mb-3">
                <input id="is_off" type="checkbox" className="form-check-input" checked={form.is_off}
                  onChange={(e) => setForm({ ...form, is_off: e.target.checked })} />
                <label htmlFor="is_off" className="form-check-label">Libur (kegiatan ditiadakan)</label>
              </div>

              {show("theme") && textField("theme", themeLabel, { maxLength: 255 })}
              {show("material") && textField("material", "Bahan", { maxLength: 255, placeholder: "Contoh: Yohanes 14:1-14" })}

              <div className="row g-3 mb-3">
                <div className="col-6">
                  <label htmlFor="start_time" className="form-label fw-semibold">Jam Mulai (opsional)</label>
                  <input id="start_time" name="start_time" type="time" className={`form-control ${errors.start_time ? "is-invalid" : ""}`}
                    value={form.start_time} onChange={onChange} />
                  {errors.start_time && <div className="invalid-feedback">{errors.start_time}</div>}
                </div>
                <div className="col-6">
                  <label htmlFor="end_time" className="form-label fw-semibold">Jam Selesai (opsional)</label>
                  <input id="end_time" name="end_time" type="time" className={`form-control ${errors.end_time ? "is-invalid" : ""}`}
                    value={form.end_time} onChange={onChange} />
                  {errors.end_time && <div className="invalid-feedback">{errors.end_time}</div>}
                </div>
              </div>

              {show("preacher") && textField("preacher", mimbar ? "Mimbar" : "Firman", { maxLength: 150 })}
              {show("worship_leader") && textField("worship_leader", "Pujian", { maxLength: 150 })}
              {show("intercessor") && textField("intercessor", "Doa Syafaat", { maxLength: 150 })}

              {show("purpose") && (
                <div className="mb-3">
                  <label htmlFor="purpose" className="form-label fw-semibold">Tujuan</label>
                  <textarea id="purpose" name="purpose" rows="3" className="form-control" value={form.purpose}
                    onChange={onChange} maxLength={2000} />
                </div>
              )}

              {show("extra") && (
                <div className="row g-3 mb-3">
                  {(EXTRA_BY_KIND[form.kind] || []).map((k) => (
                    <div className={k === "dilkas" ? "col-12" : "col-md-6"} key={k}>
                      <label htmlFor={`extra-${k}`} className="form-label fw-semibold">{EXTRA_LABELS[k]}</label>
                      <input id={`extra-${k}`} className="form-control" value={str(form.extra[k])}
                        onChange={(e) => onExtra(k, e.target.value)} maxLength={300} />
                    </div>
                  ))}
                </div>
              )}

              {textField("location", "Lokasi (opsional)", { maxLength: 150 })}
              {textField("daily_reading", "Bacaan Harian (isi di satu kegiatan saja per hari)", {
                maxLength: 150, placeholder: "Contoh: Hakim-hakim 12:8-15",
              })}

              <div className="mb-4">
                <label htmlFor="description" className="form-label fw-semibold">Keterangan (opsional)</label>
                <textarea id="description" name="description" rows="2" className="form-control"
                  value={form.description} onChange={onChange} maxLength={2000} />
              </div>

              <div className="d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-outline-secondary rounded-pill" onClick={closeForm} disabled={saving}>Batal</button>
                <button type="submit" className="btn-gold" disabled={saving}>{saving ? "Menyimpan..." : "Simpan"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {prog && (
        <div className="modal-backdrop-soft" onClick={() => setProg(null)} role="dialog" aria-modal="true">
          <div className="card-soft modal-card modal-wide p-4" onClick={(e) => e.stopPropagation()}>
            <h5 className="mb-1">Tema Bulan {MONTH_NAMES[m - 1]} {y}</h5>
            <p className="text-muted-soft small">Kosongkan semua kolom untuk menghapus tema bulan ini.</p>
            <form onSubmit={onSaveProgram}>
              <div className="mb-3">
                <label htmlFor="edition" className="form-label fw-semibold">Edisi</label>
                <input id="edition" className="form-control" value={prog.edition} maxLength={100}
                  placeholder="RH/MJ-GITJ NGELING/V/2026"
                  onChange={(e) => setProg({ ...prog, edition: e.target.value })} />
              </div>
              <div className="mb-3">
                <label htmlFor="ptheme" className="form-label fw-semibold">Tema</label>
                <input id="ptheme" className="form-control" value={prog.theme} maxLength={255}
                  onChange={(e) => setProg({ ...prog, theme: e.target.value })} />
              </div>
              <div className="mb-3">
                <label htmlFor="ppurpose" className="form-label fw-semibold">Tujuan</label>
                <textarea id="ppurpose" rows="4" className="form-control" value={prog.purpose} maxLength={2000}
                  onChange={(e) => setProg({ ...prog, purpose: e.target.value })} />
              </div>
              <div className="mb-4">
                <label htmlFor="pfocus" className="form-label fw-semibold">Pokok Doa</label>
                <input id="pfocus" className="form-control" value={prog.prayer_focus} maxLength={500}
                  onChange={(e) => setProg({ ...prog, prayer_focus: e.target.value })} />
              </div>
              <div className="d-flex justify-content-end gap-2">
                <button type="button" className="btn btn-outline-secondary rounded-pill" onClick={() => setProg(null)} disabled={saving}>Batal</button>
                <button type="submit" className="btn-gold" disabled={saving}>{saving ? "Menyimpan..." : "Simpan"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(target)}
        title="Hapus kegiatan?"
        text={target ? `Kegiatan "${target.title}" akan dihapus permanen.` : ""}
        busy={busy}
        onConfirm={onDelete}
        onCancel={() => setTarget(null)}
      />
      <Toast toast={toast.toast} onClose={toast.close} />
    </>
  );
}