import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { Accept: "application/json" },
  timeout: 15000,
});

// Sisipkan token admin jika ada
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("admin_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Token kedaluwarsa: kembalikan admin ke halaman login
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const isAdminCall = error.config?.url?.includes("/admin/");
    const isLogin = error.config?.url?.includes("/admin/login");
    if (error.response?.status === 401 && isAdminCall && !isLogin) {
      localStorage.removeItem("admin_token");
      window.location.href = "/admin/login";
    }
    return Promise.reject(error);
  }
);

// Ambil pesan error yang ramah dari respons Laravel
export function getErrorMessage(error) {
  if (error.response?.data?.errors) {
    return Object.values(error.response.data.errors).flat().join(" ");
  }
  if (error.response?.data?.message) return error.response.data.message;
  if (error.code === "ECONNABORTED") return "Permintaan terlalu lama. Coba lagi.";
  if (!error.response) return "Tidak dapat terhubung ke server.";
  return "Terjadi kesalahan. Coba lagi.";
}

export default api;