import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { BrandMark } from '@/components/common/BrandMark';
import { useAuth } from '@/contexts/AuthContext';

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
              Create ECOGUARD Account
            </h1>
            <p className="text-xs sm:text-sm text-[#526057] mt-1">
              Register as a Citizen or NSS Community Volunteer. Administrator roles are provisioned separately via database policy.
            </p>
          </div>

          {error && (
            <div className="p-3 text-xs bg-[#A64B3C]/10 border border-[#A64B3C]/30 text-[#8C3325] rounded-sm flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {confirmationSent ? (
            <div className="p-5 bg-[#32745A]/10 border border-[#32745A] rounded-sm space-y-3">
              <div className="flex items-center gap-2 font-display font-bold text-[#173D32]">
                <CheckCircle2 className="w-5 h-5 text-[#32745A]" />
                Check Your Email
              </div>
              <p className="text-xs text-[#3D4A42] leading-relaxed">
                A verification link has been sent to <strong>{email}</strong>. Confirm your email address to activate your account.
              </p>
              <Link
                to="/login"
                className="inline-block px-4 py-2 text-xs font-semibold bg-[#173D32] text-white rounded-sm"
              >
                Go to Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#202923] mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm focus:outline-none focus:border-[#173D32]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#202923] mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm focus:outline-none focus:border-[#173D32]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#202923] mb-1.5">
                  Participation Role
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('citizen')}
                    className={`py-2 text-xs font-semibold border rounded-sm ${
                      role === 'citizen'
                        ? 'bg-[#173D32] text-white border-[#173D32]'
                        : 'bg-white text-[#3D4A42] border-[#D5DCD2]'
                    }`}
                  >
                    Citizen Reporter
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('volunteer')}
                    className={`py-2 text-xs font-semibold border rounded-sm ${
                      role === 'volunteer'
                        ? 'bg-[#173D32] text-white border-[#173D32]'
                        : 'bg-white text-[#3D4A42] border-[#D5DCD2]'
                    }`}
                  >
                    NSS Volunteer
                  </button>
                </div>
              </div>

              {role === 'volunteer' && (
                <div>
                  <label className="block text-xs font-semibold text-[#202923] mb-1.5">
                    NSS Unit / Group Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={nssUnit}
                    onChange={(e) => setNssUnit(e.target.value)}
                    placeholder="e.g., NSS Unit 04"
                    className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#202923] mb-1.5">
                    Password * (min 8 chars)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#202923] mb-1.5">
                    Confirm Password *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#C6D0C3] rounded-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 text-sm font-semibold bg-[#173D32] text-white rounded-sm hover:bg-[#32745A] disabled:opacity-60"
              >
                {busy ? 'Creating Account...' : 'Register Account'}
              </button>
            </form>
          )}

          <div className="pt-4 border-t border-[#ECEFE9] text-xs text-center text-[#526057]">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#173D32] hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
