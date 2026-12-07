import { Link } from "react-router-dom";
import useFetch from "../../hooks/useFetch";
import { getDashboard } from "../../services/adminService";
import { useAuth } from "../../context/AuthContext";
import { formatDateShort, dateParts, formatTime } from "../../utils/format";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import EmptyState from "../../components/common/EmptyState";
import StatCard from "../../components/admin/StatCard";
import StatusBadge from "../../components/admin/StatusBadge";

function greeting() {
  const h = new Date().getHours();
  if (h < 11) return "Selamat Pagi";
  if (h < 15) return "Selamat Siang";
  if (h < 18) return "Selamat Sore";
  return "Selamat Malam";
}

const SHORTCUTS = [
  { to: "/admin/jadwal", icon: "bi-calendar-plus", label: "Jadwal" },
  { to: "/admin/berita", icon: "bi-newspaper", label: "Berita" },
  { to: "/admin/galeri", icon: "bi-image", label: "Galeri" },
  { to: "/admin/pengaturan", icon: "bi-gear", label: "Pengaturan" },
];

export default function Dashboard() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch(getDashboard);

  if (loading) return <Loader />;
  if (error) return <ErrorMessage message={error} onRetry={reload} />;

  const { stats, recent_prayers, upcoming_schedules, recent_news } = data;

  return (
    <>
      <div className="admin-heading">
        <h2>{greeting()}, {user?.name}</h2>
        <p className="text-muted-soft mb-0">Ringkasan aktivitas website gereja.</p>
      </div>

      <div className="card-soft admin-hero">
        <div>
          <span className="admin-hero-label">Permohonan doa baru</span>
          <h3 className="admin-hero-number">{stats.prayer_new}</h3>
          <p className="mb-3">
            {stats.prayer_new > 0
              ? "Ada permohonan doa yang menunggu untuk didukung."
              : "Semua permohonan doa sudah ditangani."}
          </p>
          <Link to="/admin/doa" className="btn btn-light rounded-pill px-4 fw-semibold">Lihat permohonan</Link>
        </div>
        <i className="bi bi-heart admin-hero-icon"></i>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-4">
          <StatCard icon="bi-heart" label="Total Permohonan Doa" value={stats.prayer_total} />
        </div>
        <div className="col-6 col-lg-4">
          <StatCard icon="bi-calendar3" label="Total Jadwal Ibadah" value={stats.schedule_total} />
        </div>
        <div className="col-12 col-lg-4">
          <StatCard icon="bi-newspaper" label="Total Berita" value={stats.news_total} />
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-4">
          <div className="card-soft p-3 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0">Jadwal Terdekat</h5>
              <Link to="/admin/jadwal" className="small">Lihat semua</Link>
            </div>
            {upcoming_schedules.length === 0
              ? <EmptyState icon="bi-calendar-x" title="Belum ada jadwal" />
              : upcoming_schedules.map((s) => {
                  const { day, month } = dateParts(s.date);
                  return (
                    <div className="mini-row" key={s.id}>
                      <div className="date-box"><div className="month">{month}</div><div className="day">{day}</div></div>
                      <div>
                        <strong>{s.title}</strong>
                        <div className="small text-muted-soft">{formatTime(s.start_time)} WIB{s.location ? ` · ${s.location}` : ""}</div>
                      </div>
                    </div>
                  );
                })}
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card-soft p-3 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="mb-0">Doa Terbaru</h5>
              <Link to="/admin/doa" className="small">Lihat semua</Link>
            </div>
            {recent_prayers.length === 0
              ? <EmptyState icon="bi-heart" title="Belum ada permohonan" />
              : recent_prayers.map((p) => (
                  <div className="mini-row mini-column" key={p.id}>
                    <div className="d-flex justify-content-between align-items-center gap-2">
                      <strong>{p.name}</strong>
                      <StatusBadge status={p.status} />
                    </div>
                    <div className="small text-muted-soft text-clamp">{p.message}</div>
                    <small className="text-muted-soft">{formatDateShort(p.created_at)}</small>
                  </div>
                ))}
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card-soft p-3 mb-3">
            <h5 className="mb-3">Akses Cepat</h5>
            <div className="row g-2">
              {SHORTCUTS.map((s) => (
                <div className="col-6" key={s.to}>
                  <Link to={s.to} className="shortcut-tile">
                    <i className={`bi ${s.icon}`}></i>
                    <span>{s.label}</span>
                  </Link>
                </div>
              ))}
            </div>
          </div>

          <div className="card-soft p-3">
            <h5 className="mb-3">Berita Terbaru</h5>
            {recent_news.length === 0
              ? <p className="text-muted-soft small mb-0">Belum ada berita.</p>
              : recent_news.map((n) => (
                  <div className="mini-row mini-column" key={n.id}>
                    <strong>{n.title}</strong>
                    <small className="text-muted-soft">{formatDateShort(n.published_at || n.created_at)}</small>
                  </div>
                ))}
          </div>
        </div>
      </div>
    </>
  );
}