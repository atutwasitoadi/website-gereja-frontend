import { Routes, Route, Link, Navigate } from "react-router-dom";
import PublicLayout from "../layouts/PublicLayout";
import AdminLayout from "../layouts/AdminLayout";
import ProtectedRoute from "./ProtectedRoute";

import Home from "../pages/public/Home";
import About from "../pages/public/About";
import Schedule from "../pages/public/Schedule";
import Prayer from "../pages/public/Prayer";
import NewsList from "../pages/public/NewsList";
import NewsDetail from "../pages/public/NewsDetail";
import Gallery from "../pages/public/Gallery";
import Contact from "../pages/public/Contact";

import Login from "../pages/admin/Login";
import Dashboard from "../pages/admin/Dashboard";
import PrayerManage from "../pages/admin/PrayerManage";
import ScheduleManage from "../pages/admin/ScheduleManage";
import NewsManage from "../pages/admin/NewsManage";
import GalleryManage from "../pages/admin/GalleryManage";
import Settings from "../pages/admin/Settings";
import OrganizationManage from "../pages/admin/OrganizationManage";
import AlbumDetail from "../pages/public/AlbumDetail";

function NotFound() {
  return (
    <div className="page-hero">
      <div className="container">
        <h1>Halaman tidak ditemukan</h1>
        <p className="text-muted-soft">Alamat yang Anda buka tidak tersedia.</p>
        <Link to="/" className="btn-gold">Kembali ke beranda</Link>
      </div>
    </div>
  );
}

export default function AppRouter() {
  return (
    <Routes>
      {/* Website jemaat */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/tentang" element={<About />} />
        <Route path="/jadwal" element={<Schedule />} />
        <Route path="/doa" element={<Prayer />} />
        <Route path="/berita" element={<NewsList />} />
        <Route path="/berita/:slug" element={<NewsDetail />} />
        <Route path="/galeri" element={<Gallery />} />
        <Route path="/galeri/:slug" element={<AlbumDetail />} />
        <Route path="/kontak" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Admin */}
      <Route path="/admin/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin/dashboard" element={<Dashboard />} />
          <Route path="/admin/doa" element={<PrayerManage />} />
          <Route path="/admin/jadwal" element={<ScheduleManage />} />
          <Route path="/admin/berita" element={<NewsManage />} />
          <Route path="/admin/galeri" element={<GalleryManage />} />
          <Route path="/admin/pengaturan" element={<Settings />} />
          <Route path="/admin/organisasi" element={<OrganizationManage />} />
        </Route>
      </Route>
    </Routes>
  );
}