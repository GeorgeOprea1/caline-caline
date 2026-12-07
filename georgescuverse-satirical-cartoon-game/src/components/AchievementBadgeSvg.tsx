import React from 'react';
import { AchievementDef } from '../types/game';

interface AchievementBadgeSvgProps {
  type: AchievementDef['badgeType'];
  unlocked: boolean;
  size?: number;
}

const BADGE_PALETTES: Record<AchievementDef['badgeType'], { bg1: string; bg2: string; rim: string }> = {
  revelation: { bg1: '#fbbf24', bg2: '#b45309', rim: '#fff3b0' },
  universe: { bg1: '#22d3ee', bg2: '#312e81', rim: '#a5f3fc' },
  energy: { bg1: '#a855f7', bg2: '#0e7490', rim: '#f0abfc' },
  router: { bg1: '#38bdf8', bg2: '#1d4ed8', rim: '#ffd43b' },
  carpathians: { bg1: '#34d399', bg2: '#065f46', rim: '#fde68a' },
  accidental: { bg1: '#f472b6', bg2: '#6b21a8', rim: '#fef08a' },
  halo: { bg1: '#fde047', bg2: '#ca8a04', rim: '#ffffff' },
  architect: { bg1: '#c084fc', bg2: '#4c1d95', rim: '#ffd43b' },
  facts: { bg1: '#60a5fa', bg2: '#1e3a8a', rim: '#fde68a' },
  orator: { bg1: '#fb923c', bg2: '#9a3412', rim: '#fef08a' },
  arena: { bg1: '#fb7185', bg2: '#881337', rim: '#ffd43b' },
  expressions: { bg1: '#2dd4bf', bg2: '#5b21b6', rim: '#fef08a' },
};

