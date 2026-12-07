import { NavLink } from "react-router-dom";
import { useProfile } from "../../context/ProfileContext";
import { useAuth } from "../../context/AuthContext";

const MENU = [
  { to: "/admin/dashboard", label: "Dashboard", icon: "bi-house" },
  { to: "/admin/doa", label: "Dukungan Doa", icon: "bi-heart" },
  { to: "/admin/jadwal", label: "Jadwal Ibadah", icon: "bi-calendar3" },
  { to: "/admin/berita", label: "Berita", icon: "bi-newspaper" },
  { to: "/admin/galeri", label: "Galeri", icon: "bi-images" },
  { to: "/admin/organisasi", label: "Struktur Organisasi", icon: "bi-people" },
  { to: "/admin/pengaturan", label: "Pengaturan", icon: "bi-gear" },
];

export default function Sidebar({ open, onClose }) {
  const { profile, loading } = useProfile();
  const { user, signOut } = useAuth();

  return (
    <>
      {open && <div className="admin-overlay" onClick={onClose}></div>}
      <aside className={`admin-sidebar ${open ? "open" : ""}`}>
        <div className="admin-brand">
                    {profile?.logo_url
            ? <img src={profile.logo_url} alt="Logo" className="brand-logo" />
            : !loading && <i className="bi bi-plus-lg brand-mark"></i>}
          <span>{profile?.name || "GITJ Ngeling"}</span>
        </div>

        <nav className="admin-menu">
          {MENU.map((m) => (
            <NavLink key={m.to} to={m.to} className="admin-menu-item" onClick={onClose}>
              <i className={`bi ${m.icon}`}></i>
              <span>{m.label}</span>
            </NavLink>
          ))}
          <a href="/" target="_blank" rel="noreferrer" className="admin-menu-item">
            <i className="bi bi-box-arrow-up-right"></i>
            <span>Lihat Website</span>
          </a>
        </nav>

        <div className="admin-profile">
          <div className="admin-avatar">{user?.name?.charAt(0).toUpperCase()}</div>
          <div className="admin-profile-text">
            <strong>{user?.name}</strong>
            <small>{user?.email}</small>
          </div>
          <button className="admin-logout" onClick={signOut} title="Keluar" aria-label="Keluar">
            <i className="bi bi-box-arrow-right"></i>
          </button>
        </div>
      </aside>
    </>
  );
}