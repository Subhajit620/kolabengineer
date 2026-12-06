import { motion, useReducedMotion } from 'framer-motion';
import logoMark from '../assets/kolab-logo-mark.png';

export default function BrandLogo({ variant = 'nav', showTagline = false }) {
  const reduceMotion = useReducedMotion();

  const isLarge = variant === 'footer' || variant === 'auth';
  const badgeClasses = isLarge
    ? 'h-14 w-14 rounded-2xl p-1.5'
    : 'h-10 w-10 rounded-xl p-1 sm:h-11 sm:w-11 sm:rounded-2xl sm:p-1.5';

  return (
    <span className="inline-flex min-w-0 items-center gap-2.5 sm:gap-3">
      <motion.span
        whileHover={reduceMotion ? undefined : { scale: 1.06, rotate: -2 }}
        whileTap={reduceMotion ? undefined : { scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 420, damping: 24 }}
        className={`brand-logo-badge relative flex shrink-0 items-center justify-center overflow-hidden transition-shadow duration-300 ${badgeClasses}`}
      >
        {/* Subtle ambient navy + orange glow behind the mark */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background:
              'radial-gradient(circle at 25% 25%, rgba(4,43,94,0.12), transparent 55%), radial-gradient(circle at 80% 75%, rgba(240,100,10,0.16), transparent 55%)',
          }}
        />
        <img
          src={logoMark}
          alt="Kolab Engineer logo"
          className="relative z-10 h-full w-full object-contain drop-shadow-[0_1px_1px_rgba(15,23,42,0.08)]"
        />
        {!reduceMotion && <span aria-hidden="true" className="brand-logo-sheen z-20" />}
      </motion.span>

      <span className="min-w-0 leading-none">
        <span
          className={`flex items-baseline gap-1 font-extrabold tracking-tight ${
            isLarge ? 'text-lg sm:text-xl' : 'text-sm sm:text-[17px]'
          }`}
        >
          <span className="text-[#042B5E]">KOLAB</span>
          <span className="bg-gradient-to-r from-[#EA580C] to-[#F97316] bg-clip-text text-transparent">
            ENGINEER
          </span>
        </span>

        {showTagline ? (
          <span className="mt-1 flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.14em] text-slate-500 uppercase">
            <span className="h-1 w-1 rounded-full bg-[#F0640A]" aria-hidden="true" />
            <span className="truncate">Innovation for the nation</span>
          </span>
        ) : (
          <span className="mt-0.5 hidden items-center gap-1.5 text-[9.5px] font-semibold tracking-[0.12em] text-slate-500 uppercase sm:flex">
            <span className="h-1 w-1 rounded-full bg-[#F0640A]" aria-hidden="true" />
            <span className="truncate">Innovation for the nation</span>
          </span>
        )}
      </span>
    </span>
  );
}
