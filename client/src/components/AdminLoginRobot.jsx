import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import logoMark from '../assets/kolab-logo-mark.png';

/**
 * Interactive Kolab Engineer Security Bot for the Admin Login stage.
 * Reacts smoothly to form focus, email typing, password privacy shielding,
 * show-password peeking, verification scanning, error denial, and admin grant.
 */
export default function AdminLoginRobot({
  focusField = 'idle', // 'idle' | 'email' | 'password'
  emailLength = 0,
  showPassword = false,
  status = 'idle', // 'idle' | 'loading' | 'success' | 'error'
}) {
  const reduceMotion = useReducedMotion();
  const [blinking, setBlinking] = useState(false);

  // Subtle natural eye blink in idle/email modes
  useEffect(() => {
    if (reduceMotion) return;
    const interval = setInterval(() => {
      setBlinking(true);
      const t = setTimeout(() => setBlinking(false), 150);
      return () => clearTimeout(t);
    }, 3800);
    return () => clearInterval(interval);
  }, [reduceMotion]);

  const isScanning = status === 'loading';
  const isSuccess = status === 'success';
  const isError = status === 'error';
  const isCoveringEyes = !isScanning && !isSuccess && !isError && focusField === 'password' && !showPassword;
  const isPeeking = !isScanning && !isSuccess && !isError && focusField === 'password' && showPassword;

  // Map email length smoothly to eye look direction (-8 to +8 px)
  const eyeLookX =
    focusField === 'email' && !isScanning && !isSuccess && !isError
      ? Math.min(8, Math.max(-8, -8 + emailLength * 0.65))
      : isPeeking
        ? 3
        : 0;

  const eyeLookY = focusField === 'email' ? 2.5 : isPeeking ? 2 : 0;
  const headRotate = isError ? 0 : focusField === 'email' ? Math.min(5, Math.max(-5, -4 + emailLength * 0.35)) : isPeeking ? 4 : 0;

  // Status color & telemetry readout
  const ledColor = isSuccess
    ? '#34D399'
    : isError
      ? '#FB7185'
      : isScanning
        ? '#38BDF8'
        : isCoveringEyes
          ? '#F59E0B'
          : '#38BDF8';

  const statusText = isSuccess
    ? 'ACCESS GRANTED'
    : isError
      ? 'ACCESS DENIED'
      : isScanning
        ? 'VERIFYING TOKEN'
        : isCoveringEyes
          ? 'PRIVACY SHIELD ON'
          : isPeeking
            ? 'PASSWORD VISIBLE'
            : focusField === 'email'
              ? 'TRACKING ADMIN ID'
              : 'SENTINEL STANDBY';

  return (
    <div className="relative mx-auto flex w-full max-w-[290px] flex-col items-center select-none">
      {/* Live telemetry status pill */}
      <motion.div
        key={statusText}
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-slate-950/60 px-3 py-1 font-mono text-[10px] font-semibold tracking-widest text-slate-200 backdrop-blur-sm"
      >
        <span
          className="h-2 w-2 rounded-full transition-colors duration-300"
          style={{
            backgroundColor: ledColor,
            boxShadow: `0 0 10px ${ledColor}`,
          }}
        />
        {statusText}
      </motion.div>

      {/* Orbital stage + hovering robot */}
      <div className="relative flex h-[230px] w-full items-center justify-center">
        {/* Background rotating mechanical radar rings */}
        {!reduceMotion && (
          <>
            <motion.div
              aria-hidden="true"
              animate={{ rotate: 360 }}
              transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
              className="pointer-events-none absolute h-52 w-52 rounded-full border border-dashed border-indigo-300/25"
            />
            <motion.div
              aria-hidden="true"
              animate={{ rotate: -360 }}
              transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
              className="pointer-events-none absolute h-44 w-44 rounded-full border border-orange-400/30 border-b-transparent border-l-transparent"
            />
          </>
        )}

        {/* Ambient glow matching live state */}
        <motion.div
          aria-hidden="true"
          animate={{ opacity: [0.28, 0.48, 0.28], scale: [0.95, 1.05, 0.95] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute h-36 w-36 rounded-full blur-2xl transition-colors duration-500"
          style={{ backgroundColor: `${ledColor}35` }}
        />

        {/* Hovering Security Robot SVG */}
        <motion.div
          animate={
            reduceMotion
              ? undefined
              : isError
                ? { x: [0, -8, 8, -5, 5, 0], y: 0 }
                : isSuccess
                  ? { y: [0, -12, -4, -10, 0] }
                  : { y: [0, -8, 0] }
          }
          transition={
            isError
              ? { duration: 0.45 }
              : isSuccess
                ? { duration: 0.9, ease: 'easeOut' }
                : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
          }
          className="relative z-10 h-[215px] w-[220px]"
        >
          <svg viewBox="0 0 240 230" fill="none" className="h-full w-full overflow-visible" aria-hidden="true">
            <defs>
              <linearGradient id="bot-navy" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#1E3A8A" />
                <stop offset="55%" stopColor="#0A2552" />
                <stop offset="100%" stopColor="#041533" />
              </linearGradient>
              <linearGradient id="bot-trim" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E2E8F0" />
                <stop offset="100%" stopColor="#94A3B8" />
              </linearGradient>
              <linearGradient id="bot-orange" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FB923C" />
                <stop offset="100%" stopColor="#EA580C" />
              </linearGradient>
              <linearGradient id="bot-visor" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0B1226" />
                <stop offset="100%" stopColor="#131E3A" />
              </linearGradient>
              <linearGradient id="bot-thruster" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={ledColor} stopOpacity="0.9" />
                <stop offset="100%" stopColor={ledColor} stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Hover Thruster Jet */}
            <motion.ellipse
              cx="120"
              cy="202"
              rx="18"
              ry="14"
              fill="url(#bot-thruster)"
              animate={reduceMotion ? undefined : { ry: [11, 17, 11], opacity: [0.65, 1, 0.65] }}
              transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
            />

            {/* Floating PCB Circuit Nodes Left & Right */}
            <g opacity="0.65">
              <path d="M22 142H48L58 152H68" stroke="#60A5FA" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="20" cy="142" r="3.5" fill="#0B1226" stroke="#60A5FA" strokeWidth="1.5" />
              <path d="M218 142H192L182 152H172" stroke="#FB923C" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="220" cy="142" r="3.5" fill="#0B1226" stroke="#FB923C" strokeWidth="1.5" />
            </g>

            {/* TORSO / CHASSIS */}
            <g>
              {/* Neck connector */}
              <rect x="106" y="114" width="28" height="14" rx="5" fill="#334155" />
              <line x1="112" y1="119" x2="128" y2="119" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />

              {/* Main rounded chest armor */}
              <path
                d="M72 132C72 125 78 120 86 120H154C162 120 168 125 168 132L161 182C160 190 153 196 144 196H96C87 196 80 190 79 182L72 132Z"
                fill="url(#bot-navy)"
                stroke="url(#bot-trim)"
                strokeWidth="2.5"
              />

              {/* Orange collar accent stripes */}
              <path d="M84 128H102" stroke="url(#bot-orange)" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M138 128H156" stroke="url(#bot-orange)" strokeWidth="3.5" strokeLinecap="round" />

              {/* Chest Core Reactor Ring */}
              <circle cx="120" cy="158" r="21" fill="#FFFFFF" stroke={ledColor} strokeWidth="2.5" />
              <image
                href={logoMark}
                x="104"
                y="142"
                width="32"
                height="32"
                preserveAspectRatio="xMidYMid meet"
              />

              {/* Thruster nozzle */}
              <path d="M102 196H138L133 204H107L102 196Z" fill="#475569" stroke="#94A3B8" strokeWidth="1.5" />
            </g>

            {/* ANIMATED HEAD GROUP */}
            <motion.g
              style={{ originX: '120px', originY: '112px' }}
              animate={{ rotate: headRotate }}
              transition={{ type: 'spring', stiffness: 220, damping: 20 }}
            >
              {/* Antenna */}
              <line x1="120" y1="36" x2="120" y2="18" stroke="#94A3B8" strokeWidth="3.5" strokeLinecap="round" />
              <motion.circle
                cx="120"
                cy="14"
                r="6.5"
                fill={ledColor}
                animate={
                  reduceMotion
                    ? undefined
                    : isScanning
                      ? { scale: [1, 1.35, 1], opacity: [0.7, 1, 0.7] }
                      : { opacity: [0.75, 1, 0.75] }
                }
                transition={{ duration: isScanning ? 0.6 : 2, repeat: Infinity }}
              />

              {/* Ear Sensor Pods */}
              <rect x="48" y="64" width="12" height="28" rx="6" fill="url(#bot-orange)" />
              <rect x="180" y="64" width="12" height="28" rx="6" fill="url(#bot-orange)" />

              {/* Helmet Shell */}
              <rect
                x="58"
                y="36"
                width="124"
                height="80"
                rx="30"
                fill="url(#bot-navy)"
                stroke="url(#bot-trim)"
                strokeWidth="2.8"
              />

              {/* Top specular highlight */}
              <path
                d="M84 44H156"
                stroke="rgba(255,255,255,0.28)"
                strokeWidth="3"
                strokeLinecap="round"
              />

              {/* Glossy Glass Visor */}
              <rect
                x="70"
                y="50"
                width="100"
                height="52"
                rx="19"
                fill="url(#bot-visor)"
                stroke="#334155"
                strokeWidth="2"
              />

              {/* VISOR CONTENT BY STATE */}
              {isScanning ? (
                /* Scanning Laser Bar */
                <g>
                  <motion.rect
                    x="78"
                    y="72"
                    width="84"
                    height="8"
                    rx="4"
                    fill="#38BDF8"
                    opacity="0.22"
                  />
                  <motion.rect
                    y="72"
                    width="34"
                    height="8"
                    rx="4"
                    fill="#38BDF8"
                    animate={{ x: [78, 128, 78] }}
                    transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
                  />
                </g>
              ) : isError ? (
                /* Error X Eyes */
                <g stroke="#FB7185" strokeWidth="4.5" strokeLinecap="round">
                  <line x1="92" y1="68" x2="106" y2="82" />
                  <line x1="106" y1="68" x2="92" y2="82" />
                  <line x1="134" y1="68" x2="148" y2="82" />
                  <line x1="148" y1="68" x2="134" y2="82" />
                </g>
              ) : isSuccess ? (
                /* Happy Curved Emerald Eyes */
                <g stroke="#34D399" strokeWidth="4.5" strokeLinecap="round" fill="none">
                  <path d="M89 79C93 69 105 69 109 79" />
                  <path d="M131 79C135 69 147 69 151 79" />
                  <path d="M108 91C114 96 126 96 132 91" strokeWidth="3" />
                </g>
              ) : (
                /* Live Tracking LED Eyes */
                <motion.g
                  animate={{ x: eyeLookX, y: eyeLookY }}
                  transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                >
                  <motion.rect
                    x="90"
                    y="66"
                    width="18"
                    height="20"
                    rx="8"
                    fill={ledColor}
                    animate={{ scaleY: blinking ? 0.14 : 1 }}
                    style={{ originY: '76px' }}
                    transition={{ duration: 0.1 }}
                  />
                  <motion.rect
                    x="132"
                    y="66"
                    width="18"
                    height="20"
                    rx="8"
                    fill={ledColor}
                    animate={{ scaleY: blinking ? 0.14 : 1 }}
                    style={{ originY: '76px' }}
                    transition={{ duration: 0.1 }}
                  />
                  {/* Tiny specular glint inside each eye */}
                  {!blinking && (
                    <>
                      <circle cx="95" cy="71" r="2.6" fill="#FFFFFF" opacity="0.85" />
                      <circle cx="137" cy="71" r="2.6" fill="#FFFFFF" opacity="0.85" />
                    </>
                  )}
                </motion.g>
              )}
            </motion.g>

            {/* ARTICULATED LEFT ROBOTIC ARM */}
            <motion.g
              style={{ originX: '68px', originY: '136px' }}
              animate={
                isCoveringEyes
                  ? { rotate: 122, x: 14, y: -14 }
                  : isPeeking
                    ? { rotate: 112, x: 12, y: -12 }
                    : isSuccess
                      ? { rotate: 145, x: 6, y: -8 }
                      : { rotate: 8, x: 0, y: 0 }
              }
              transition={{ type: 'spring', stiffness: 240, damping: 20 }}
            >
              <circle cx="68" cy="136" r="8" fill="#475569" stroke="#CBD5E1" strokeWidth="2" />
              <rect x="52" y="138" width="16" height="44" rx="8" fill="url(#bot-navy)" stroke="#CBD5E1" strokeWidth="2" />
              {/* Orange robotic hand */}
              <circle cx="60" cy="184" r="10" fill="url(#bot-orange)" stroke="#FED7AA" strokeWidth="1.5" />
            </motion.g>

            {/* ARTICULATED RIGHT ROBOTIC ARM */}
            <motion.g
              style={{ originX: '172px', originY: '136px' }}
              animate={
                isCoveringEyes
                  ? { rotate: -122, x: -14, y: -14 }
                  : isPeeking
                    ? { rotate: -34, x: -4, y: 0 }
                    : isSuccess
                      ? { rotate: -145, x: -6, y: -8 }
                      : { rotate: -8, x: 0, y: 0 }
              }
              transition={{ type: 'spring', stiffness: 240, damping: 20 }}
            >
              <circle cx="172" cy="136" r="8" fill="#475569" stroke="#CBD5E1" strokeWidth="2" />
              <rect x="172" y="138" width="16" height="44" rx="8" fill="url(#bot-navy)" stroke="#CBD5E1" strokeWidth="2" />
              {/* Orange robotic hand */}
              <circle cx="180" cy="184" r="10" fill="url(#bot-orange)" stroke="#FED7AA" strokeWidth="1.5" />
            </motion.g>
          </svg>
        </motion.div>

        {/* Ground Shadow synced with Hover */}
        <motion.div
          aria-hidden="true"
          animate={reduceMotion ? undefined : { scaleX: [1, 0.82, 1], opacity: [0.42, 0.25, 0.42] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute bottom-1 h-3 w-28 rounded-full bg-slate-950/75 blur-md"
        />
      </div>
    </div>
  );
}
