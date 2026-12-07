import React from 'react';
import { BackgroundThemeId } from '../types/game';

interface HeavenlyBackdropProps {
  theme: BackgroundThemeId;
  intense?: boolean;
}

const THEME_OVERLAYS: Record<
  BackgroundThemeId,
  {
    gradient: string;
    imgFilter: string;
    rayColor: string;
    cloudFill: string;
  }
> = {
  'carpathian-twilight': {
    gradient:
      'radial-gradient(circle at 50% 24%, rgba(255,212,59,0.22) 0%, rgba(36,11,82,0.58) 55%, rgba(12,7,32,0.88) 100%)',
    imgFilter: 'saturate(1.12) brightness(0.72)',
    rayColor: 'rgba(255, 220, 90, 0.18)',
    cloudFill: '#ffdc7a',
  },
  'golden-bucegi': {
    gradient:
      'radial-gradient(circle at 50% 18%, rgba(255,230,115,0.34) 0%, rgba(92,38,10,0.45) 55%, rgba(24,8,44,0.85) 100%)',
    imgFilter: 'saturate(1.28) brightness(0.82) sepia(0.18)',
    rayColor: 'rgba(255, 232, 110, 0.26)',
    cloudFill: '#ffe58f',
  },
  'omu-clouds': {
    gradient:
      'radial-gradient(circle at 50% 22%, rgba(52,211,153,0.22) 0%, rgba(15,48,74,0.55) 58%, rgba(11,14,42,0.88) 100%)',
    imgFilter: 'saturate(1.18) brightness(0.76) hue-rotate(-14deg)',
    rayColor: 'rgba(110, 231, 183, 0.22)',
    cloudFill: '#d1fae5',
  },
  'cyan-nebula': {
    gradient:
      'radial-gradient(circle at 50% 22%, rgba(34,229,255,0.28) 0%, rgba(17,24,86,0.58) 58%, rgba(7,10,36,0.9) 100%)',
    imgFilter: 'saturate(1.28) brightness(0.72) hue-rotate(18deg)',
    rayColor: 'rgba(34, 229, 255, 0.24)',
    cloudFill: '#a5f3fc',
  },
  'truth-temple': {
    gradient:
      'radial-gradient(circle at 50% 20%, rgba(232,121,249,0.26) 0%, rgba(59,7,100,0.58) 56%, rgba(18,5,42,0.9) 100%)',
    imgFilter: 'saturate(1.3) brightness(0.74) hue-rotate(-28deg)',
    rayColor: 'rgba(240, 171, 252, 0.22)',
    cloudFill: '#fde68a',
  },
  'carpathian-galaxy': {
    gradient:
      'radial-gradient(circle at 50% 25%, rgba(251,191,36,0.3) 0%, rgba(30,14,82,0.56) 50%, rgba(5,4,26,0.92) 100%)',
    imgFilter: 'saturate(1.35) contrast(1.12) brightness(0.7)',
    rayColor: 'rgba(255, 212, 59, 0.26)',
    cloudFill: '#fed7aa',
  },
  'divine-supernova': {
    gradient:
      'radial-gradient(circle at 50% 24%, rgba(255,248,180,0.42) 0%, rgba(34,229,255,0.22) 38%, rgba(44,10,94,0.68) 74%, rgba(12,4,32,0.9) 100%)',
    imgFilter: 'saturate(1.45) contrast(1.08) brightness(0.86)',
    rayColor: 'rgba(255, 240, 130, 0.34)',
    cloudFill: '#fff3b0',
  },
};

