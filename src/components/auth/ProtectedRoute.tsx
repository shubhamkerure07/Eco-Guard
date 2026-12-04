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
      <div className="min-h-[60vh] flex items-center justify-center bg-[#F6F5EF]">
        <div className="text-sm text-[#526057]">Verifying session permissions...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen bg-[#F6F5EF] flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-white border border-[#D5DCD2] rounded-sm p-8 space-y-4">
          <div className="flex items-center gap-3 text-[#8C3325]">
            <ShieldAlert className="w-6 h-6" />
            <h1 className="font-display text-xl font-bold text-[#202923]">
              Coordinator Access Required
            </h1>
          </div>
          <p className="text-sm text-[#4A554E] leading-relaxed">
            Your current account (<strong>{user.email}</strong>, role: <strong>{user.role}</strong>) does not have administrator permissions to view this operations console.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/"
              className="px-4 py-2 text-sm font-medium border border-[#D5DCD2] rounded-sm hover:border-[#173D32]"
            >
              Return to Public Site
            </Link>
            {isDemoMode && (
              <button
                type="button"
                onClick={() => signInAsDemoRole('admin')}
                className="px-4 py-2 text-sm font-semibold bg-[#173D32] text-white rounded-sm hover:bg-[#32745A]"
              >
                Switch to Demo Administrator
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
