import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { UserRole } from "../lib/types/database";

interface RequireRoleProps {
  roles: UserRole[];
  children: React.ReactNode;
  fallback?: string;
}

import { AdminSpinner } from "../components/admin/AdminFormField";

export function RequireRole({ roles, children, fallback = "/admin" }: RequireRoleProps) {
  const { hasRole, loading } = useAuth();

  if (loading) return <AdminSpinner />;

  if (!hasRole(...roles)) {
    return <Navigate to={fallback} replace />;
  }

  return <>{children}</>;
}