export const HeavenlyBackdrop: React.FC<HeavenlyBackdropProps> = ({ theme, intense = false }) => {
  const cfg = THEME_OVERLAYS[theme] || THEME_OVERLAYS['carpathian-twilight'];

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Illustrated Carpathian TV Game Show Stage */}
      <img
        src="./images/carpathian-heaven-bg.jpg"
        alt=""
        className="h-full w-full object-cover object-center transition-all duration-700 scale-[1.03]"
        style={{ filter: cfg.imgFilter }}
      />

      {/* Dynamic Rank Atmosphere Overlay */}
      <div
        className="absolute inset-0 transition-all duration-700"
        style={{ background: cfg.gradient }}
      />

      {/* Sweeping TV Game-Show Golden Spotlights */}
      <div
        className="animate-spotlight-a absolute -bottom-24 left-[14%] h-[135vh] w-56 origin-bottom blur-xl"
        style={{
          background: `linear-gradient(to top, ${cfg.rayColor}, transparent 78%)`,
          clipPath: 'polygon(42% 100%, 58% 100%, 100% 0%, 0% 0%)',
        }}
      />
      <div
        className="animate-spotlight-b absolute -bottom-24 right-[14%] h-[135vh] w-56 origin-bottom blur-xl"
        style={{
          background: `linear-gradient(to top, ${cfg.rayColor}, transparent 78%)`,
          clipPath: 'polygon(42% 100%, 58% 100%, 100% 0%, 0% 0%)',
        }}
      />

      {/* Central Spinning Conic God-Rays when intense (e.g. Home / Arena / Revelation) */}
      <div
        className={`absolute left-1/2 top-[28%] -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-700 ${
          intense ? 'opacity-55' : 'opacity-28'
        }`}
        style={{ width: '160vmax', height: '160vmax' }}
      >
        <div
          className="animate-spin-slow h-full w-full"
          style={{
            background: `repeating-conic-gradient(from 0deg, ${cfg.rayColor} 0deg 8deg, transparent 8deg 22.5deg)`,
            maskImage: 'radial-gradient(circle, black 0%, transparent 62%)',
            WebkitMaskImage: 'radial-gradient(circle, black 0%, transparent 62%)',
          }}
        />
      </div>

      {/* Floating Twinkling Cartoon Stars */}
      <svg className="absolute inset-0 h-full w-full opacity-65" preserveAspectRatio="none">
        {[
          { x: '8%', y: '14%', s: 6, d: '0s', c: '#fff8c5' },
          { x: '18%', y: '9%', s: 4, d: '1.1s', c: '#22e5ff' },
          { x: '31%', y: '18%', s: 5, d: '2.2s', c: '#ffd43b' },
          { x: '68%', y: '12%', s: 6, d: '0.6s', c: '#ffd43b' },
          { x: '82%', y: '19%', s: 4, d: '1.7s', c: '#22e5ff' },
          { x: '91%', y: '10%', s: 7, d: '0.3s', c: '#fff8c5' },
          { x: '12%', y: '44%', s: 4, d: '2.5s', c: '#ffd43b' },
          { x: '88%', y: '41%', s: 5, d: '1.4s', c: '#fff8c5' },
        ].map((st, idx) => (
          <g
            key={idx}
            style={{
              transformOrigin: `${st.x} ${st.y}`,
              animation: `twinkle ${2.8 + (idx % 3) * 0.8}s ease-in-out ${st.d} infinite`,
            }}
          >
            <circle cx={st.x} cy={st.y} r={st.s * 0.45} fill={st.c} />
          </g>
        ))}
      </svg>

      {/* Bottom Parallax Drifting Golden Clouds */}
      <svg
        viewBox="0 0 1440 220"
        className="animate-cloud-left absolute -bottom-6 -left-16 w-[118%] opacity-35"
        preserveAspectRatio="none"
      >
        <path
          fill={cfg.cloudFill}
          d="M0,190 C90,120 190,125 270,165 C340,95 470,95 550,155 C640,80 790,85 880,155 C970,105 1090,115 1170,160 C1260,95 1370,110 1440,170 L1440,220 L0,220 Z"
        />
      </svg>
      <svg
        viewBox="0 0 1440 180"
        className="animate-cloud-right absolute -bottom-10 -right-12 w-[114%] opacity-25"
        preserveAspectRatio="none"
      >
        <path
          fill="#ffffff"
          d="M0,155 C120,90 250,100 350,145 C460,70 620,80 720,140 C830,85 980,95 1090,145 C1210,85 1340,95 1440,140 L1440,180 L0,180 Z"
        />
      </svg>

      {/* Crisp Dark Vignette for UI Readability */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(13,5,33,0.45) 0%, transparent 22%, transparent 72%, rgba(10,4,28,0.82) 100%)',
        }}
      />
    </div>
  );
};
