import { useProfile } from "../../context/ProfileContext";
import Loader from "../../components/common/Loader";
import SectionHeading from "../../components/common/SectionHeading";
import EmptyState from "../../components/common/EmptyState";

function splitLines(text) {
  return String(text || "")
    .split("\n")
    .map((l) => l.replace(/^\s*(\d+[.)]|[-•])\s*/, "").trim())
    .filter(Boolean);
}
export default function About() {
  const { profile, members, loading } = useProfile();

  if (loading) return <div className="home-loading"><Loader /></div>;

  return (
    <>
      <div className="page-hero">
        <div className="container">
          <h1>Tentang Gereja</h1>
          <p className="text-muted-soft mb-0">{profile?.name}</p>
        </div>
      </div>

      <section className="section">
        <div className="container">
                    <div className="vision-card mb-4">
            <i className="bi bi-eye vision-icon"></i>
            <span className="vision-label">Visi</span>
            <p className="vision-text pre-line">{profile?.vision || "-"}</p>
          </div>

          <div className="card-soft p-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <span className="mission-head-icon"><i className="bi bi-bullseye"></i></span>
              <h3 className="mb-0">Misi</h3>
            </div>
            {splitLines(profile?.mission).length === 0
              ? <p className="mb-0">-</p>
              : <ol className="mission-list">
                  {splitLines(profile?.mission).map((m, i) => (
                    <li key={i}>
                      <span className="mission-num">{i + 1}</span>
                      <span>{m}</span>
                    </li>
                  ))}
                </ol>}
          </div>

          <div className="mt-5">
            <SectionHeading title="Sejarah Gereja" />
            <p className="pre-line text-muted-soft">{profile?.history || "-"}</p>
          </div>

          <div className="mt-5">
            <SectionHeading title="Struktur Organisasi" subtitle="Para pelayan jemaat." />
            {members.length === 0
              ? <EmptyState icon="bi-people" title="Belum ada data" />
              : <div className="row g-3">
                  {members.map((m) => (
                    <div className="col-6 col-md-3" key={m.id}>
                      <div className="card-soft p-3 text-center h-100">
                        {m.photo_url
                          ? <img src={m.photo_url} alt={m.name} className="member-photo" />
                          : <div className="member-photo member-placeholder"><i className="bi bi-person"></i></div>}
                        <h6 className="mt-3 mb-0">{m.name}</h6>
                        <small className="text-muted-soft">{m.position}</small>
                      </div>
                    </div>
                  ))}
                </div>}
          </div>
        </div>
      </section>
    </>
  );
}