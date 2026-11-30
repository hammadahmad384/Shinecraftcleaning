import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ChevronDown, Menu, Search, X } from 'lucide-react';
import { ShineCraftLogo } from './ShineCraftLogo';
import { SearchModal } from './SearchModal';
import { useSite } from '../context/SiteContext';
import { isNavRouteActive, MOBILE_NAV_LINKS } from '../utils/navigationLinks';

export function Navbar() {
  const { services } = useSite();
  const location = useLocation();
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile drawer and desktop dropdown on route navigation
  useEffect(() => {
    setMobileOpen(false);
    setServicesOpen(false);
    setSearchOpen(false);
  }, [location.pathname]);

  // Global Cmd+K / Ctrl+K shortcut listener and mobile drawer ESC lock
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const isActive = (path: string) => location.pathname === path;

  const navLinkClass = (active: boolean) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200 py-1 border-b-2 ${
      active
        ? 'text-brand border-brand'
        : 'text-brand/70 border-transparent hover:text-brand hover:border-brand/30'
    }`;

  const mobileDrawer =
    typeof document !== 'undefined'
      ? createPortal(
          <AnimatePresence>
            {mobileOpen && (
              <div className="fixed inset-0 z-50 lg:hidden">
                {/* Blurred glassmorphic backdrop */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  onClick={() => setMobileOpen(false)}
                  aria-hidden="true"
                  className="fixed inset-0 bg-brand-deep/35 backdrop-blur-md"
                />

                {/* Right-hand slide-in glassmorphic drawer */}
                <motion.aside
                  role="dialog"
                  aria-modal="true"
                  aria-label="Mobile navigation drawer"
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={{ type: 'spring', stiffness: 360, damping: 36, mass: 0.9 }}
                  className="fixed top-0 right-0 bottom-0 w-full max-w-[340px] flex flex-col bg-white/82 backdrop-blur-2xl backdrop-saturate-150 border-l border-white/85 ring-1 ring-brand/10 shadow-[-24px_0_60px_-20px_rgba(16,29,50,0.28)]"
                >
                  {/* Drawer header matching desktop navbar height & finish */}
                  <div className="h-16 shrink-0 px-5 flex items-center justify-between border-b border-[#CBD5E1]/50 bg-white/50">
                    <Link
                      to="/"
                      onClick={() => setMobileOpen(false)}
                      aria-label="ShineCraft Home"
                      className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3B828C]"
                    >
                      <ShineCraftLogo variant="dark" size="sm" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => setMobileOpen(false)}
                      aria-label="Close navigation menu"
                      className="p-2 rounded-lg text-brand bg-white/60 border border-white/80 hover:bg-white hover:text-brand-deep transition-colors cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Scrollable navigation links */}
                  <nav
                    aria-label="Mobile navigation"
                    className="flex-1 overflow-y-auto px-4 py-4 space-y-1"
                  >
                    {MOBILE_NAV_LINKS.map((item) => {
                      const active = isNavRouteActive(
                        location.pathname,
                        item.to,
                        item.matchPrefix
                      );
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[15px] transition-all duration-150 ${
                            active
                              ? 'bg-brand/10 text-brand font-semibold border border-brand/15 shadow-xs'
                              : 'text-brand/80 font-medium border border-transparent hover:bg-white/75 hover:text-brand'
                          }`}
                        >
                          <span>{item.label}</span>
                          {active && (
                            <span
                              className="h-1.5 w-1.5 rounded-full bg-[#3B828C]"
                              aria-hidden="true"
                            />
                          )}
                        </Link>
                      );
                    })}
                  </nav>

                  {/* Pinned CTA footer matching desktop header button */}
                  <div className="shrink-0 border-t border-[#CBD5E1]/50 bg-white/65 backdrop-blur-xl px-5 py-4 space-y-2.5">
                    <Link
                      to="/request-a-quote"
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex items-center justify-center gap-2 w-full px-5 py-3 rounded-lg bg-brand text-[#F8FAFC] text-sm font-semibold hover:bg-brand-surface active:scale-[0.98] shadow-[0_12px_28px_-12px_rgba(16,29,50,0.45)] transition-all duration-200"
                    >
                      <span>Get a Free Quote</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                    <p className="text-center text-[11px] font-medium text-brand/60">
                      Melbourne Wide · Tailored AUD Quotations
                    </p>
                  </div>
                </motion.aside>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )
      : null;

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-300 ease-editorial backdrop-blur-2xl backdrop-saturate-150 border-b ${
          scrolled
            ? 'bg-white/75 border-[#CBD5E1]/65 shadow-[0_12px_32px_-16px_rgba(16,29,50,0.16)]'
            : 'bg-white/60 border-white/60 shadow-[0_1px_0_rgba(16,29,50,0.05)]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark (single clean element) */}
          <Link
            to="/"
            aria-label="ShineCraft Home"
            className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3B828C] rounded-md shrink-0"
          >
            <ShineCraftLogo variant="dark" size="md" />
          </Link>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7"
          >
            <div
              className="relative"
              onMouseEnter={() => setServicesOpen(true)}
              onMouseLeave={() => setServicesOpen(false)}
            >
              <button
                type="button"
                aria-expanded={servicesOpen}
                onClick={() => setServicesOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200 py-1 border-b-2 cursor-pointer ${
                  location.pathname.startsWith('/services')
                    ? 'text-brand border-brand'
                    : 'text-brand/70 border-transparent hover:text-brand'
                }`}
              >
                <span>Services</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${servicesOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>

              {servicesOpen && (
                <div className="absolute left-0 top-full pt-2.5 w-[540px] z-50">
                  <div className="bg-white/85 backdrop-blur-2xl backdrop-saturate-150 rounded-2xl border border-white/90 ring-1 ring-brand/10 shadow-[0_24px_56px_-18px_rgba(16,29,50,0.22)] p-5">
                    <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#E2E8F0]">
                      <span className="text-xs font-semibold text-[#64748B]">
                        Melbourne Cleaning Services
                      </span>
                      <Link
                        to="/services"
                        onClick={() => setServicesOpen(false)}
                        className="text-xs font-semibold text-brand hover:text-[#3B828C] transition-colors whitespace-nowrap"
                      >
                        View All Services →
                      </Link>
                    </div>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-2">
                      {services.map((svc) => (
                        <Link
                          key={svc.slug}
                          to={`/services/${svc.slug}`}
                          onClick={() => setServicesOpen(false)}
                          className="text-sm text-brand/85 hover:text-[#3B828C] py-1 transition-colors truncate"
                        >
                          {svc.shortTitle}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/residential-cleaning"
              className={navLinkClass(isActive('/residential-cleaning'))}
            >
              Residential
            </Link>
            <Link
              to="/commercial-cleaning"
              className={navLinkClass(isActive('/commercial-cleaning'))}
            >
              Commercial
            </Link>
            <Link to="/locations" className={navLinkClass(location.pathname.startsWith('/locations'))}>
              Locations
            </Link>
            <Link to="/contact" className={navLinkClass(isActive('/contact'))}>
              Contact
            </Link>
          </nav>

          {/* Zone 3: Search Button + Primary Action + Mobile Trigger */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              aria-label="Search site (Cmd+K)"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-brand/5 border border-brand/10 text-brand text-xs font-semibold hover:bg-brand/10 active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap"
            >
              <Search className="w-4 h-4 text-brand/70" aria-hidden="true" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden md:inline-block px-1.5 py-0.5 rounded bg-brand/10 font-mono text-[10px] text-brand/60">
                ⌘K
              </kbd>
            </button>

            <Link
              to="/request-a-quote"
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-lg bg-brand text-[#F8FAFC] text-sm font-semibold hover:bg-brand-surface active:scale-[0.98] transition-all duration-200 whitespace-nowrap shrink-0"
            >
              Get a Free Quote
            </Link>

            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-lg text-brand hover:bg-[#B6C5D2]/25 transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </header>
      {mobileDrawer}
      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

