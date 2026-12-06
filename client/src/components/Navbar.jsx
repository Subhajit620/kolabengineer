import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, BookOpen, House, Info, Layers, LayoutDashboard, Lock, LogOut, Menu, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import BrandLogo from './BrandLogo';

const navigation = [
  { to: '/', label: 'Home', icon: House },
  { to: '/projects', label: 'Projects', icon: Layers },
  { to: '/blogs', label: 'Blogs', icon: BookOpen },
  { to: '/about', label: 'About', icon: Info },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef(null);
  const menuButtonRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const { user, isAdmin, logoutUser } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const firstName = user?.name?.trim().split(/\s+/)[0];

  function handleSignOut() {
    logoutUser();
    setMobileOpen(false);
    if (location.pathname.startsWith('/admin')) {
      navigate('/admin/login', { replace: true });
    }
  }

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;

    function handleEscape(event) {
      if (event.key !== 'Escape') return;
      setMobileOpen(false);
      menuButtonRef.current?.focus();
    }

    function handleOutsidePress(event) {
      if (!headerRef.current?.contains(event.target)) setMobileOpen(false);
    }

    document.addEventListener('keydown', handleEscape);
    document.addEventListener('pointerdown', handleOutsidePress);
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.removeEventListener('pointerdown', handleOutsidePress);
    };
  }, [mobileOpen]);

  function closeMenu() {
    setMobileOpen(false);
  }

  return (
    <header ref={headerRef} className="glass-nav sticky top-0 z-40 border-b border-slate-200/80">
      <div className="relative mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-6 lg:px-8">
        <Link to="/" onClick={closeMenu} className="group flex min-w-0 w-fit items-center rounded-xl py-1">
          <BrandLogo variant="nav" />
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 rounded-xl border border-slate-200/90 bg-slate-50/80 p-1 lg:flex">
          {navigation.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `relative isolate inline-flex min-h-10 items-center gap-2 rounded-lg px-3.5 text-sm font-semibold transition-colors ${isActive ? 'text-indigo-700' : 'text-slate-600 hover:text-slate-950'}`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 -z-10 rounded-lg border border-slate-200 bg-white shadow-sm"
                    />
                  )}
                  <Icon aria-hidden="true" className="h-4 w-4" />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center justify-end gap-1.5 sm:gap-2">
          {isAdmin ? (
            <>
              <NavLink to="/admin/dashboard" className={({ isActive }) => `hidden min-h-11 items-center gap-2 rounded-lg px-2.5 text-sm font-semibold lg:inline-flex ${isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-100'}`}>
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#042B5E] text-xs font-extrabold text-white">
                  {firstName?.charAt(0).toUpperCase() || 'A'}
                </span>
                <span className="max-w-24 truncate">Admin</span>
              </NavLink>
              <button
                type="button"
                onClick={handleSignOut}
                aria-label="Sign out"
                title="Sign out"
                className="hidden h-11 w-9 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 lg:grid"
              >
                <LogOut aria-hidden="true" className="h-4 w-4" />
              </button>
            </>
          ) : (
            <NavLink to="/admin/login" className={({ isActive }) => `hidden min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold lg:inline-flex ${isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}>
              <Lock aria-hidden="true" className="h-3.5 w-3.5" />
              Admin
            </NavLink>
          )}

          <NavLink
            to="/contact"
            onClick={closeMenu}
            className={({ isActive }) => `group inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold shadow-sm transition-colors sm:px-4 sm:text-sm ${isActive ? 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200' : 'bg-indigo-700 text-white hover:bg-indigo-800'}`}
          >
            Contact <ArrowUpRight aria-hidden="true" className="hidden h-4 w-4 transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5 sm:block" />
          </NavLink>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            aria-controls={mobileOpen ? 'mobile-navigation' : undefined}
            className="grid h-11 w-11 place-items-center rounded-lg border border-slate-200 bg-white text-slate-800 transition-colors hover:border-indigo-200 hover:text-indigo-700 lg:hidden"
          >
            {mobileOpen ? <X aria-hidden="true" className="h-5 w-5" /> : <Menu aria-hidden="true" className="h-5 w-5" />}
          </button>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              id="mobile-navigation"
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: reduceMotion ? 0 : -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduceMotion ? 0 : -6 }}
              transition={{ duration: reduceMotion ? 0 : 0.16 }}
              className="absolute inset-x-3 top-full mt-2 max-h-[calc(100dvh-6rem)] space-y-1 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-elevated sm:left-auto sm:right-6 sm:w-72 lg:hidden"
            >
              {navigation.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold ${isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-50'}`
                  }
                >
                  <Icon aria-hidden="true" className="h-4 w-4" />
                  {label}
                </NavLink>
              ))}
              <div className="space-y-1 border-t border-slate-100 pt-1">
                {isAdmin ? (
                  <>
                    <NavLink
                      to="/admin/dashboard"
                      onClick={closeMenu}
                      className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold ${isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-50'}`}
                    >
                      <LayoutDashboard aria-hidden="true" className="h-4 w-4" /> Admin Dashboard
                    </NavLink>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <LogOut aria-hidden="true" className="h-4 w-4" /> Sign out
                    </button>
                  </>
                ) : (
                  <NavLink to="/admin/login" onClick={closeMenu} className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                    <Lock aria-hidden="true" className="h-4 w-4" /> Admin Login
                  </NavLink>
                )}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
