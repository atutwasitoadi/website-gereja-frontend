import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useProfile } from "../../context/ProfileContext";

const MENU = [
  { to: "/", label: "Beranda", end: true },
  { to: "/tentang", label: "Tentang" },
  { to: "/jadwal", label: "Jadwal Ibadah" },
  { to: "/berita", label: "Berita" },
  { to: "/galeri", label: "Galeri" },
  { to: "/kontak", label: "Kontak" },
];

export default function Navbar() {
const { profile, loading } = useProfile();
  const { pathname } = useLocation();
  const [openAt, setOpenAt] = useState(null);
  const open = openAt === pathname;
  const [scrolled, setScrolled] = useState(false);

  // Navbar transparan hanya di beranda
  const solid = pathname !== "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const cls = `public-navbar ${scrolled ? "scrolled" : ""} ${solid ? "solid" : ""}`;

  return (
    <header className={cls}>
      <div className="container d-flex align-items-center justify-content-between position-relative">
                <Link to="/" className="brand">
          <span className="brand-badge">
            {profile?.logo_url
              ? <img src={profile.logo_url} alt="Logo" className="brand-logo" />
              : !loading && <i className="bi bi-plus-lg brand-mark"></i>}
          </span>
          <span className="brand-text">
            <strong>{profile?.name || "GITJ Ngeling"}</strong>
            <small>Gereja Injili di Tanah Jawa</small>
          </span>
        </Link>

        <button className="nav-toggle" onClick={() => setOpenAt(open ? null : pathname)} aria-label="Menu">
          <i className={`bi ${open ? "bi-x" : "bi-list"}`}></i>
        </button>

        <nav className={`nav-menu ${open ? "open" : ""}`}>
          {MENU.map((m) => (
            <NavLink key={m.to} to={m.to} end={m.end} className="nav-link-item">
              {m.label}
            </NavLink>
          ))}
          <Link to="/doa" className="btn-gold ms-lg-2 text-center">Kirim Doa</Link>
        </nav>
      </div>
    </header>
  );
}