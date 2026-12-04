import { useState } from 'react';
import { CheckCircle2, Database, RotateCcw, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { dataService } from '@/services/dataService';

export function AdminSettingsPage() {
  const { isDemoMode, user } = useAuth();
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const handleResetLedger = () => {
    dataService.resetDemoData();
    setResetMessage('Local session storage has been restored to default baseline records.');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--foreground)]">
          Platform Settings &amp; Security Diagnostics
        </h1>
        <p className="text-xs sm:text-sm text-[var(--muted-foreground)] mt-1">
          Inspect active Supabase connection status, Row Level Security readiness, and local persistence controls.
        </p>
      </div>

      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--brand-green)]">
          <Database className="w-4 h-4" />
          Backend Connection Mode
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="p-4 bg-[var(--background)] border border-[var(--border)] rounded-xl">
            <div className="text-xs text-[var(--muted-foreground)]">Active Mode</div>
            <div className="font-serif text-lg font-bold text-[var(--foreground)] mt-0.5">
              {isDemoMode ? 'Local Session Storage' : 'Live Supabase PostgreSQL + Auth'}
            </div>
          </div>

          <div className="p-4 bg-[var(--background)] border border-[var(--border)] rounded-xl">
            <div className="text-xs text-[var(--muted-foreground)]">Signed-In Coordinator</div>
            <div className="font-serif text-lg font-bold text-[var(--foreground)] mt-0.5 truncate">
              {user?.email ?? 'Unknown'}
            </div>
          </div>
        </div>

        <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
          To connect a live Supabase backend, provide{' '}
          <code className="font-mono text-[var(--brand-green)]">VITE_SUPABASE_URL</code> and{' '}
          <code className="font-mono text-[var(--brand-green)]">VITE_SUPABASE_ANON_KEY</code> in{' '}
          <code className="font-mono text-[var(--brand-green)]">.env.local</code> and execute the SQL migrations in{' '}
          <code className="font-mono text-[var(--brand-green)]">supabase/migrations/</code>.
        </p>
      </div>

      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--brand-green)]">
          <ShieldCheck className="w-4 h-4" />
          Security &amp; Privacy Guardrails
        </div>
        <ul className="space-y-2 text-xs text-[var(--muted-foreground)]">
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[var(--brand-green)] shrink-0" />
            <span>Frontend uses only public <code className="font-mono text-[var(--foreground)]">anon</code> credentials—never <code className="font-mono text-[var(--foreground)]">service_role</code> keys.</span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[var(--brand-green)] shrink-0" />
            <span>Public maps &amp; feeds query <code className="font-mono text-[var(--foreground)]">public_reports</code> view, stripping private contact details.</span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[var(--brand-green)] shrink-0" />
            <span>Evidence uploads validate MIME types (JPEG/PNG/WebP) and enforce 5 MB max size.</span>
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[var(--brand-green)] shrink-0" />
            <span>Only accounts with <code className="font-mono text-[var(--foreground)]">role = &apos;admin&apos;</code> pass RLS checks for report verification and activity publishing.</span>
          </li>
        </ul>
      </div>

      {isDemoMode && (
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-6 space-y-3">
          <h2 className="font-serif text-base font-bold text-[var(--foreground)]">
            Reset Local Storage Ledger
          </h2>
          <p className="text-xs text-[var(--muted-foreground)]">
            Restore browser-persisted reports, activities, registrations, and contact messages to their clean initial state.
          </p>
          {resetMessage && (
            <div className="p-3 text-xs bg-[var(--brand-green-soft)] border border-[var(--brand-green)]/30 text-[var(--foreground)] rounded-lg">
              {resetMessage}
            </div>
          )}
          <button
            type="button"
            onClick={handleResetLedger}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold border border-[var(--border)] text-[var(--foreground)] rounded-[10px] hover:border-[var(--brand-green)] hover:text-[var(--brand-green)] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Local Ledger Data
          </button>
        </div>
      )}
    </div>
  );
}
