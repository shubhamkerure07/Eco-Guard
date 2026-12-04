import { useState, type FormEvent } from 'react';
import { AlertCircle, KeyRound, ShieldCheck, UserCheck } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BrandMark } from '@/components/common/BrandMark';
import { useAuth } from '@/contexts/AuthContext';
import type { UserRole } from '@/types';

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

  const handleDemoAccess = (role: UserRole) => {
    signInAsDemoRole(role);
    navigate(role === 'admin' ? '/admin' : redirectTarget, { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F6F5EF] flex flex-col justify-center py-12 px-4 sm:px-6">
      <div className="max-w-md w-full mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/">
            <BrandMark />
          </Link>
          <Link to="/" className="text-xs font-medium text-[#526057] hover:text-[#173D32]">
            &larr; Back to Site
          </Link>
        </div>

        <div className="bg-white border border-[#D5DCD2] rounded-sm p-6 sm:p-8 space-y-5">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#173D32]">
              {resetMode ? 'Reset Password' : 'Sign in to ECOGUARD'}
            </h1>
            <p className="text-xs sm:text-sm text-[#526057] mt-1">
              {resetMode
                ? 'Enter your registered email address to request a Supabase Auth reset link.'
                : 'Access your submitted reports, volunteer activity registrations, or coordinator console.'}
            </p>
          </div>

          {user && (
            <div className="p-3 bg-[#32745A]/10 border border-[#32745A]/30 rounded-sm text-xs text-[#173D32]">
              Currently signed in as <strong>{user.full_name}</strong> ({user.role}).
            </div>
          )}

          {error && (
            <div className="p-3 text-xs bg-[#A64B3C]/10 border border-[#A64B3C]/30 text-[#8C3325] rounded-sm flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {resetNotice && (
            <div className="p-3 text-xs bg-[#32745A]/10 border border-[#32745A]/30 text-[#173D32] rounded-sm">
              {resetNotice}
            </div>
          )}

          {resetMode ? (
            <form onSubmit={handleResetSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#202923] mb-1.5">
                  Registered Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm focus:outline-none focus:border-[#173D32]"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 text-sm font-semibold bg-[#173D32] text-white rounded-sm hover:bg-[#32745A]"
              >
                {busy ? 'Sending...' : 'Send Reset Email'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setResetMode(false);
                  setError(null);
                }}
                className="w-full text-xs font-medium text-[#526057] hover:text-[#173D32]"
              >
                Return to Sign In
              </button>
            </form>
          ) : (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#202923] mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.org"
                  className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm focus:outline-none focus:border-[#173D32]"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-[#202923]">Password</label>
                  <button
                    type="button"
                    onClick={() => {
                      setResetMode(true);
                      setError(null);
                    }}
                    className="text-xs text-[#32745A] hover:underline"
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
                  className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm focus:outline-none focus:border-[#173D32]"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 text-sm font-semibold bg-[#173D32] text-white rounded-sm hover:bg-[#32745A] disabled:opacity-60"
              >
                {busy ? 'Signing In...' : 'Sign In'}
              </button>
            </form>
          )}

          <div className="pt-4 border-t border-[#ECEFE9] text-xs text-center text-[#526057]">
            New to ECOGUARD?{' '}
            <Link to="/register" className="font-semibold text-[#173D32] hover:underline">
              Create Citizen or Volunteer Account
            </Link>
          </div>
        </div>

        {/* Transparent Demonstration Role Access (Only when Supabase keys are absent) */}
        {isDemoMode && (
          <div className="bg-[#ECEFE8] border border-[#C6D0C3] rounded-sm p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#173D32]">
              <KeyRound className="w-4 h-4 text-[#32745A]" />
              Demonstration Mode Role Access
            </div>
            <p className="text-xs text-[#4A554E] leading-relaxed">
              Supabase environment credentials are not set. Preview role-based workflows directly using one of these demonstration personas:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleDemoAccess('citizen')}
                className="px-3 py-2 text-xs font-semibold bg-white border border-[#D5DCD2] rounded-sm hover:border-[#173D32] text-[#173D32]"
              >
                Demo Citizen
              </button>
              <button
                type="button"
                onClick={() => handleDemoAccess('volunteer')}
                className="inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-semibold bg-white border border-[#D5DCD2] rounded-sm hover:border-[#173D32] text-[#173D32]"
              >
                <UserCheck className="w-3.5 h-3.5" />
                Demo Volunteer
              </button>
              <button
                type="button"
                onClick={() => handleDemoAccess('admin')}
                className="inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-semibold bg-[#173D32] text-white rounded-sm hover:bg-[#32745A]"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Demo Admin
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
