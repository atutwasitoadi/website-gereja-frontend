import { Link } from "react-router-dom";
import useFetch from "../../hooks/useFetch";
import { getHome } from "../../services/publicService";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/common/ErrorMessage";
import EmptyState from "../../components/common/EmptyState";
import SectionHeading from "../../components/common/SectionHeading";
import ScheduleCard from "../../components/public/ScheduleCard";
import NewsCard from "../../components/public/NewsCard";

export default function Home() {
  const { data, loading, error, reload } = useFetch(getHome);

  if (loading) return <div className="home-loading"><Loader /></div>;
  if (error) return <div className="container home-loading"><ErrorMessage message={error} onRetry={reload} /></div>;

  const { profile, schedules, news } = data;

  return (
    <>
              <section
        className={`hero ${profile?.hero_image_url ? "hero-photo" : "hero-default"}`}
        ref={(el) => {
          if (el && profile?.hero_image_url) {
            el.style.setProperty("--hero-image", `url("${profile.hero_image_url}")`);
          }
        }}
      >
        <div className="container hero-content text-center">
          <h1 className="mb-3">{profile?.name || "GITJ Ngeling"}</h1>
          {profile?.tagline && <p className="lead mx-auto">{profile.tagline}</p>}
          <p className="hero-verse mx-auto">"Marilah kepada-Ku, semua yang letih lesu dan berbeban berat." (Mat. 11:28)</p>
          <div className="d-flex flex-wrap justify-content-center gap-2 mt-4">
            <Link to="/jadwal" className="btn-gold">Jadwal Ibadah</Link>
            <Link to="/doa" className="btn btn-light rounded-pill px-4 fw-semibold">Kirim Permohonan Doa</Link>
          </div>
        </div>
      </section>

      {profile?.welcome_message && (
        <section className="section">
          <div className="container text-center welcome-box">
            <SectionHeading title="Selamat Datang" center />
            <p className="fs-5 text-muted-soft">{profile.welcome_message}</p>
          </div>
        </section>
      )}

      <section className="section section-alt">
        <div className="container">
          <SectionHeading title="Jadwal Ibadah Terdekat" subtitle="Mari beribadah bersama kami." />
          {schedules.length === 0
            ? <EmptyState icon="bi-calendar-x" title="Belum ada jadwal" text="Jadwal ibadah akan segera diumumkan." />
            : <div className="row g-3">
                {schedules.map((s) => <div className="col-md-6" key={s.id}><ScheduleCard item={s} /></div>)}
              </div>}
          <div className="mt-4"><Link to="/jadwal" className="btn-outline-gold">Lihat semua jadwal</Link></div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading title="Berita dan Kegiatan Terbaru" subtitle="Kabar terkini dari jemaat." />
          {news.length === 0
            ? <EmptyState icon="bi-newspaper" title="Belum ada berita" text="Berita akan tampil di sini." />
            : <div className="row g-4">
                {news.map((n) => <div className="col-md-4" key={n.id}><NewsCard item={n} /></div>)}
              </div>}
          <div className="mt-4"><Link to="/berita" className="btn-outline-gold">Semua berita</Link></div>
        </div>
      </section>

      <section className="section cta-prayer">
        <div className="container text-center">
          <h2 className="text-white">Butuh Dukungan Doa?</h2>
          <p className="text-white-50 mb-4">Sampaikan pergumulan Anda. Kami akan mendoakan.</p>
          <Link to="/doa" className="btn-gold">Kirim Permohonan Doa</Link>
        </div>
      </section>
    </>
  );
}