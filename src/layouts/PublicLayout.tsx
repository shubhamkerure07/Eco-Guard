import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  LogOut,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BrandMark } from '@/components/common/BrandMark';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';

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

type DropdownKey = 'features' | 'account' | null;

export function PublicLayout() {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<DropdownKey>(null);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const isHeroTopPage = location.pathname === '/' || location.pathname === '/about';

  useEffect(() => {
    setMobileOpen(false);
    setOpenMenu(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const useDarkOverlayNav = isHeroTopPage && !scrolled;

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `nav-press-feedback text-sm font-medium whitespace-nowrap py-1 transition-colors ${
      isActive
        ? useDarkOverlayNav
          ? 'text-white underline underline-offset-8 decoration-2 decoration-[#72adfb]'
          : 'text-[var(--brand-green)] underline underline-offset-8 decoration-2'
        : useDarkOverlayNav
          ? 'text-[#eef4ed]/85 hover:text-white'
          : 'text-[var(--foreground)]/80 hover:text-[var(--foreground)]'
    }`;

  const isFeaturesActive =
    location.pathname.startsWith('/water') ||
    location.pathname.startsWith('/waste') ||
    location.pathname.startsWith('/calculators') ||
    location.pathname.startsWith('/community-map') ||
    location.pathname.startsWith('/projects') ||
    location.pathname.startsWith('/awareness') ||
    location.pathname.startsWith('/faq') ||
    location.pathname.startsWith('/track-report');

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)] text-[var(--foreground)]">
      {/* Fixed Glass Header matching EcoSaver */}
      <header
        ref={navRef}
        className={`fixed top-0 left-0 right-0 z-50 h-16 transition-colors duration-200 ${
          useDarkOverlayNav
            ? 'bg-transparent border-b border-transparent'
            : theme === 'dark'
              ? 'bg-black/70 backdrop-blur-md border-b border-white/10'
              : 'bg-white/85 backdrop-blur-md border-b border-[var(--border)]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0 rounded-sm">
            <BrandMark inverted={useDarkOverlayNav || theme === 'dark'} />
          </Link>

          {/* Center Desktop Navigation */}
          <nav aria-label="Main" className="hidden lg:flex items-center gap-7">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              About
            </NavLink>
            <NavLink to="/partners" className={navLinkClass}>
              Our Partners
            </NavLink>
            <NavLink to="/news" className={navLinkClass}>
              News &amp; Stories
            </NavLink>
            <NavLink to="/events" className={navLinkClass}>
              Events
            </NavLink>

            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu((m) => (m === 'features' ? null : 'features'))}
                aria-expanded={openMenu === 'features'}
                className={`inline-flex items-center gap-1 text-sm font-medium py-1 transition-colors ${
                  isFeaturesActive
                    ? useDarkOverlayNav
                      ? 'text-white underline underline-offset-8 decoration-2 decoration-[#72adfb]'
                      : 'text-[var(--brand-green)] underline underline-offset-8 decoration-2'
                    : useDarkOverlayNav
                      ? 'text-[#eef4ed]/85 hover:text-white'
                      : 'text-[var(--foreground)]/80 hover:text-[var(--foreground)]'
                }`}
              >
                Features
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    openMenu === 'features' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {openMenu === 'features' && (
                <div className="absolute left-1/2 -translate-x-1/2 mt-3 w-[440px] bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-2xl p-4 z-50 grid grid-cols-2 gap-3 text-left">
                  <div className="space-y-1">
                    <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                      Tools &amp; Reporting
                    </div>
                    <Link
                      to="/calculators"
                      className="block px-2.5 py-2 rounded-lg hover:bg-[var(--muted)] transition-colors"
                    >
                      <span className="text-xs font-semibold text-[var(--foreground)] block">
                        Environmental Calculators
                      </span>
                      <span className="text-[11px] text-[var(--muted-foreground)]">
                        Waste &amp; household water tools
                      </span>
                    </Link>
                    <Link
                      to="/report-issue"
                      className="block px-2.5 py-2 rounded-lg hover:bg-[var(--muted)] transition-colors"
                    >
                      <span className="text-xs font-semibold text-[var(--foreground)] block">
                        Report an Issue
                      </span>
                      <span className="text-[11px] text-[var(--muted-foreground)]">
                        5-step observation intake
                      </span>
                    </Link>
                    <Link
                      to="/community-map"
                      className="block px-2.5 py-2 rounded-lg hover:bg-[var(--muted)] transition-colors"
                    >
                      <span className="text-xs font-semibold text-[var(--foreground)] block">
                        Community Map
                      </span>
                      <span className="text-[11px] text-[var(--muted-foreground)]">
                        Interactive coordinate map
                      </span>
                    </Link>
                    <Link
                      to="/track-report"
                      className="block px-2.5 py-2 rounded-lg hover:bg-[var(--muted)] transition-colors"
                    >
                      <span className="text-xs font-semibold text-[var(--foreground)] block">
                        Track Report
                      </span>
                      <span className="text-[11px] text-[var(--muted-foreground)]">
                        Lookup EG-YYYY-XXXX
                      </span>
                    </Link>
                  </div>

                  <div className="space-y-1 border-l border-[var(--border)] pl-3">
                    <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                      Action Hubs
                    </div>
                    <Link
                      to="/water"
                      className="block px-2.5 py-2 rounded-lg hover:bg-[var(--muted)] transition-colors"
                    >
                      <span className="text-xs font-semibold text-[var(--foreground)] block">
                        Water Pollution Hub
                      </span>
                      <span className="text-[11px] text-[var(--muted-foreground)]">
                        Watershed protection &amp; log
                      </span>
                    </Link>
                    <Link
                      to="/waste"
                      className="block px-2.5 py-2 rounded-lg hover:bg-[var(--muted)] transition-colors"
                    >
                      <span className="text-xs font-semibold text-[var(--foreground)] block">
                        Waste Segregation
                      </span>
                      <span className="text-[11px] text-[var(--muted-foreground)]">
                        5-stream item selector
                      </span>
                    </Link>
                    <Link
                      to="/projects"
                      className="block px-2.5 py-2 rounded-lg hover:bg-[var(--muted)] transition-colors"
                    >
                      <span className="text-xs font-semibold text-[var(--foreground)] block">
                        Community Projects
                      </span>
                      <span className="text-[11px] text-[var(--muted-foreground)]">
                        Ongoing &amp; completed work
                      </span>
                    </Link>
                    <Link
                      to="/awareness"
                      className="block px-2.5 py-2 rounded-lg hover:bg-[var(--muted)] transition-colors"
                    >
                      <span className="text-xs font-semibold text-[var(--foreground)] block">
                        Awareness &amp; Quiz
                      </span>
                      <span className="text-[11px] text-[var(--muted-foreground)]">
                        Articles &amp; literacy quiz
                      </span>
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <NavLink to="/faq" className={navLinkClass}>
              FAQ
            </NavLink>
          </nav>

          {/* Right Controls */}
          <div className="hidden lg:flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
              className={`p-2 rounded-lg border transition-colors ${
                useDarkOverlayNav
                  ? 'border-white/20 text-white hover:bg-white/10'
                  : 'border-[var(--border)] text-[var(--foreground)] hover:bg-[var(--muted)]'
              }`}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <Link
              to="/report-issue"
              className="nav-press-feedback h-9 px-4 inline-flex items-center justify-center text-xs font-semibold rounded-[10px] bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] hover:opacity-90 whitespace-nowrap"
            >
              Report Issue
            </Link>

            {user ? (
              <div className="relative flex items-center gap-2">
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    className={`inline-flex items-center gap-1 px-3 h-9 text-xs font-semibold rounded-[10px] border transition-colors ${
                      useDarkOverlayNav
                        ? 'border-white/25 bg-white/10 text-white hover:bg-white/20'
                        : 'border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:bg-[var(--muted)]'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[var(--brand-green)]" />
                    Admin
                  </Link>
                )}

                <button
                  type="button"
                  onClick={() => setOpenMenu((m) => (m === 'account' ? null : 'account'))}
                  aria-expanded={openMenu === 'account'}
                  className={`inline-flex items-center gap-1.5 px-3 h-9 text-xs font-medium rounded-[10px] border transition-colors ${
                    useDarkOverlayNav
                      ? 'border-white/25 bg-white/10 text-white hover:bg-white/20'
                      : 'border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:bg-[var(--muted)]'
                  }`}
                >
                  <UserIcon className="w-3.5 h-3.5" />
                  <span className="max-w-[100px] truncate">{user.full_name}</span>
                  <ChevronDown className="w-3 h-3 opacity-70" />
                </button>

                {openMenu === 'account' && (
                  <div className="absolute right-0 top-12 w-52 bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-2xl py-1.5 z-50 divide-y divide-[var(--border)] text-xs">
                    <div className="px-4 py-2 text-[var(--muted-foreground)]">
                      Signed in as <strong className="text-[var(--foreground)] uppercase">{user.role}</strong>
                    </div>
                    <div className="py-1">
                      <Link to="/profile" className="block px-4 py-2 hover:bg-[var(--muted)] font-medium">
                        My Profile
                      </Link>
                      <Link to="/my-reports" className="block px-4 py-2 hover:bg-[var(--muted)] font-medium">
                        My Reports
                      </Link>
                      <Link to="/my-activities" className="block px-4 py-2 hover:bg-[var(--muted)] font-medium">
                        My Activities
                      </Link>
                      <Link to="/track-report" className="block px-4 py-2 hover:bg-[var(--muted)] font-medium">
                        Track Report
                      </Link>
                    </div>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="w-full text-left px-4 py-2 text-[#e57368] hover:bg-[var(--muted)] flex items-center gap-2 font-medium"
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
                className={`inline-flex items-center gap-1.5 px-3.5 h-9 text-xs font-medium rounded-[10px] border transition-colors ${
                  useDarkOverlayNav
                    ? 'border-white/25 text-white hover:bg-white/10'
                    : 'border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] hover:bg-[var(--muted)]'
                }`}
              >
                <UserIcon className="w-3.5 h-3.5" />
                Login
              </Link>
            )}
          </div>

          {/* Mobile Controls */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className={`p-2 rounded-lg border ${
                useDarkOverlayNav
                  ? 'border-white/25 text-white'
                  : 'border-[var(--border)] text-[var(--foreground)]'
              }`}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <Link
              to="/report-issue"
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)]"
            >
              Report
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className={`p-2 rounded-lg border min-w-[40px] min-h-[40px] flex items-center justify-center ${
                useDarkOverlayNav
                  ? 'border-white/25 text-white bg-black/30'
                  : 'border-[var(--border)] text-[var(--foreground)] bg-[var(--card)]'
              }`}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] px-4 py-4 space-y-1 max-h-[82vh] overflow-y-auto shadow-2xl">
            {[
              { to: '/', label: 'Home' },
              { to: '/about', label: 'About' },
              { to: '/calculators', label: 'Environmental Calculators' },
              { to: '/water', label: 'Water Pollution Hub' },
              { to: '/waste', label: 'Waste Management' },
              { to: '/community-map', label: 'Community Map' },
              { to: '/projects', label: 'Projects' },
              { to: '/events', label: 'Events' },
              { to: '/partners', label: 'Our Partners' },
              { to: '/news', label: 'News & Stories' },
              { to: '/awareness', label: 'Awareness & Quiz' },
              { to: '/faq', label: 'FAQ' },
              { to: '/track-report', label: 'Track Report' },
              { to: '/contact', label: 'Contact' },
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `block px-3 py-2 text-sm font-medium rounded-lg ${
                    isActive
                      ? 'bg-[var(--brand-green-soft)] text-[var(--brand-green-ink)]'
                      : 'hover:bg-[var(--muted)]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            <div className="pt-3 mt-3 border-t border-[var(--border)] space-y-2">
              {user ? (
                <div className="space-y-2">
                  <div className="text-xs text-[var(--muted-foreground)]">
                    Signed in as <strong className="text-[var(--foreground)]">{user.full_name}</strong> ({user.role})
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link to="/profile" className="px-3 py-1.5 text-xs border border-[var(--border)] rounded-lg">
                      Profile
                    </Link>
                    <Link to="/my-reports" className="px-3 py-1.5 text-xs border border-[var(--border)] rounded-lg">
                      My Reports
                    </Link>
                    <Link to="/my-activities" className="px-3 py-1.5 text-xs border border-[var(--border)] rounded-lg">
                      My Activities
                    </Link>
                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        className="px-3 py-1.5 text-xs font-semibold bg-[var(--brand-green-soft)] text-[var(--brand-green-ink)] rounded-lg"
                      >
                        Admin
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="px-3 py-1.5 text-xs font-medium border border-[var(--border)] text-[#e57368] rounded-lg"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    className="text-center px-3 py-2 text-sm font-medium border border-[var(--border)] rounded-lg"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="text-center px-3 py-2 text-sm font-semibold bg-[var(--hero-primary)] text-[var(--hero-primary-foreground)] rounded-lg"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <main className={`flex-1 ${isHeroTopPage ? '' : 'pt-16'}`}>
        <Outlet />
      </main>

      {/* EcoSaver-Inspired Curtain-Reveal Gradient Footer */}
      <footer className="eco-footer-sticky-shell bg-black text-white border-t border-white/10">
        <div className="eco-footer-sticky-track">
          <div className="eco-footer-sticky-panel relative overflow-hidden bg-gradient-to-b from-black via-[#032e15] to-[#0d542b] flex flex-col justify-between">
            {/* Falling translucent leaves */}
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
                  <svg viewBox="0 0 24 24" fill="none" className="w-full h-auto text-[#60bc71]/40">
                    <path
                      d="M12 2C7.5 5.5 5 10 5 14.2C5 18.2 8.1 21.5 12 21.5C15.9 21.5 19 18.2 19 14.2C19 10 16.5 5.5 12 2Z"
                      fill="currentColor"
                    />
                    <path
                      d="M12 6V21"
                      stroke="#a9e2b0"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              ))}
            </div>

            <div className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col justify-between h-full">
              {/* Top-centered brand block matching EcoSaver */}
              <div className="flex flex-col items-center text-center space-y-3 mb-8">
                <BrandMark inverted />
                <p className="text-sm text-[#c8dac9] max-w-md leading-relaxed">
                  Empowering communities through accessible environmental technology. Together, we build cleaner watersheds, transparent reporting, and resilient neighborhoods.
                </p>
              </div>

              {/* 4-column centered directory */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
                <div className="space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#00c758]">
                    Platform
                  </h3>
                  <ul className="space-y-2 text-[#dce8dc]">
                    <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
                    <li><Link to="/calculators" className="hover:text-white transition-colors">Calculators</Link></li>
                    <li><Link to="/report-issue" className="hover:text-white transition-colors">Report an Issue</Link></li>
                    <li><Link to="/community-map" className="hover:text-white transition-colors">Community Map</Link></li>
                  </ul>
                </div>

                <div className="space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#00c758]">
                    Community
                  </h3>
                  <ul className="space-y-2 text-[#dce8dc]">
                    <li><Link to="/projects" className="hover:text-white transition-colors">Projects</Link></li>
                    <li><Link to="/events" className="hover:text-white transition-colors">Events</Link></li>
                    <li><Link to="/partners" className="hover:text-white transition-colors">Our Partners</Link></li>
                    <li><Link to="/news" className="hover:text-white transition-colors">News &amp; Stories</Link></li>
                  </ul>
                </div>

                <div className="space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#00c758]">
                    Resources
                  </h3>
                  <ul className="space-y-2 text-[#dce8dc]">
                    <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
                    <li><Link to="/water" className="hover:text-white transition-colors">Water Hub</Link></li>
                    <li><Link to="/waste" className="hover:text-white transition-colors">Waste Guide</Link></li>
                    <li><Link to="/faq" className="hover:text-white transition-colors">FAQs</Link></li>
                  </ul>
                </div>

                <div className="space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#00c758]">
                    Legal &amp; Contact
                  </h3>
                  <ul className="space-y-2 text-[#dce8dc]">
                    <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                    <li><Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
                    <li><Link to="/reporting-guidelines" className="hover:text-white transition-colors">Reporting Guidelines</Link></li>
                    <li><Link to="/contact" className="hover:text-white transition-colors">Contact Desk</Link></li>
                  </ul>
                </div>
              </div>

              <div className="mt-8 pt-5 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#aebcae]">
                <p>NSS Community Environmental Management System · Observational civic platform</p>
                <p>
                  &copy; {new Date().getFullYear()}{' '}
                  <span className="text-[#00c758] font-semibold">ECOGUARD</span>. All rights reserved.
                </p>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
