import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { BrandMark } from '@/components/common/BrandMark';
import { useAuth } from '@/contexts/AuthContext';

const FIELD_CLS =
  'w-full px-3 py-2 text-sm border border-[var(--input)] rounded-[10px] bg-[var(--background)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:border-[var(--brand-green)]';

export function RegisterPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<'citizen' | 'volunteer'>('citizen');
  const [nssUnit, setNssUnit] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmationSent, setConfirmationSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      const res = await signUp({
        email,
        password,
        fullName,
        role,
        nssUnit: role === 'volunteer' ? nssUnit : undefined,
      });

      if (res.requiresEmailConfirmation) {
        setConfirmationSent(true);
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to register account.');
    } finally {
      setBusy(false);
    }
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
              Create ECOGUARD Account
            </h1>
            <p className="text-xs sm:text-sm text-[var(--muted-foreground)] mt-1">
              Register as a Citizen or NSS Community Volunteer. Administrator roles are provisioned separately via database policy.
            </p>
          </div>

          {error && (
            <div className="p-3 text-xs bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {confirmationSent ? (
            <div className="p-5 bg-[var(--brand-green-soft)] border border-[var(--brand-green)] rounded-xl space-y-3">
              <div className="flex items-center gap-2 font-serif font-bold text-[var(--foreground)]">
                <CheckCircle2 className="w-5 h-5 text-[var(--brand-green)]" />
                Check Your Email
              </div>
              <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
                A verification link has been sent to <strong className="text-[var(--foreground)]">{email}</strong>. Confirm your email address to activate your account.
              </p>
              <Link
                to="/login"
                className="inline-block px-4 py-2 text-xs font-semibold bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] rounded-[10px]"
              >
                Go to Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={FIELD_CLS}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={FIELD_CLS}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
                  Participation Role
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('citizen')}
                    className={`py-2 text-xs font-semibold border rounded-[10px] transition-colors ${
                      role === 'citizen'
                        ? 'bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] border-[var(--hero-primary)]'
                        : 'bg-[var(--background)] text-[var(--muted-foreground)] border-[var(--border)]'
                    }`}
                  >
                    Citizen Reporter
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('volunteer')}
                    className={`py-2 text-xs font-semibold border rounded-[10px] transition-colors ${
                      role === 'volunteer'
                        ? 'bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] border-[var(--hero-primary)]'
                        : 'bg-[var(--background)] text-[var(--muted-foreground)] border-[var(--border)]'
                    }`}
                  >
                    NSS Volunteer
                  </button>
                </div>
              </div>

              {role === 'volunteer' && (
                <div>
                  <label className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
                    NSS Unit / Group Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={nssUnit}
                    onChange={(e) => setNssUnit(e.target.value)}
                    placeholder="e.g., NSS Unit 04"
                    className={FIELD_CLS}
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
                    Password * (min 8 chars)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={FIELD_CLS}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--foreground)] mb-1.5">
                    Confirm Password *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={FIELD_CLS}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 text-sm font-semibold bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] rounded-[10px] hover:opacity-90 disabled:opacity-60"
              >
                {busy ? 'Creating Account...' : 'Register Account'}
              </button>
            </form>
          )}

          <div className="pt-4 border-t border-[var(--border)] text-xs text-center text-[var(--muted-foreground)]">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[var(--brand-green)] hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
