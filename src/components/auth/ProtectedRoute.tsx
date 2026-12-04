import { ShieldAlert } from 'lucide-react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import type { UserRole } from '@/types';
import type { ReactNode } from 'react';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, loading, isDemoMode, signInAsDemoRole } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[var(--background)]">
        <div className="text-sm text-[var(--muted-foreground)]">Verifying session permissions...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen bg-[var(--background)] flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-[var(--card)] border border-[var(--border)] rounded-xl p-8 space-y-4">
          <div className="flex items-center gap-3 text-red-400">
            <ShieldAlert className="w-6 h-6" />
            <h1 className="font-serif text-xl font-bold text-[var(--foreground)]">
              Coordinator Access Required
            </h1>
          </div>
          <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
            Your current account (<strong className="text-[var(--foreground)]">{user.email}</strong>, role: <strong className="text-[var(--foreground)]">{user.role}</strong>) does not have administrator permissions to view this operations console.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/"
              className="px-4 py-2 text-sm font-medium border border-[var(--border)] rounded-[10px] hover:border-[var(--brand-green)] text-[var(--foreground)]"
            >
              Return to Public Site
            </Link>
            {isDemoMode && (
              <button
                type="button"
                onClick={() => signInAsDemoRole('admin')}
                className="px-4 py-2 text-sm font-semibold bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] rounded-[10px] hover:opacity-90"
              >
                Switch to Coordinator Admin
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
