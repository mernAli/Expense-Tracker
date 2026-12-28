import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import FullScreenLoader from "./FullScreenLoader.jsx";

export default function PublicOnlyRoute() {
  const { user, loading } = useAuth();

  if (loading) return <FullScreenLoader />;
  return user ? <Navigate to="/" replace /> : <Outlet />;
}
