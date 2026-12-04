import { useState } from 'react';
import {
  BarChart3,
  CalendarDays,
  ClipboardList,
  ExternalLink,
  FileText,
  FolderKanban,
  Handshake,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Settings,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { BrandMark } from '@/components/common/BrandMark';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/reports', label: 'Reports Triage', icon: ClipboardList, end: false },
  { to: '/admin/projects', label: 'Projects', icon: FolderKanban, end: false },
  { to: '/admin/events', label: 'Events', icon: CalendarDays, end: false },
  { to: '/admin/partners', label: 'Partners', icon: Handshake, end: false },
  { to: '/admin/users', label: 'Users & Inbox', icon: Users, end: false },
  { to: '/admin/analytics', label: 'Analytics & CSV', icon: BarChart3, end: false },
  { to: '/admin/content', label: 'Content CMS', icon: FileText, end: false },
  { to: '/admin/settings', label: 'Settings', icon: Settings, end: false },
];

export function AdminLayout() {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-[var(--background)] text-[var(--foreground)]">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#020a04] text-[#ebf0ea] flex flex-col border-r border-[#1a3520] transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-[#1a3520]">
          <Link to="/admin">
            <BrandMark inverted compact />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 text-[#a3aea3] hover:text-white"
            aria-label="Close admin sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-3 border-b border-[#1a3520] text-xs">
          <div className="uppercase tracking-[0.08em] text-[#a9e2b0] font-semibold">
            Coordinator Shell
          </div>
          <div className="text-[11px] text-[#a3aea3] mt-0.5">
            Civic Environmental Operations
          </div>
        </div>

        <nav aria-label="Admin navigation" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-[10px] transition-colors ${
                    isActive
                      ? 'bg-[#1a3520] text-[#60bc71]'
                      : 'text-[#a3aea3] hover:bg-[#101b14] hover:text-[#ebf0ea]'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#1a3520] space-y-3 text-xs">
          {user && (
            <div>
              <div className="font-semibold text-white truncate">{user.full_name}</div>
              <div className="text-[#a3aea3] truncate">{user.email}</div>
            </div>
          )}
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 bg-[#101b14] hover:bg-[#1a3520] text-[#ebf0ea] border border-[#26342b] rounded-[10px] transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Public Site
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center justify-center p-2 bg-[#101b14] hover:bg-red-500/20 hover:text-red-400 text-[#ebf0ea] border border-[#26342b] rounded-[10px] transition-colors"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-[var(--card)] border-b border-[var(--border)] px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 border border-[var(--border)] rounded-[10px] text-[var(--foreground)]"
              aria-label="Open admin sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--muted-foreground)]">
                ECOGUARD Operations Console
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="p-2 border border-[var(--border)] rounded-[10px] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link
              to="/community-map"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[var(--border)] rounded-[10px] hover:border-[var(--brand-green)] text-[var(--foreground)]"
            >
              Live Map
            </Link>
            <Link
              to="/report-issue"
              className="px-3.5 py-1.5 text-xs font-semibold bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] rounded-[10px] hover:opacity-90"
            >
              + Log Observation
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
