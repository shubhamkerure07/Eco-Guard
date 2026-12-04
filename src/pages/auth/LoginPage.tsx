import { useState, type FormEvent } from 'react';
import { AlertCircle, KeyRound, ShieldCheck, UserCheck } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BrandMark } from '@/components/common/BrandMark';
import { useAuth } from '@/contexts/AuthContext';
import type { UserRole } from '@/types';

const FIELD_CLS =
  'w-full px-3 py-2 text-sm border border-[var(--input)] rounded-[10px] bg-[var(--background)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:border-[var(--brand-green)]';

export function LoginPage() {
  const { signIn, requestPasswordReset, signInAsDemoRole, isDemoMode, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = (location.state as { from?: string } | null)?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetMode, setResetMode] = useState(false);
  const [resetNotice, setResetNotice] = useState<string | null>(null);

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await signIn(email, password);
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setBusy(false);
    }
  };

  const handleResetSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setResetNotice(null);
    setBusy(true);
    try {
      await requestPasswordReset(email);
      setResetNotice('Password reset instructions have been sent to your email address.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send reset email.');
    } finally {
      setBusy(false);
    }
  };

  const handleRoleAccess = (role: UserRole) => {
    signInAsDemoRole(role);
    navigate(role === 'admin' ? '/admin' : redirectTarget, { replace: true });
  };

  return (
    <div className="min-h-screen bg-[var(--background)] flex flex-col justify-center py-12 px-4 sm:px-6">
      <div className="max-w-md w-full mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/">
            <BrandMark />
          </Link>
          <Link to="/" className="text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)]">
            &larr; Back to Site
          </Link>
        </div>

        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 sm:p-8 space-y-5 shadow-xl">
          <div>
            <h1 className="font-serif text-2xl font-bold text-[var(--foreground)]">
              {resetMode ? 'Reset Password' : 'Sign in to ECOGUARD'}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--muted-foreground)] mt-1">
              {resetMode
                ? 'Enter your registered email address to request a Supabase Auth reset link.'
                : 'Access your submitted reports, volunteer activity registrations, or coordinator console.'}
            </p>
          </div>

          {user && (
            <div className="p-3 bg-[var(--brand-green-soft)] border border-[var(--brand-green)]/30 rounded-lg text-xs text-[var(--foreground)]">
              Currently signed in as <strong>{user.full_name}</strong> ({user.role}).
            </div>
          )}

          {error && (
            <div className="p-3 text-xs bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {resetNotice && (
            <div className="p-3 text-xs bg-[var(--brand-green-soft)] border border-[var(--brand-green)]/30 text-[var(--foreground)] rounded-lg">
              {resetNotice}
            </div>
          )}

          {resetMode ? (
            <form onSubmit={handleResetSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
                  Registered Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={FIELD_CLS}
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 text-sm font-semibold bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] rounded-[10px] hover:opacity-90"
              >
                {busy ? 'Sending...' : 'Send Reset Email'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setResetMode(false);
                  setError(null);
                }}
                className="w-full text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              >
                Return to Sign In
              </button>
            </form>
          ) : (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.org"
                  className={FIELD_CLS}
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-[var(--foreground)]">Password</label>
                  <button
                    type="button"
                    onClick={() => {
                      setResetMode(true);
                      setError(null);
                    }}
                    className="text-xs text-[var(--brand-green)] hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={FIELD_CLS}
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 text-sm font-semibold bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] rounded-[10px] hover:opacity-90 disabled:opacity-60"
              >
                {busy ? 'Signing In...' : 'Sign In'}
              </button>
            </form>
          )}

          <div className="pt-4 border-t border-[var(--border)] text-xs text-center text-[var(--muted-foreground)]">
            New to ECOGUARD?{' '}
            <Link to="/register" className="font-semibold text-[var(--brand-green)] hover:underline">
              Create Citizen or Volunteer Account
            </Link>
          </div>
        </div>

        {/* Local Role Access (when Supabase Auth backend is not connected) */}
        {isDemoMode && (
          <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--brand-green)]">
              <KeyRound className="w-4 h-4" />
              Quick Role Access
            </div>
            <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
              Select a civic participant or coordinator role to sign in directly within this session:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleRoleAccess('citizen')}
                className="px-3 py-2 text-xs font-semibold bg-[var(--background)] border border-[var(--border)] rounded-[10px] hover:border-[var(--brand-green)] text-[var(--foreground)]"
              >
                Citizen
              </button>
              <button
                type="button"
                onClick={() => handleRoleAccess('volunteer')}
                className="inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-semibold bg-[var(--background)] border border-[var(--border)] rounded-[10px] hover:border-[var(--brand-green)] text-[var(--foreground)]"
              >
                <UserCheck className="w-3.5 h-3.5" />
                Volunteer
              </button>
              <button
                type="button"
                onClick={() => handleRoleAccess('admin')}
                className="inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-semibold bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] rounded-[10px] hover:opacity-90"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Coordinator Admin
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
