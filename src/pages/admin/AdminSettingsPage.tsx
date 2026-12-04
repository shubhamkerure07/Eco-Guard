import { useState } from 'react';
import { CheckCircle2, Database, RotateCcw, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { dataService } from '@/services/dataService';

export function AdminSettingsPage() {
  const { isDemoMode, user } = useAuth();
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const handleResetDemo = () => {
    dataService.resetDemoData();
    setResetMessage('Demonstration local storage reset to default sample records.');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#173D32]">
          Platform Settings &amp; Security Diagnostics
        </h1>
        <p className="text-xs sm:text-sm text-[#526057] mt-1">
          Inspect active Supabase connection status, Row Level Security readiness, and demonstration controls.
        </p>
      </div>

      <div className="bg-white border border-[#D5DCD2] rounded-sm p-6 space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#32745A]">
          <Database className="w-4 h-4" />
          Backend Connection Mode
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="p-4 bg-[#F6F5EF] border border-[#D5DCD2] rounded-sm">
            <div className="text-xs text-[#526057]">Active Mode</div>
            <div className="font-display text-lg font-bold text-[#173D32] mt-0.5">
              {isDemoMode ? 'Demonstration Mode (Local Storage)' : 'Live Supabase PostgreSQL + Auth'}
            </div>
          </div>

          <div className="p-4 bg-[#F6F5EF] border border-[#D5DCD2] rounded-sm">
            <div className="text-xs text-[#526057]">Signed-In Coordinator</div>
            <div className="font-display text-lg font-bold text-[#173D32] mt-0.5 truncate">
              {user?.email ?? 'Unknown'}
            </div>
          </div>
        </div>

        <p className="text-xs text-[#4A554E] leading-relaxed">
          To switch from Demonstration Mode to a live Supabase backend, provide{' '}
          <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
          <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> in <code className="font-mono">.env.local</code> and execute the SQL migrations in{' '}
          <code className="font-mono">supabase/migrations/</code>.
        </p>
      </div>

      <div className="bg-white border border-[#D5DCD2] rounded-sm p-6 space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#173D32]">
          <ShieldCheck className="w-4 h-4 text-[#32745A]" />
          Security &amp; Privacy Guardrails
        </div>
        <ul className="space-y-2 text-xs text-[#3D4A42]">
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#32745A]" />
            Frontend uses only public <code className="font-mono">anon</code> credentials—never <code className="font-mono">service_role</code> keys.
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#32745A]" />
            Public maps &amp; feeds query <code className="font-mono">public_reports</code> view, stripping private contact details.
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#32745A]" />
            Evidence uploads validate MIME types (JPEG/PNG/WebP) and enforce 5 MB max size.
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#32745A]" />
            Only accounts with <code className="font-mono">role = &apos;admin&apos;</code> pass RLS checks for report verification and activity publishing.
          </li>
        </ul>
      </div>

      {isDemoMode && (
        <div className="bg-white border border-[#D5DCD2] rounded-sm p-6 space-y-3">
          <h2 className="font-display text-base font-bold text-[#173D32]">
            Reset Demonstration Ledger
          </h2>
          <p className="text-xs text-[#526057]">
            Restore sample reports, activities, registrations, and contact messages to their initial clean demonstration state.
          </p>
          {resetMessage && (
            <div className="p-3 text-xs bg-[#32745A]/10 border border-[#32745A]/30 text-[#173D32] rounded-sm">
              {resetMessage}
            </div>
          )}
          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold border border-[#173D32] text-[#173D32] rounded-sm hover:bg-[#173D32] hover:text-white transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo Data
          </button>
        </div>
      )}
    </div>
  );
}
