import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, profile, loading, profileLoading } = useAuth();
  const location = useLocation();

  if (loading || (user && profileLoading && !profile)) {
    return (
      <div className="admin-shell min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#d4a017] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  if (!profile) {
    return (
      <div className="admin-shell min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md text-center space-y-3 admin-card p-8">
          <img src="/fenix-logo.png" alt="" className="h-12 w-auto mx-auto mb-2 opacity-80" />
          <p className="text-white font-medium admin-heading text-xl">Account not set up</p>
          <p className="text-gray-500 text-sm">
            Your team profile is missing. Ask a super admin to create your account in the Team section,
            or run the profiles migration in Supabase.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
