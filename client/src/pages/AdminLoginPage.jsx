import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../utils/api';
import { useApp } from '../context/AppContext';
import { usePageSEO } from '../utils/usePageSEO';
import logoMark from '../assets/kolab-logo-mark.png';
import AdminLoginRobot from '../components/AdminLoginRobot';

const SECURITY_PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Administrators only',
    detail: 'Public sign-ups and non-admin accounts are blocked at both UI and API level.',
  },
  {
    icon: KeyRound,
    title: 'Signed JWT session',
    detail: 'Verified credentials issue an encrypted admin token for dashboard control.',
  },
  {
    icon: Lock,
    title: 'Direct admin redirect',
    detail: 'Authorized sign-in routes straight into the protected Admin Dashboard.',
  },
];

export default function AdminLoginPage() {
  const { isAdmin, loginUser, showToast } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const reduceMotion = useReducedMotion();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusField, setFocusField] = useState('idle'); // 'idle' | 'email' | 'password'
  const [status, setStatus] = useState('idle'); // 'idle' | 'loading' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('');
  const [shakeCount, setShakeCount] = useState(0);

  const redirectedFromGuard = Boolean(location.state?.restricted);

  // Prevent search engines from indexing the private admin login portal
  usePageSEO({
    title: 'Admin Login | Kolab Engineer',
    description: 'Private administrator login portal for Kolab Engineer.',
    path: '/admin/login',
    robots: 'noindex, nofollow',
  });

  // Already signed in as admin -> redirect immediately to Admin Dashboard
  if (isAdmin && status !== 'success') {
    return <Navigate to="/admin/dashboard" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (status === 'loading' || status === 'success') return;

    setErrorMessage('');
    setStatus('loading');

    try {
      const res = await api.login({ email: email.trim(), password });
      if (res.user?.role !== 'admin') {
        throw new Error('Access denied. Only authorized Kolab Engineer administrators can log in.');
      }

      setStatus('success');
      loginUser(res.user, res.token);

      setTimeout(
        () => {
          navigate('/admin/dashboard', { replace: true });
        },
        reduceMotion ? 100 : 750
      );
    } catch (err) {
      const msg = err.message || 'Invalid administrator credentials.';
      setStatus('error');
      setErrorMessage(msg);
      setShakeCount((c) => c + 1);
      showToast(msg, 'error');
    }
  }

  return (
    <div className="relative isolate flex min-h-[calc(100dvh-4.5rem)] items-center justify-center overflow-hidden px-4 py-10 sm:px-6 lg:px-8">
      {/* Soft animated ambient background behind the entire portal */}
      {!reduceMotion && (
        <>
          <motion.div
            aria-hidden="true"
            animate={{ x: [0, 24, 0], y: [0, -18, 0], scale: [1, 1.08, 1] }}
            transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -left-24 top-8 -z-10 h-80 w-80 rounded-full bg-indigo-200/45 blur-3xl"
          />
          <motion.div
            aria-hidden="true"
            animate={{ x: [0, -24, 0], y: [0, 22, 0], scale: [1, 1.1, 1] }}
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
            className="pointer-events-none absolute -right-24 bottom-8 -z-10 h-80 w-80 rounded-full bg-orange-200/40 blur-3xl"
          />
        </>
      )}

      <div className="mx-auto grid w-full max-w-5xl items-stretch gap-5 lg:grid-cols-[1.02fr_1fr]">
        {/* LEFT ANIMATED SECURITY & BRAND STAGE */}
        <motion.aside
          initial={{ opacity: 0, x: reduceMotion ? 0 : -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="engineering-hero relative isolate hidden flex-col justify-between overflow-hidden rounded-[2rem] p-8 text-white shadow-elevated sm:p-10 lg:flex"
        >
          <div className="engineering-grid pointer-events-none absolute inset-0" />

          {!reduceMotion && (
            <>
              <motion.div
                aria-hidden="true"
                animate={{ scale: [1, 1.15, 1], opacity: [0.25, 0.42, 0.25] }}
                transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-orange-500/25 blur-3xl"
              />
              <motion.div
                aria-hidden="true"
                animate={{ scale: [1, 1.12, 1], opacity: [0.2, 0.38, 0.2] }}
                transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-indigo-500/30 blur-3xl"
              />
            </>
          )}

          {/* Top Restricted Badge */}
          <div className="relative z-10 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-300/30 bg-orange-500/15 px-3.5 py-1.5 text-xs font-bold tracking-wide text-orange-200">
              <span className="relative flex h-2 w-2">
                {!reduceMotion && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-400 opacity-75" />
                )}
                <span className="relative inline-flex h-2 w-2 rounded-full bg-orange-400" />
              </span>
              RESTRICTED ADMIN PORTAL
            </span>
          </div>

          {/* Center Interactive Kolab Robotics Sentinel */}
          <div className="relative z-10 my-4 flex flex-col items-center text-center">
            <AdminLoginRobot
              focusField={focusField}
              emailLength={email.length}
              showPassword={showPassword}
              status={status}
            />

            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-white">
              KOLAB <span className="text-orange-400">ENGINEER</span>
            </h2>
            <p className="mt-1 text-xs font-semibold tracking-[0.18em] text-slate-300 uppercase">
              Innovation for the nation
            </p>
          </div>

          {/* Bottom Security Pillars */}
          <div className="relative z-10 space-y-3">
            {SECURITY_PILLARS.map(({ icon: Icon, title, detail }, idx) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + idx * 0.1, duration: 0.35 }}
                className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-sm"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 text-teal-200">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-bold text-white">{title}</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-slate-300">{detail}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.aside>

        {/* RIGHT ANIMATED ADMIN LOGIN CARD */}
        <motion.section
          key={shakeCount}
          initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
          animate={
            shakeCount > 0 && !reduceMotion
              ? { opacity: 1, y: 0, x: [0, -9, 9, -6, 6, -3, 3, 0] }
              : { opacity: 1, y: 0, x: 0 }
          }
          transition={{ duration: shakeCount > 0 ? 0.45 : 0.45, ease: [0.22, 1, 0.36, 1] }}
          aria-labelledby="admin-login-heading"
          className="market-card relative mx-auto flex w-full max-w-lg flex-col justify-center overflow-hidden rounded-[2rem] border border-slate-200/90 bg-white/95 p-5 backdrop-blur-md sm:p-10 lg:mx-0 lg:max-w-none"
        >
          {/* Top accent gradient strip */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#042B5E] via-indigo-600 to-[#F0640A]"
          />

          {/* Mobile Robot Banner */}
          <div className="engineering-hero relative mb-6 overflow-hidden rounded-2xl px-4 py-5 text-white lg:hidden">
            <div className="engineering-grid pointer-events-none absolute inset-0" />
            <div className="relative z-10">
              <AdminLoginRobot
                focusField={focusField}
                emailLength={email.length}
                showPassword={showPassword}
                status={status}
              />
            </div>
          </div>

          {/* Header */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="brand-logo-badge flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl p-1.5 lg:hidden">
                <img src={logoMark} alt="Kolab Engineer logo" className="h-full w-full object-contain" />
              </div>
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  Admin Only
                </span>
                <h1 id="admin-login-heading" className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  Administrator Sign In
                </h1>
              </div>
            </div>
          </div>

          <p className="mt-2.5 text-sm leading-relaxed text-slate-500">
            This login is strictly for authorized <strong className="font-semibold text-slate-700">Kolab Engineer</strong>{' '}
            administrators. Visitors can browse projects and contact us without an account.
          </p>

          {/* Guard Notice when redirected from /admin/dashboard */}
          <AnimatePresence>
            {redirectedFromGuard && !errorMessage && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                role="status"
                className="mt-4 flex items-start gap-2.5 rounded-2xl border border-indigo-200 bg-indigo-50/80 px-4 py-3 text-xs font-medium text-indigo-800"
              >
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                <span>Sign in with your administrator credentials to open the Admin Dashboard.</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Error Banner */}
          <AnimatePresence>
            {errorMessage && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6 }}
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <span>{errorMessage}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Success Banner */}
          <AnimatePresence>
            {status === 'success' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-4 flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>Access granted — redirecting to Admin Dashboard…</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form */}
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <motion.div
              initial={{ opacity: 0, y: reduceMotion ? 0 : 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 }}
            >
              <label htmlFor="admin-email" className="mb-1.5 block text-xs font-bold text-slate-700">
                Admin Email
              </label>
              <div className="relative">
                <Mail
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  required
                  disabled={status === 'loading' || status === 'success'}
                  value={email}
                  onFocus={() => setFocusField('email')}
                  onBlur={() => setFocusField('idle')}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errorMessage) {
                      setErrorMessage('');
                      setStatus('idle');
                    }
                  }}
                  placeholder="admin@kolabengineer.com"
                  className="auth-field pl-10"
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: reduceMotion ? 0 : 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.14 }}
            >
              <label htmlFor="admin-password" className="mb-1.5 block text-xs font-bold text-slate-700">
                Admin Password
              </label>
              <div className="relative">
                <KeyRound
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  minLength={6}
                  disabled={status === 'loading' || status === 'success'}
                  value={password}
                  onFocus={() => setFocusField('password')}
                  onBlur={() => setFocusField('idle')}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errorMessage) {
                      setErrorMessage('');
                      setStatus('idle');
                    }
                  }}
                  placeholder="Enter administrator password"
                  className="auth-field pl-10 pr-12"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="absolute inset-y-0 right-2 grid w-9 place-items-center rounded-lg text-slate-500 transition hover:text-indigo-700"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: reduceMotion ? 0 : 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="pt-1"
            >
              <motion.button
                type="submit"
                disabled={status === 'loading' || status === 'success'}
                whileHover={reduceMotion ? undefined : { scale: 1.01 }}
                whileTap={reduceMotion ? undefined : { scale: 0.985 }}
                className={`group relative flex min-h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-xl px-5 text-sm font-bold text-white shadow-md transition-all disabled:cursor-not-allowed ${
                  status === 'success'
                    ? 'bg-emerald-600 shadow-emerald-600/25'
                    : 'bg-gradient-to-r from-[#042B5E] via-indigo-700 to-indigo-600 shadow-indigo-700/25 hover:brightness-110'
                }`}
              >
                {!reduceMotion && status === 'idle' && (
                  <span aria-hidden="true" className="brand-logo-sheen opacity-60" />
                )}

                {status === 'loading' ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Verifying admin credentials…</span>
                  </>
                ) : status === 'success' ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Access Granted</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    <span>Sign In to Admin Dashboard</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </>
                )}
              </motion.button>
            </motion.div>
          </form>

          {/* Footer helper */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-5 text-xs text-slate-500">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 font-semibold text-slate-600 transition hover:text-indigo-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to public site
            </Link>
            <span className="font-medium text-slate-400">Unauthorized access is prohibited</span>
          </div>
        </motion.section>
      </div>
    </div>
  );
}
