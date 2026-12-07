import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/common/Loader";

export default function ProtectedRoute() {
  const { user, loading } = useAuth();

  if (loading) return <Loader text="Memeriksa sesi..." />;
  if (!user) return <Navigate to="/admin/login" replace />;

  return <Outlet />;
}