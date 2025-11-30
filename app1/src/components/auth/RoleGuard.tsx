import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useRole, UserRole } from "@/hooks/useRole";

interface RoleGuardProps {
  allowed: UserRole[];
  children: ReactNode;
}

export function RoleGuard({ allowed, children }: RoleGuardProps) {
  const { role, isLoading } = useRole();

  if (isLoading) {
    return <div className="p-4 text-sm text-muted-foreground">Kontroluji oprávnění…</div>;
  }

  if (!role || !allowed.includes(role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
