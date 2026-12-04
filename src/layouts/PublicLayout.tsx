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

type DropdownKey = 'platform' | 'community' | 'resources' | 'account' | null;

export function PublicLayout() {
  const { user, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<DropdownKey>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileOpen(false);
    setOpenMenu(null);
  }, [location.pathname]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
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

  const isPlatformActive =
    location.pathname.startsWith('/water') ||
    location.pathname.startsWith('/waste') ||
    location.pathname.startsWith('/calculators') ||
    location.pathname.startsWith('/community-map');

  const isCommunityActive =
    location.pathname.startsWith('/projects') ||
    location.pathname.startsWith('/events') ||
    location.pathname.startsWith('/community-activities') ||
    location.pathname.startsWith('/partners');

  const isResourcesActive =
    location.pathname.startsWith('/news') ||
    location.pathname.startsWith('/awareness') ||
    location.pathname.startsWith('/faq') ||
    location.pathname.startsWith('/track-report');

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const toggleMenu = (key: DropdownKey) => {
    setOpenMenu((prev) => (prev === key ? null : key));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F5EF] text-[#202923]">
      <DemoModeBanner />

      <header
        ref={navRef}
        className="sticky top-0 z-40 bg-[#F6F5EF]/95 backdrop-blur-sm border-b border-[#D5DCD2]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#32745A] rounded-sm"
          >
            <BrandMark />
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-6">
            <NavLink to="/about" className={navLinkClass}>
              About
            </NavLink>

            {/* Platform Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleMenu('platform')}
                aria-expanded={openMenu === 'platform'}
                className={`inline-flex items-center gap-1 text-sm font-medium py-1 border-b-2 transition-colors ${
                  isPlatformActive
                    ? 'text-[#173D32] border-[#32745A]'
                    : 'text-[#3D4A42] border-transparent hover:text-[#173D32]'
                }`}
              >
                Action &amp; Tools
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    openMenu === 'platform' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openMenu === 'platform' && (
                <div className="absolute left-0 mt-2 w-64 bg-white border border-[#D5DCD2] rounded-sm shadow-lg py-1.5 z-50 divide-y divide-[#ECEFE9]">
                  <Link to="/water" className="block px-4 py-2.5 text-sm hover:bg-[#F6F5EF]">
                    <span className="font-medium text-[#173D32] block">Water Pollution Hub</span>
                    <span className="text-xs text-[#526057]">Pathways, prevention &amp; observation</span>
                  </Link>
                  <Link to="/waste" className="block px-4 py-2.5 text-sm hover:bg-[#F6F5EF]">
                    <span className="font-medium text-[#173D32] block">Waste Management</span>
                    <span className="text-xs text-[#526057]">5-stream guide &amp; item selector</span>
                  </Link>
                  <Link to="/calculators" className="block px-4 py-2.5 text-sm hover:bg-[#F6F5EF]">
                    <span className="font-medium text-[#173D32] block">Environmental Calculators</span>
                    <span className="text-xs text-[#526057]">Waste &amp; household water estimators</span>
                  </Link>
                  <Link to="/community-map" className="block px-4 py-2.5 text-sm hover:bg-[#F6F5EF]">
                    <span className="font-medium text-[#173D32] block">Community Map</span>
                    <span className="text-xs text-[#526057]">Interactive observation coordinates</span>
                  </Link>
                </div>
              )}
            </div>

            {/* Community Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleMenu('community')}
                aria-expanded={openMenu === 'community'}
                className={`inline-flex items-center gap-1 text-sm font-medium py-1 border-b-2 transition-colors ${
                  isCommunityActive
                    ? 'text-[#173D32] border-[#32745A]'
                    : 'text-[#3D4A42] border-transparent hover:text-[#173D32]'
                }`}
              >
                Community
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    openMenu === 'community' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openMenu === 'community' && (
                <div className="absolute left-0 mt-2 w-64 bg-white border border-[#D5DCD2] rounded-sm shadow-lg py-1.5 z-50 divide-y divide-[#ECEFE9]">
                  <Link to="/projects" className="block px-4 py-2.5 text-sm hover:bg-[#F6F5EF]">
                    <span className="font-medium text-[#173D32] block">Community Projects</span>
                    <span className="text-xs text-[#526057]">Planned, ongoing &amp; completed work</span>
                  </Link>
                  <Link to="/events" className="block px-4 py-2.5 text-sm hover:bg-[#F6F5EF]">
                    <span className="font-medium text-[#173D32] block">Events &amp; Drives</span>
                    <span className="text-xs text-[#526057]">Upcoming &amp; past volunteer activities</span>
                  </Link>
                  <Link to="/partners" className="block px-4 py-2.5 text-sm hover:bg-[#F6F5EF]">
                    <span className="font-medium text-[#173D32] block">Partners &amp; Collaboration</span>
                    <span className="text-xs text-[#526057]">Directory &amp; partnership inquiries</span>
                  </Link>
                </div>
              )}
            </div>

            {/* Resources Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleMenu('resources')}
                aria-expanded={openMenu === 'resources'}
                className={`inline-flex items-center gap-1 text-sm font-medium py-1 border-b-2 transition-colors ${
                  isResourcesActive
                    ? 'text-[#173D32] border-[#32745A]'
                    : 'text-[#3D4A42] border-transparent hover:text-[#173D32]'
                }`}
              >
                Resources
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    openMenu === 'resources' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openMenu === 'resources' && (
                <div className="absolute left-0 mt-2 w-60 bg-white border border-[#D5DCD2] rounded-sm shadow-lg py-1.5 z-50 divide-y divide-[#ECEFE9]">
                  <Link to="/news" className="block px-4 py-2.5 text-sm hover:bg-[#F6F5EF]">
                    <span className="font-medium text-[#173D32] block">News &amp; Stories</span>
                    <span className="text-xs text-[#526057]">Field briefs &amp; project updates</span>
                  </Link>
                  <Link to="/awareness" className="block px-4 py-2.5 text-sm hover:bg-[#F6F5EF]">
                    <span className="font-medium text-[#173D32] block">Awareness &amp; Quiz</span>
                    <span className="text-xs text-[#526057]">Guides &amp; literacy check</span>
                  </Link>
                  <Link to="/faq" className="block px-4 py-2.5 text-sm hover:bg-[#F6F5EF]">
                    <span className="font-medium text-[#173D32] block">FAQ Centre</span>
                    <span className="text-xs text-[#526057]">Common questions answered</span>
                  </Link>
                  <Link to="/track-report" className="block px-4 py-2.5 text-sm hover:bg-[#F6F5EF]">
                    <span className="font-medium text-[#173D32] block">Track a Report</span>
                    <span className="text-xs text-[#526057]">Look up reference EG-YYYY-XXXX</span>
                  </Link>
                </div>
              )}
            </div>

            <NavLink to="/contact" className={navLinkClass}>
              Contact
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
              <div className="relative flex items-center gap-2 pl-2 border-l border-[#D5DCD2]">
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[#32745A] text-[#173D32] bg-white rounded-sm hover:bg-[#EEF2EC] transition-colors"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#32745A]" />
                    Admin
                  </Link>
                )}

                <button
                  type="button"
                  onClick={() => toggleMenu('account')}
                  aria-expanded={openMenu === 'account'}
                  className="inline-flex items-center gap-2 px-2.5 py-1.5 bg-white border border-[#D5DCD2] rounded-sm hover:border-[#173D32]"
                >
                  <UserIcon className="w-3.5 h-3.5 text-[#32745A]" />
                  <span className="text-xs font-medium text-[#202923] max-w-[110px] truncate">
                    {user.full_name}
                  </span>
                  <ChevronDown className="w-3 h-3 text-[#526057]" />
                </button>

                {openMenu === 'account' && (
                  <div className="absolute right-0 top-11 w-52 bg-white border border-[#D5DCD2] rounded-sm shadow-lg py-1.5 z-50 divide-y divide-[#ECEFE9] text-xs">
                    <div className="px-4 py-2 text-[#526057]">
                      Signed in as <strong className="text-[#173D32] uppercase">{user.role}</strong>
                    </div>
                    <div className="py-1">
                      <Link to="/profile" className="block px-4 py-2 hover:bg-[#F6F5EF] font-medium text-[#173D32]">
                        My Profile
                      </Link>
                      <Link to="/my-reports" className="block px-4 py-2 hover:bg-[#F6F5EF] font-medium text-[#173D32]">
                        My Reports
                      </Link>
                      <Link to="/my-activities" className="block px-4 py-2 hover:bg-[#F6F5EF] font-medium text-[#173D32]">
                        My Activities
                      </Link>
                      <Link to="/track-report" className="block px-4 py-2 hover:bg-[#F6F5EF] font-medium text-[#173D32]">
                        Track a Report
                      </Link>
                    </div>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="w-full text-left px-4 py-2 text-[#8C3325] hover:bg-[#F6F5EF] flex items-center gap-2 font-medium"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                )}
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
          <div className="lg:hidden border-t border-[#D5DCD2] bg-white px-4 py-4 space-y-1 max-h-[80vh] overflow-y-auto">
            {[
              { to: '/', label: 'Home' },
              { to: '/about', label: 'About ECOGUARD' },
              { to: '/water', label: 'Water Pollution Hub' },
              { to: '/waste', label: 'Waste Management' },
              { to: '/calculators', label: 'Environmental Calculators' },
              { to: '/community-map', label: 'Community Map' },
              { to: '/projects', label: 'Community Projects' },
              { to: '/events', label: 'Events & Volunteer Drives' },
              { to: '/partners', label: 'Partners & Collaboration' },
              { to: '/news', label: 'News & Stories' },
              { to: '/awareness', label: 'Awareness Library & Quiz' },
              { to: '/faq', label: 'FAQ Centre' },
              { to: '/track-report', label: 'Track Report' },
              { to: '/contact', label: 'Contact' },
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `block px-3 py-2 text-sm font-medium rounded-sm ${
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
                <div className="space-y-2 pt-1">
                  <div className="text-xs text-[#526057]">
                    Signed in as <strong className="text-[#202923]">{user.full_name}</strong> ({user.role})
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link to="/profile" className="px-3 py-1.5 text-xs border border-[#D5DCD2] rounded-sm">
                      Profile
                    </Link>
                    <Link to="/my-reports" className="px-3 py-1.5 text-xs border border-[#D5DCD2] rounded-sm">
                      My Reports
                    </Link>
                    <Link to="/my-activities" className="px-3 py-1.5 text-xs border border-[#D5DCD2] rounded-sm">
                      My Activities
                    </Link>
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
                      className="px-3 py-1.5 text-xs font-medium border border-[#D5DCD2] text-[#8C3325] rounded-sm"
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

            <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-4 space-y-3">
                  <BrandMark inverted />
                  <p className="text-xs sm:text-sm text-[#C9D6CA] leading-relaxed max-w-sm">
                    Community Environmental Management System created as an NSS civic-tech initiative for transparent water observation, source waste segregation, and volunteer fieldwork.
                  </p>
                  <p className="text-xs text-[#A9BFA7] leading-relaxed">
                    Civic observation reports are never presented as laboratory-certified water testing.
                  </p>
                </div>

                <div className="lg:col-span-3 space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#A9BFA7]">
                    Action &amp; Tools
                  </h3>
                  <ul className="space-y-1.5 text-xs sm:text-sm">
                    <li><Link to="/water" className="hover:text-white">Water Pollution Hub</Link></li>
                    <li><Link to="/waste" className="hover:text-white">Waste Segregation</Link></li>
                    <li><Link to="/calculators" className="hover:text-white">Environmental Calculators</Link></li>
                    <li><Link to="/community-map" className="hover:text-white">Community Map</Link></li>
                    <li><Link to="/track-report" className="hover:text-white">Track a Report</Link></li>
                  </ul>
                </div>

                <div className="lg:col-span-2 space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#A9BFA7]">
                    Community
                  </h3>
                  <ul className="space-y-1.5 text-xs sm:text-sm">
                    <li><Link to="/projects" className="hover:text-white">Projects</Link></li>
                    <li><Link to="/events" className="hover:text-white">Events</Link></li>
                    <li><Link to="/partners" className="hover:text-white">Partners</Link></li>
                    <li><Link to="/news" className="hover:text-white">News &amp; Stories</Link></li>
                    <li><Link to="/faq" className="hover:text-white">FAQ Centre</Link></li>
                  </ul>
                </div>

                <div className="lg:col-span-3 space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#A9BFA7]">
                    Transparency &amp; Governance
                  </h3>
                  <ul className="space-y-1.5 text-xs sm:text-sm">
                    <li><Link to="/privacy" className="hover:text-white">Privacy Policy</Link></li>
                    <li><Link to="/terms" className="hover:text-white">Terms of Use</Link></li>
                    <li><Link to="/reporting-guidelines" className="hover:text-white">Reporting Guidelines</Link></li>
                    <li><Link to="/data-policy" className="hover:text-white">Data &amp; Transparency Policy</Link></li>
                    <li><Link to="/contact" className="hover:text-white">Contact Desk</Link></li>
                  </ul>
                </div>
              </div>

              <div className="mt-8 pt-5 border-t border-[#265647] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#A9BFA7]">
                <p>&copy; {new Date().getFullYear()} ECOGUARD — Community Environmental Management System.</p>
                <div className="flex items-center gap-4">
                  <Link to="/about" className="hover:text-white">About</Link>
                  <Link to="/login" className="hover:text-white">Sign In</Link>
                  <Link to="/admin" className="hover:text-white">Coordinator Portal</Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
