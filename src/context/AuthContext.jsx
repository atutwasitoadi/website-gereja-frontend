import { createContext, useContext, useEffect, useState } from "react";
import * as adminService from "../services/adminService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem("admin_token")));

  // Jika ada token tersimpan, pastikan masih valid
  useEffect(() => {
    if (!localStorage.getItem("admin_token")) return;
    adminService
      .getMe()
      .then((res) => setUser(res.user))
      .catch(() => localStorage.removeItem("admin_token"))
      .finally(() => setLoading(false));
  }, []);

  const signIn = async (email, password) => {
    const res = await adminService.login({ email, password });
    localStorage.setItem("admin_token", res.token);
    setUser(res.user);
  };

  const signOut = async () => {
    try {
      await adminService.logout();
    } catch {
      // token mungkin sudah tidak berlaku, tetap lanjut keluar
    }
    localStorage.removeItem("admin_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);