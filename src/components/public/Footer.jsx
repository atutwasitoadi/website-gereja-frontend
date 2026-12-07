import { Link } from "react-router-dom";
import { useProfile } from "../../context/ProfileContext";

const QUICK = [
  { to: "/", label: "Beranda" },
  { to: "/tentang", label: "Tentang Gereja" },
  { to: "/jadwal", label: "Jadwal Ibadah" },
  { to: "/berita", label: "Berita dan Kegiatan" },
  { to: "/galeri", label: "Galeri" },
  { to: "/kontak", label: "Kontak" },
];

const SERVICE = [
  { to: "/doa", label: "Permohonan Doa" },
  { to: "/jadwal", label: "Kalender Ibadah" },
  { to: "/tentang", label: "Visi dan Misi" },
  { to: "/tentang", label: "Struktur Organisasi" },
];

export default function Footer() {
    const { profile, loading } = useProfile();
  const name = profile?.name || "GITJ Ngeling";
  const wa = profile?.whatsapp?.replace(/\D/g, "");

  return (
    <>
      <section className="cta-band">
        <div className="container cta-band-inner">
          <div className="cta-band-icon"><i className="bi bi-house-heart"></i></div>
          <div className="cta-band-text">
            <h3>Kami senang menyambut Anda!</h3>
            <p className="mb-0">Mari beribadah bersama kami dan rasakan persekutuan yang hangat.</p>
          </div>
          <Link to="/jadwal" className="btn btn-light rounded-pill px-4 fw-semibold">
            <i className="bi bi-calendar3 me-2"></i>Lihat Jadwal Ibadah
          </Link>
        </div>
      </section>

      <footer className="public-footer">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-4">
              <div className="footer-brand">
                 {profile?.logo_url
                  ? <img src={profile.logo_url} alt="Logo" className="footer-logo" />
                  : !loading && <i className="bi bi-plus-lg footer-mark"></i>}
                                 <span className="footer-name">{name}</span>
              </div>
              {profile?.tagline && <p className="footer-text">{profile.tagline}</p>}
                            <div className="footer-social">
                {wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" aria-label="WhatsApp"><i className="bi bi-whatsapp"></i></a>}
                {profile?.email && <a href={`mailto:${profile.email}`} aria-label="Email"><i className="bi bi-envelope"></i></a>}
                {profile?.facebook && <a href={profile.facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><i className="bi bi-facebook"></i></a>}
                {profile?.instagram && <a href={profile.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><i className="bi bi-instagram"></i></a>}
                {profile?.youtube && <a href={profile.youtube} target="_blank" rel="noreferrer" aria-label="YouTube"><i className="bi bi-youtube"></i></a>}
              </div>
            </div>

            <div className="col-6 col-lg-2">
              <h5>Tautan Cepat</h5>
              <ul className="footer-list">
                {QUICK.map((l) => <li key={l.to}><Link to={l.to}>{l.label}</Link></li>)}
              </ul>
            </div>

            <div className="col-6 col-lg-2">
              <h5>Layanan Jemaat</h5>
              <ul className="footer-list">
                {SERVICE.map((l) => <li key={l.label}><Link to={l.to}>{l.label}</Link></li>)}
              </ul>
            </div>

            <div className="col-lg-4">
              <h5>Hubungi Kami</h5>
              <ul className="footer-contact">
                {profile?.address && (
                  <li><i className="bi bi-geo-alt"></i><span className="pre-line">{profile.address}</span></li>
                )}
                {profile?.whatsapp && (
                  <li><i className="bi bi-whatsapp"></i><a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer">{profile.whatsapp}</a></li>
                )}
                {profile?.phone && (
                  <li><i className="bi bi-telephone"></i><a href={`tel:${profile.phone}`}>{profile.phone}</a></li>
                )}
                {profile?.email && (
                  <li><i className="bi bi-envelope"></i><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
                )}
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <span>Copyright © {new Date().getFullYear()} {name}</span>
          </div>
        </div>
      </footer>
    </>
  );
}