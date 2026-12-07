import { useState } from "react";
import useFetch from "../../hooks/useFetch";
import useToast from "../../hooks/useToast";
import { getPrayers, updatePrayerStatus, deletePrayer } from "../../services/adminService";
import { getErrorMessage } from "../../services/api";
import { formatDate } from "../../utils/format";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import EmptyState from "../../components/common/EmptyState";
import Pagination from "../../components/common/Pagination";
import Toast from "../../components/common/Toast";
import ConfirmModal from "../../components/common/ConfirmModal";
import StatusBadge from "../../components/admin/StatusBadge";

const FILTERS = [
  { key: "", label: "Semua" },
  { key: "baru", label: "Baru" },
  { key: "didukung", label: "Sedang Didukung" },
  { key: "selesai", label: "Selesai" },
];

export default function PrayerManage() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const { data, loading, error, reload } = useFetch(
    () => getPrayers({ page, status: status || undefined }),
    [page, status]
  );

  const changeFilter = (key) => { setStatus(key); setPage(1); };

  const onStatusChange = async (id, value) => {
    try {
      await updatePrayerStatus(id, value);
      toast.success("Status berhasil diperbarui.");
      reload();
    } catch (e) {
      toast.error(getErrorMessage(e));
    }
  };

  const onDelete = async () => {
    setBusy(true);
    try {
      await deletePrayer(target.id);
      toast.success("Permohonan doa dihapus.");
      setTarget(null);
      // Jika halaman jadi kosong, mundur satu halaman
      if (data.data.length === 1 && page > 1) setPage(page - 1);
      else reload();
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="admin-heading">
        <h2>Dukungan Doa</h2>
        <p className="text-muted-soft mb-0">Permohonan doa dari jemaat. Data ini bersifat pribadi.</p>
      </div>

      <div className="d-flex flex-wrap gap-2 mb-3">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            className={status === f.key ? "btn-gold" : "btn-outline-gold"}
            onClick={() => changeFilter(f.key)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading && <Loader />}
      {error && <ErrorMessage message={error} onRetry={reload} />}

      {!loading && !error && data && (
        data.data.length === 0
          ? <div className="card-soft"><EmptyState icon="bi-heart" title="Tidak ada permohonan" text="Permohonan doa dari jemaat akan tampil di sini." /></div>
          : <>
              <div className="d-grid gap-3">
                {data.data.map((p) => (
                  <div className="card-soft p-3" key={p.id}>
                    <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">
                      <div>
                        <strong className="fs-5">{p.name}</strong>
                        <div className="small text-muted-soft">{formatDate(p.created_at)}</div>
                      </div>
                      <StatusBadge status={p.status} />
                    </div>

                    <p className="pre-line my-3">{p.message}</p>

                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                      <div className="d-flex align-items-center gap-2">
                        <label htmlFor={`st-${p.id}`} className="small text-muted-soft mb-0">Ubah status</label>
                        <select
                          id={`st-${p.id}`}
                          className="form-select form-select-sm select-auto"
                          value={p.status}
                          onChange={(e) => onStatusChange(p.id, e.target.value)}
                        >
                          <option value="baru">Baru</option>
                          <option value="didukung">Sedang Didukung</option>
                          <option value="selesai">Selesai</option>
                        </select>
                      </div>
                      <button className="btn btn-sm btn-outline-danger rounded-pill" onClick={() => setTarget(p)}>
                        <i className="bi bi-trash me-1"></i>Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <Pagination page={data.meta.current_page} lastPage={data.meta.last_page} onChange={setPage} />
            </>
      )}

      <ConfirmModal
        open={Boolean(target)}
        title="Hapus permohonan doa?"
        text={target ? `Permohonan dari ${target.name} akan dihapus permanen.` : ""}
        busy={busy}
        onConfirm={onDelete}
        onCancel={() => setTarget(null)}
      />
      <Toast toast={toast.toast} onClose={toast.close} />
    </>
  );
}