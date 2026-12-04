import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  LogOut,
  Menu,
  ShieldCheck,
  User as UserIcon,
  X,
} from 'lucide-react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BrandMark } from '@/components/common/BrandMark';
import { DemoModeBanner } from '@/components/common/DemoModeBanner';
import { useAuth } from '@/contexts/AuthContext';

const FOOTER_LEAVES = [
  { left: '7%', width: 20, duration: '6s', delay: '0s' },
  { left: '19%', width: 30, duration: '9s', delay: '2s' },
  { left: '33%', width: 24, duration: '7s', delay: '3.5s' },
  { left: '46%', width: 34, duration: '10s', delay: '1s' },
  { left: '58%', width: 22, duration: '8s', delay: '2.5s' },
  { left: '70%', width: 32, duration: '6.5s', delay: '0.5s' },
  { left: '82%', width: 26, duration: '9.5s', delay: '4s' },
  { left: '93%', width: 22, duration: '7.5s', delay: '1.5s' },
];

export function PublicLayout() {
  const { user, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [communityOpen, setCommunityOpen] = useState(false);
  const communityRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileOpen(false);
    setCommunityOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (communityRef.current && !communityRef.current.contains(e.target as Node)) {
        setCommunityOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `nav-press-feedback text-sm font-medium whitespace-nowrap py-1 border-b-2 ${
      isActive
        ? 'text-[#173D32] border-[#32745A]'
        : 'text-[#3D4A42] border-transparent hover:text-[#173D32]'
    }`;

  const isCommunityActive =
    location.pathname.startsWith('/community-map') ||
    location.pathname.startsWith('/community-activities');

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F5EF] text-[#202923]">
      <DemoModeBanner />

      <header className="sticky top-0 z-40 bg-[#F6F5EF]/95 backdrop-blur-sm border-b border-[#D5DCD2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#32745A] rounded-sm">
            <BrandMark />
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-6">
            <NavLink to="/water-pollution" className={navLinkClass}>
              Water Pollution
            </NavLink>
            <NavLink to="/waste-management" className={navLinkClass}>
              Waste Management
            </NavLink>

            <div className="relative" ref={communityRef}>
              <button
                type="button"
                onClick={() => setCommunityOpen((prev) => !prev)}
                aria-expanded={communityOpen}
                className={`inline-flex items-center gap-1 text-sm font-medium py-1 border-b-2 transition-colors ${
                  isCommunityActive
                    ? 'text-[#173D32] border-[#32745A]'
                    : 'text-[#3D4A42] border-transparent hover:text-[#173D32]'
                }`}
              >
                Community
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${communityOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {communityOpen && (
                <div className="absolute left-0 mt-2 w-60 bg-white border border-[#D5DCD2] rounded-sm shadow-lg py-1.5 z-50">
                  <Link
                    to="/community-map"
                    className="block px-4 py-2.5 text-sm hover:bg-[#F6F5EF] transition-colors"
                  >
                    <span className="font-medium text-[#173D32] block">Community Pollution Map</span>
                    <span className="text-xs text-[#526057]">Explore verified &amp; reported pins</span>
                  </Link>
                  <Link
                    to="/community-activities"
                    className="block px-4 py-2.5 text-sm hover:bg-[#F6F5EF] transition-colors border-t border-[#ECEFE9]"
                  >
                    <span className="font-medium text-[#173D32] block">Community Activities</span>
                    <span className="text-xs text-[#526057]">Cleanups, restoration &amp; workshops</span>
                  </Link>
                </div>
              )}
            </div>

            <NavLink to="/awareness" className={navLinkClass}>
              Awareness
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              About
            </NavLink>
          </nav>

          {/* Desktop Right Actions */}
          <div className="hidden lg:flex items-center gap-3">
            <Link
              to="/report-issue"
              className="nav-press-feedback px-4 py-2 text-sm font-semibold bg-[#173D32] text-[#F6F5EF] rounded-sm hover:bg-[#32745A] whitespace-nowrap"
            >
              Report an Issue
            </Link>

            {user ? (
              <div className="flex items-center gap-2 pl-2 border-l border-[#D5DCD2]">
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[#32745A] text-[#173D32] bg-white rounded-sm hover:bg-[#EEF2EC] transition-colors"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#32745A]" />
                    Admin
                  </Link>
                )}
                <div className="flex items-center gap-2 px-2.5 py-1.5 bg-white border border-[#D5DCD2] rounded-sm">
                  <UserIcon className="w-3.5 h-3.5 text-[#32745A]" />
                  <span className="text-xs font-medium text-[#202923] max-w-[120px] truncate">
                    {user.full_name}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  title="Sign out"
                  aria-label="Sign out"
                  className="p-2 text-[#526057] hover:text-[#173D32] border border-transparent hover:border-[#D5DCD2] rounded-sm transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#173D32] border border-[#C6D0C3] bg-white rounded-sm hover:border-[#173D32] transition-colors"
              >
                <UserIcon className="w-4 h-4" />
                Account
              </Link>
            )}
          </div>

          {/* Mobile Hamburger & Primary CTA */}
          <div className="flex lg:hidden items-center gap-2">
            <Link
              to="/report-issue"
              className="px-3 py-1.5 text-xs font-semibold bg-[#173D32] text-[#F6F5EF] rounded-sm"
            >
              Report
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="p-2 text-[#173D32] border border-[#D5DCD2] bg-white rounded-sm min-w-[40px] min-h-[40px] flex items-center justify-center"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#D5DCD2] bg-white px-4 py-4 space-y-1">
            {[
              { to: '/', label: 'Home' },
              { to: '/water-pollution', label: 'Water Pollution' },
              { to: '/waste-management', label: 'Waste Management' },
              { to: '/community-map', label: 'Community Map' },
              { to: '/community-activities', label: 'Community Activities' },
              { to: '/awareness', label: 'Environmental Awareness' },
              { to: '/about', label: 'About ECOGUARD' },
              { to: '/contact', label: 'Contact' },
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `block px-3 py-2.5 text-sm font-medium rounded-sm ${
                    isActive
                      ? 'bg-[#173D32] text-white'
                      : 'text-[#202923] hover:bg-[#F6F5EF]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            <div className="pt-3 mt-3 border-t border-[#ECEFE9] space-y-2">
              <Link
                to="/report-issue"
                className="block w-full text-center px-4 py-2.5 text-sm font-semibold bg-[#32745A] text-white rounded-sm"
              >
                Report an Issue
              </Link>
              {user ? (
                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="text-xs text-[#526057]">
                    Signed in as <strong className="text-[#202923]">{user.full_name}</strong> ({user.role})
                  </div>
                  <div className="flex items-center gap-2">
                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        className="px-3 py-1.5 text-xs font-semibold border border-[#32745A] text-[#173D32] rounded-sm"
                      >
                        Admin
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="px-3 py-1.5 text-xs font-medium border border-[#D5DCD2] rounded-sm"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    className="text-center px-3 py-2 text-sm font-medium border border-[#D5DCD2] rounded-sm"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="text-center px-3 py-2 text-sm font-medium border border-[#173D32] text-[#173D32] rounded-sm"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="eco-footer-sticky-shell bg-[#173D32] text-[#E6ECE5] border-t border-[#265647]">
        <div className="eco-footer-sticky-track">
          <div className="eco-footer-sticky-panel relative overflow-hidden bg-[#173D32] flex flex-col justify-between">
            {/* Ambient falling leaves layer (matching EcoSaver footer-module) */}
            <div
              className="eco-leaves-layer pointer-events-none absolute inset-0 overflow-hidden"
              aria-hidden="true"
            >
              {FOOTER_LEAVES.map((leaf, idx) => (
                <div
                  key={idx}
                  className="eco-leaf"
                  style={{
                    left: leaf.left,
                    width: `${leaf.width}px`,
                    animationDuration: leaf.duration,
                    animationDelay: leaf.delay,
                  }}
                >
                  <svg viewBox="0 0 24 24" fill="none" className="w-full h-auto text-[#A9BFA7]/45">
                    <path
                      d="M12 2C7.5 5.5 5 10 5 14.2C5 18.2 8.1 21.5 12 21.5C15.9 21.5 19 18.2 19 14.2C19 10 16.5 5.5 12 2Z"
                      fill="currentColor"
                    />
                    <path
                      d="M12 6V21"
                      stroke="#32745A"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              ))}
            </div>

            <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
                <div className="lg:col-span-4 space-y-4">
                  <BrandMark inverted />
                  <p className="text-sm text-[#C9D6CA] leading-relaxed max-w-sm">
                    Community Environmental Management System developed as an NSS student civic-technology initiative for local water stewardship, source waste segregation, and documented field action.
                  </p>
                  <p className="text-xs text-[#A9BFA7] leading-relaxed">
                    Designed for transparent citizen participation, structured verification workflows, and responsible environmental education.
                  </p>
                </div>

                <div className="lg:col-span-3 space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#A9BFA7]">
                    Environmental Resources
                  </h3>
                  <ul className="space-y-2 text-sm">
                    <li>
                      <Link to="/water-pollution" className="hover:text-white transition-colors">
                        Water Pollution &amp; Reporting
                      </Link>
                    </li>
                    <li>
                      <Link to="/waste-management" className="hover:text-white transition-colors">
                        Waste Segregation Guide
                      </Link>
                    </li>
                    <li>
                      <Link to="/awareness" className="hover:text-white transition-colors">
                        Awareness Library &amp; Quiz
                      </Link>
                    </li>
                    <li>
                      <Link to="/community-map" className="hover:text-white transition-colors">
                        Community Observation Map
                      </Link>
                    </li>
                  </ul>
                </div>

                <div className="lg:col-span-2 space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#A9BFA7]">
                    Navigation
                  </h3>
                  <ul className="space-y-2 text-sm">
                    <li>
                      <Link to="/report-issue" className="hover:text-white transition-colors">
                        Report an Issue
                      </Link>
                    </li>
                    <li>
                      <Link to="/community-activities" className="hover:text-white transition-colors">
                        Volunteer Activities
                      </Link>
                    </li>
                    <li>
                      <Link to="/about" className="hover:text-white transition-colors">
                        About NSS Initiative
                      </Link>
                    </li>
                    <li>
                      <Link to="/contact" className="hover:text-white transition-colors">
                        Contact Desk
                      </Link>
                    </li>
                  </ul>
                </div>

                <div className="lg:col-span-3 space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#A9BFA7]">
                    Civic &amp; Data Disclaimer
                  </h3>
                  <p className="text-xs text-[#C9D6CA] leading-relaxed">
                    Public submissions represent citizen field observations pending coordinator verification. Visual water-pollution reports do not constitute certified laboratory testing or official municipal notices.
                  </p>
                  <p className="text-xs text-[#A9BFA7]">
                    Project Workspace: NSS Civic Technology Prototype
                  </p>
                </div>
              </div>

              <div className="mt-10 pt-6 border-t border-[#265647] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#A9BFA7]">
                <p>&copy; {new Date().getFullYear()} ECOGUARD — Community Environmental Management System.</p>
                <div className="flex items-center gap-4">
                  <Link to="/login" className="hover:text-white transition-colors">
                    Account Sign In
                  </Link>
                  <Link to="/admin" className="hover:text-white transition-colors">
                    Coordinator Portal
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
