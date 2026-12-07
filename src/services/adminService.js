import api from "./api";

// Autentikasi
export const login = (payload) => api.post("/admin/login", payload).then((r) => r.data);
export const logout = () => api.post("/admin/logout").then((r) => r.data);
export const getMe = () => api.get("/admin/me").then((r) => r.data);
export const changePassword = (payload) => api.put("/admin/password", payload).then((r) => r.data);

// Dashboard
export const getDashboard = () => api.get("/admin/dashboard").then((r) => r.data);

// Dukungan doa
export const getPrayers = (params) => api.get("/admin/prayer-requests", { params }).then((r) => r.data);
export const updatePrayerStatus = (id, status) =>
  api.patch(`/admin/prayer-requests/${id}/status`, { status }).then((r) => r.data);
export const deletePrayer = (id) => api.delete(`/admin/prayer-requests/${id}`).then((r) => r.data);

// Jadwal ibadah
export const getAdminSchedules = (month) =>
  api.get("/admin/schedules", { params: { month } }).then((r) => r.data);
export const saveProgram = (month, payload) =>
  api.put(`/admin/programs/${month}`, payload).then((r) => r.data);
export const createSchedule = (payload) => api.post("/admin/schedules", payload).then((r) => r.data);
export const updateSchedule = (id, payload) => api.put(`/admin/schedules/${id}`, payload).then((r) => r.data);
export const deleteSchedule = (id) => api.delete(`/admin/schedules/${id}`).then((r) => r.data);

// Berita (FormData karena ada upload gambar; update lewat POST + _method=PUT)
export const getAdminNews = (page = 1) =>
  api.get("/admin/news", { params: { page } }).then((r) => r.data);
export const createNews = (formData) => api.post("/admin/news", formData).then((r) => r.data);
export const updateNews = (id, formData) => {
  formData.append("_method", "PUT");
  return api.post(`/admin/news/${id}`, formData).then((r) => r.data);
};
export const deleteNews = (id) => api.delete(`/admin/news/${id}`).then((r) => r.data);

// Galeri
export const getAdminGalleries = (albumId) =>
  api.get("/admin/galleries", { params: { album_id: albumId || undefined } }).then((r) => r.data);
export const createGallery = (formData) => api.post("/admin/galleries", formData).then((r) => r.data);
export const updateGallery = (id, payload) => api.put(`/admin/galleries/${id}`, payload).then((r) => r.data);
export const deleteGallery = (id) => api.delete(`/admin/galleries/${id}`).then((r) => r.data);

// Album galeri
export const getAlbumsAdmin = () => api.get("/admin/albums").then((r) => r.data);
export const createAlbum = (formData) => api.post("/admin/albums", formData).then((r) => r.data);
export const updateAlbum = (id, formData) => {
  formData.append("_method", "PUT");
  return api.post(`/admin/albums/${id}`, formData).then((r) => r.data);
};
export const deleteAlbum = (id) => api.delete(`/admin/albums/${id}`).then((r) => r.data);
// Pengaturan website (FormData karena ada logo dan gambar hero)
export const getSettings = () => api.get("/admin/settings").then((r) => r.data);
export const updateSettings = (formData) => {
  formData.append("_method", "PUT");
  return api.post("/admin/settings", formData).then((r) => r.data);
};

// Struktur organisasi
export const getMembers = () => api.get("/admin/members").then((r) => r.data);
export const createMember = (formData) => api.post("/admin/members", formData).then((r) => r.data);
export const updateMember = (id, formData) => {
  formData.append("_method", "PUT");
  return api.post(`/admin/members/${id}`, formData).then((r) => r.data);
};
export const deleteMember = (id) => api.delete(`/admin/members/${id}`).then((r) => r.data);
// Akun admin
export const getAdmins = () => api.get("/admin/admins").then((r) => r.data);
export const createAdmin = (payload) => api.post("/admin/admins", payload).then((r) => r.data);
export const updateAdmin = (id, payload) => api.put(`/admin/admins/${id}`, payload).then((r) => r.data);
export const deleteAdmin = (id) => api.delete(`/admin/admins/${id}`).then((r) => r.data);