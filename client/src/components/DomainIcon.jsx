import { useEffect, useState } from 'react';
import { Cpu, Wifi, Code2, Bot, Sparkles, Box, Layers, TrendingUp } from 'lucide-react';

export function DomainIcon({ domain, className = 'w-5 h-5' }) {
  switch (domain) {
    case 'electronics':
      return <Cpu className={className} />;
    case 'iot':
      return <Wifi className={className} />;
    case 'it':
      return <Code2 className={className} />;
    case 'marketing':
      return <TrendingUp className={className} />;
    case 'robotics':
      return <Bot className={className} />;
    case 'ai':
      return <Sparkles className={className} />;
    case 'cad':
      return <Box className={className} />;
    default:
      return <Layers className={className} />;
  }
}

const BANNER_THEMES = {
  electronics: {
    bg: 'from-emerald-600 via-teal-600 to-emerald-700',
    chip: 'PCB • SCHEMATICS • BOM',
  },
  iot: {
    bg: 'from-sky-600 via-cyan-600 to-blue-700',
    chip: 'MCU • FIRMWARE • CLOUD',
  },
  it: {
    bg: 'from-indigo-600 via-blue-600 to-indigo-700',
    chip: 'FULL-STACK • API • UI',
  },
  marketing: {
    bg: 'from-orange-500 via-rose-500 to-pink-600',
    chip: 'SEO • CAMPAIGNS • ANALYTICS',
  },
  robotics: {
    bg: 'from-amber-500 via-orange-500 to-amber-600',
    chip: 'ROS2 • CONTROL • MECHATRONICS',
  },
  ai: {
    bg: 'from-violet-600 via-purple-600 to-indigo-700',
    chip: 'VISION • MODEL • EDGE AI',
  },
  cad: {
    bg: 'from-rose-500 via-pink-600 to-rose-600',
    chip: 'STEP • STL • ENCLOSURE',
  },
};

export function ProjectVisualBanner({ domain, specs, category, imageUrl = '', title = '' }) {
  const theme = BANNER_THEMES[domain] || BANNER_THEMES.it;
  const isHardware = ['electronics', 'iot', 'robotics', 'cad'].includes(domain);
  const isGrowth = domain === 'marketing';
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);

  const showImage = Boolean(imageUrl && !imgFailed);

  return (
    <div className={`relative h-40 w-full overflow-hidden bg-gradient-to-br ${theme.bg} p-4 text-white`}>
      {showImage ? (
        <>
          <img
            src={imageUrl}
            alt={title || category || 'Project preview'}
            onError={() => setImgFailed(true)}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-slate-950/50" />
        </>
      ) : isHardware ? (
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
          viewBox="0 0 320 160"
          fill="none"
        >
          <path d="M18 36H95L115 56H210" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M40 120H130L155 95H285" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M190 24V56M250 95V138M95 36V12" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="18" cy="36" r="4" fill="white" />
          <circle cx="210" cy="56" r="4" fill="white" />
          <circle cx="40" cy="120" r="4" fill="white" />
          <circle cx="285" cy="95" r="4" fill="white" />
          <rect x="222" y="34" width="44" height="34" rx="6" stroke="white" strokeWidth="1.5" />
          <circle cx="244" cy="51" r="6" stroke="white" strokeWidth="1.5" />
        </svg>
      ) : isGrowth ? (
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
          viewBox="0 0 320 160"
          fill="none"
        >
          <path d="M24 128L88 94L142 108L212 52L292 28" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="88" cy="94" r="4" fill="white" />
          <circle cx="142" cy="108" r="4" fill="white" />
          <circle cx="212" cy="52" r="4" fill="white" />
          <circle cx="292" cy="28" r="5" fill="white" />
          <rect x="34" y="114" width="18" height="24" rx="3" stroke="white" strokeWidth="1.5" />
          <rect x="78" y="98" width="18" height="40" rx="3" stroke="white" strokeWidth="1.5" />
          <rect x="132" y="110" width="18" height="28" rx="3" stroke="white" strokeWidth="1.5" />
          <rect x="202" y="64" width="18" height="74" rx="3" stroke="white" strokeWidth="1.5" />
          <rect x="256" y="44" width="18" height="94" rx="3" stroke="white" strokeWidth="1.5" />
        </svg>
      ) : (
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
          viewBox="0 0 320 160"
          fill="none"
        >
          <rect x="20" y="22" width="128" height="86" rx="10" stroke="white" strokeWidth="1.5" />
          <line x1="34" y1="42" x2="108" y2="42" stroke="white" strokeWidth="2" strokeLinecap="round" />
          <line x1="34" y1="58" x2="128" y2="58" stroke="white" strokeWidth="2" strokeLinecap="round" />
          <line x1="34" y1="74" x2="88" y2="74" stroke="white" strokeWidth="2" strokeLinecap="round" />
          <rect x="172" y="48" width="126" height="86" rx="10" stroke="white" strokeWidth="1.5" />
          <circle cx="204" cy="88" r="16" stroke="white" strokeWidth="1.5" />
          <path d="M232 76H278M232 92H268M232 108H254" stroke="white" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )}

      <div className="relative z-10 flex h-full flex-col justify-between">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold tracking-wide backdrop-blur-sm">
            <DomainIcon domain={domain} className="h-3.5 w-3.5" />
            {category}
          </span>
          <span className="rounded-md bg-black/20 px-2 py-0.5 font-mono text-[10px] tracking-wider text-white/90">
            {isHardware ? 'HARDWARE' : isGrowth ? 'GROWTH' : 'SOFTWARE'}
          </span>
        </div>

        <div className="flex items-end justify-between gap-2">
          <span className="font-mono text-[10px] tracking-wider text-white/85">
            {specs?.mcu ? specs.mcu : theme.chip}
          </span>
          {specs?.pcbLayers && (
            <span className="rounded-md bg-white/15 px-2 py-0.5 font-mono text-[10px] backdrop-blur-sm">
              {specs.pcbLayers}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
