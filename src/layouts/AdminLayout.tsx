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
  Settings,
  Users,
  X,
} from 'lucide-react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { BrandMark } from '@/components/common/BrandMark';
import { useAuth } from '@/contexts/AuthContext';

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
  const { user, isDemoMode, signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-[#F2F3EE] text-[#202923]">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#173D32] text-[#F6F5EF] flex flex-col border-r border-[#265647] transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-[#265647]">
          <Link to="/admin">
            <BrandMark inverted compact />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 text-[#A9BFA7] hover:text-white"
            aria-label="Close admin sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-3 border-b border-[#265647] text-xs">
          <div className="uppercase tracking-[0.08em] text-[#A9BFA7] font-semibold">
            Coordinator Shell
          </div>
          {isDemoMode && (
            <div className="mt-1 inline-block px-2 py-0.5 bg-[#D49A42]/20 text-[#F3CF8D] border border-[#D49A42]/40 rounded-sm">
              Demonstration Mode
            </div>
          )}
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
                  `flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-sm transition-colors ${
                    isActive
                      ? 'bg-[#32745A] text-white'
                      : 'text-[#C9D6CA] hover:bg-[#235243] hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#265647] space-y-3 text-xs">
          {user && (
            <div>
              <div className="font-semibold text-white truncate">{user.full_name}</div>
              <div className="text-[#A9BFA7] truncate">{user.email}</div>
            </div>
          )}
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-2 bg-[#235243] hover:bg-[#2D6654] text-white rounded-sm transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Public Site
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center justify-center p-2 bg-[#235243] hover:bg-[#8C3325] text-white rounded-sm transition-colors"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-[#D5DCD2] px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 border border-[#D5DCD2] rounded-sm text-[#173D32]"
              aria-label="Open admin sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.06em] text-[#526057]">
                ECOGUARD Operations Console
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/community-map"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#D5DCD2] rounded-sm hover:border-[#173D32] text-[#202923]"
            >
              Live Map
            </Link>
            <Link
              to="/report-issue"
              className="px-3 py-1.5 text-xs font-semibold bg-[#173D32] text-white rounded-sm hover:bg-[#32745A]"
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
