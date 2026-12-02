import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

function LoadingScreen() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#f5f1e8]">
      <div className="flex items-center gap-3 rounded-[14px] border border-solid border-[#e2dccd] bg-[#ffffff] px-6 py-4">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#1f7a4d] border-t-transparent" />
        <span className="font-['Manrope'] text-[14px] font-[600] text-[#0b3d2e]">
          Loading Origin...
        </span>
      </div>
    </div>
  );
}

export function ProtectedRoute({ children }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <LoadingScreen />;
  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  return children;
}

export function GuestOnlyRoute({ children }) {
  const { user, isLoading } = useAuth();

  if (isLoading) return <LoadingScreen />;
  if (user) {
    return (
      <Navigate to={user.role === "HOTEL_ADMIN" ? "/portal" : "/"} replace />
    );
  }
  return children;
}

export function RoleRoute({ role, children }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <LoadingScreen />;
  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  if (user.role !== role) {
    return <Navigate to="/" replace />;
  }
  return children;
}