export const AchievementBadgeSvg: React.FC<AchievementBadgeSvgProps> = ({
  type,
  unlocked,
  size = 64,
}) => {
  const pal = BADGE_PALETTES[type] || BADGE_PALETTES.revelation;
  const gradId = `badge-grad-${type}-${unlocked ? 'on' : 'off'}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      className={`shrink-0 transition-transform duration-300 ${
        unlocked
          ? 'drop-shadow-[0_4px_10px_rgba(255,212,59,0.55)]'
          : 'grayscale opacity-45'
      }`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={unlocked ? pal.bg1 : '#64748b'} />
          <stop offset="100%" stopColor={unlocked ? pal.bg2 : '#1e293b'} />
        </linearGradient>
      </defs>

      {/* Cartoon Hex/Shield Medallion */}
      <polygon
        points="40,4 70,18 74,46 56,72 24,72 6,46 10,18"
        fill={`url(#${gradId})`}
        stroke="#140529"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
      <polygon
        points="40,10 64,22 68,44 53,66 27,66 12,44 16,22"
        fill="none"
        stroke={unlocked ? pal.rim : '#94a3b8'}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Custom Icon per Achievement */}
      {type === 'revelation' && (
        <g>
          <circle cx="40" cy="40" r="14" fill="#fffdf5" stroke="#140529" strokeWidth="2.5" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <line
              key={a}
              x1="40"
              y1="16"
              x2="40"
              y2="22"
              stroke="#fffdf5"
              strokeWidth="3.2"
              strokeLinecap="round"
              transform={`rotate(${a} 40 40)`}
            />
          ))}
        </g>
      )}

      {type === 'universe' && (
        <g>
          <circle cx="40" cy="40" r="11" fill="#ffd43b" stroke="#140529" strokeWidth="2.5" />
          <ellipse
            cx="40"
            cy="40"
            rx="24"
            ry="9"
            fill="none"
            stroke="#fffdf5"
            strokeWidth="3"
            transform="rotate(-22 40 40)"
          />
          <circle cx="58" cy="31" r="3.5" fill="#22e5ff" />
        </g>
      )}

      {type === 'energy' && (
        <polygon
          points="44,16 24,44 38,44 34,64 56,34 42,34"
          fill="#ffd43b"
          stroke="#140529"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      )}

      {type === 'router' && (
        <g>
          <ellipse cx="40" cy="23" rx="14" ry="4.5" fill="none" stroke="#ffd43b" strokeWidth="3.2" />
          <rect x="21" y="42" width="38" height="14" rx="4" fill="#fffdf5" stroke="#140529" strokeWidth="2.8" />
          <line x1="28" y1="42" x2="25" y2="29" stroke="#140529" strokeWidth="3" strokeLinecap="round" />
          <line x1="52" y1="42" x2="55" y2="29" stroke="#140529" strokeWidth="3" strokeLinecap="round" />
          <circle cx="30" cy="49" r="2.5" fill="#10b981" />
          <circle cx="38" cy="49" r="2.5" fill="#22e5ff" />
          <circle cx="46" cy="49" r="2.5" fill="#f59e0b" />
        </g>
      )}

      {type === 'carpathians' && (
        <g>
          <polygon points="16,56 35,24 52,56" fill="#d1fae5" stroke="#140529" strokeWidth="2.6" strokeLinejoin="round" />
          <polygon points="36,56 50,32 64,56" fill="#fffdf5" stroke="#140529" strokeWidth="2.6" strokeLinejoin="round" />
          <polygon points="35,24 29,35 35,33 40,36" fill="#ffffff" />
          <circle cx="54" cy="22" r="5" fill="#ffd43b" />
        </g>
      )}

      {type === 'accidental' && (
        <g>
          <path d="M40,18 C30,18 24,26 24,35 C24,42 29,46 32,50 L48,50 C51,46 56,42 56,35 C56,26 50,18 40,18 Z" fill="#fef08a" stroke="#140529" strokeWidth="2.8" />
          <rect x="33" y="51" width="14" height="7" rx="2" fill="#e2e8f0" stroke="#140529" strokeWidth="2.5" />
          <text x="40" y="39" textAnchor="middle" fontSize="16" fontWeight="900" fill="#140529">!</text>
        </g>
      )}

      {type === 'halo' && (
        <g>
          <ellipse cx="40" cy="36" rx="21" ry="9" fill="none" stroke="#fffdf5" strokeWidth="7" />
          <ellipse cx="40" cy="36" rx="21" ry="9" fill="none" stroke="#140529" strokeWidth="2.2" />
          <text x="40" y="57" textAnchor="middle" fontSize="11" fontWeight="900" fill="#140529">100%</text>
        </g>
      )}

      {type === 'architect' && (
        <g>
          <polygon points="40,17 61,55 19,55" fill="#ffd43b" stroke="#140529" strokeWidth="3" strokeLinejoin="round" />
          <ellipse cx="40" cy="43" rx="10" ry="6" fill="#fffdf5" stroke="#140529" strokeWidth="2" />
          <circle cx="40" cy="43" r="3" fill="#312e81" />
        </g>
      )}

      {type === 'facts' && (
        <g>
          <rect x="23" y="20" width="34" height="40" rx="5" fill="#fffdf5" stroke="#140529" strokeWidth="2.8" />
          <path d="M31,39 L37,45 L50,31" fill="none" stroke="#10b981" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {type === 'orator' && (
        <g>
          <rect x="33" y="19" width="14" height="24" rx="7" fill="#fffdf5" stroke="#140529" strokeWidth="2.8" />
          <path d="M26,35 C26,45 32,50 40,50 C48,50 54,45 54,35" fill="none" stroke="#ffd43b" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="40" y1="50" x2="40" y2="59" stroke="#140529" strokeWidth="3.5" />
          <line x1="30" y1="59" x2="50" y2="59" stroke="#140529" strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}

      {type === 'arena' && (
        <g>
          <path d="M25,21 L55,21 L52,38 C50,45 45,48 40,48 C35,48 30,45 28,38 Z" fill="#ffd43b" stroke="#140529" strokeWidth="2.8" />
          <rect x="36" y="48" width="8" height="8" fill="#ffd43b" stroke="#140529" strokeWidth="2.2" />
          <rect x="28" y="55" width="24" height="6" rx="2" fill="#fffdf5" stroke="#140529" strokeWidth="2.4" />
        </g>
      )}

      {type === 'expressions' && (
        <g>
          <circle cx="40" cy="40" r="18" fill="#fef08a" stroke="#140529" strokeWidth="2.8" />
          <circle cx="33" cy="36" r="2.8" fill="#140529" />
          <circle cx="47" cy="36" r="2.8" fill="#140529" />
          <path d="M29,29 Q33,24 38,29" fill="none" stroke="#140529" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M43,31 L52,30" fill="none" stroke="#140529" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M32,46 Q40,53 48,46" fill="none" stroke="#140529" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
};
