import type { ReactNode } from 'react';
import { Navigate } from 'react-router';
import { rumahRole, useAuth } from '../../context/AuthContext';
import type { Role } from '../../types';

export function ProtectedRoute({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const { session } = useAuth();
  if (!session) return <Navigate to="/login" replace />;
  if (!roles.includes(session.akun.role)) {
    return <Navigate to={rumahRole(session.akun.role)} replace />;
  }
  return <>{children}</>;
}
