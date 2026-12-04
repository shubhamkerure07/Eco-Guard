import { Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

export function DemoModeBanner() {
  const { isDemoMode } = useAuth();
  if (!isDemoMode) return null;

  return (
    <div className="bg-[#173D32] text-[#F6F5EF] border-b border-[#2A5B4B] text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Info className="w-3.5 h-3.5 text-[#A9BFA7] shrink-0" />
          <span>
            <strong className="font-semibold text-white">Demonstration Mode Active:</strong>{' '}
            Supabase credentials are not configured. Sample watershed records and browser-local storage are active for demonstration.
          </span>
        </div>
        <Link
          to="/login"
          className="text-[#A9BFA7] hover:text-white underline underline-offset-2 font-medium shrink-0"
        >
          Demo Role Access &rarr;
        </Link>
      </div>
    </div>
  );
}
