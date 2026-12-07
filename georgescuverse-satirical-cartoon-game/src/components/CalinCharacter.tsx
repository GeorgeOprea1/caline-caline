import React, { useEffect, useState } from 'react';
import { CharacterReaction, CostumeId, ExpressionId } from '../types/game';
import { EXPRESSION_MAP, EXPRESSIONS } from '../data/ranksAndAchievements';

let preloaded = false;
function preloadAllExpressions() {
  if (preloaded || typeof window === 'undefined') return;
  preloaded = true;
  EXPRESSIONS.forEach((exp) => {
    const img = new Image();
    img.src = exp.image;
  });
}

interface CalinCharacterProps {
  expression: ExpressionId;
  reaction?: CharacterReaction;
  costume?: CostumeId;
  rankLevel?: number;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'hero' | 'supreme';
  speech?: string | null;
  speechTitle?: string;
  showExpressionTag?: boolean;
  onClick?: () => void;
  clickHint?: string;
  haloBurst?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<CalinCharacterProps['size']>, string> = {
  xs: 'w-20 h-20',
  sm: 'w-32 h-32 sm:w-36 sm:h-36',
  md: 'w-48 h-48 sm:w-56 sm:h-56',
  lg: 'w-56 h-56 sm:w-64 sm:h-64 md:w-72 md:h-72',
  hero: 'w-64 h-64 sm:w-76 sm:h-76 md:w-88 md:h-88',
  supreme: 'w-72 h-72 sm:w-88 sm:h-88 md:w-96 md:h-96',
};

export const CalinCharacter: React.FC<CalinCharacterProps> = ({
  expression,
  reaction = 'idle',
  costume = 'classic',
  rankLevel = 1,
  size = 'md',
  speech,
  speechTitle,
  showExpressionTag = false,
  onClick,
  clickHint,
  haloBurst = false,
  className = '',
}) => {
  const [blinking, setBlinking] = useState(false);

  useEffect(() => {
    preloadAllExpressions();
  }, []);

  // Gentle natural eyelid blink when on calm front-facing expressions
  useEffect(() => {
    if (expression !== 'serious' && expression !== 'smile') {
      setBlinking(false);
      return;
    }
    let timeoutId: number;
    const schedule = () => {
      const delay = 3100 + Math.random() * 2800;
      timeoutId = window.setTimeout(() => {
        setBlinking(true);
        window.setTimeout(() => {
          setBlinking(false);
          schedule();
        }, 145);
      }, delay);
    };
    schedule();
    return () => window.clearTimeout(timeoutId);
  }, [expression]);

  const meta = EXPRESSION_MAP[expression] || EXPRESSION_MAP.serious;
  const isRevelation = expression === 'revelation' || costume === 'supreme-crown';
  const showWings = costume === 'cloud-wings' || costume === 'supreme-crown';

  const motionClass =
    reaction === 'enter'
      ? 'animate-char-enter'
      : reaction === 'joy'
        ? 'animate-char-joy'
        : reaction === 'shake'
          ? 'animate-char-shake'
          : reaction === 'speaking'
            ? 'animate-char-speak'
            : reaction === 'levitate' || expression === 'revelation'
              ? 'animate-char-levitate'
              : 'animate-char-breathe';

  // Eye blink overlay positioned to match calin-serious.png & calin-smile.png front-facing eyes
  const eyeY = expression === 'serious' ? '31.7%' : '29.2%';
  const leftEyeX = expression === 'serious' ? '43.4%' : '44.5%';
  const rightEyeX = expression === 'serious' ? '55.5%' : '56.1%';

  return (
    <div className={`relative flex flex-col items-center select-none ${className}`}>
      {/* Optional Comic Speech Bubble */}
      {speech && (
        <div className="animate-pop-in speech-bubble relative z-30 mb-3 max-w-xs px-4 py-2.5 text-center sm:max-w-sm">
          {speechTitle && (
            <div className="mb-0.5 text-[10px] font-black uppercase tracking-wider text-purple-800">
              {speechTitle}
            </div>
          )}
          <p className="text-xs font-extrabold leading-snug text-[#1f0a3d] sm:text-sm">
            „{speech}”
          </p>
          {/* Cartoon bubble pointer */}
          <div
            className="absolute -bottom-2.5 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 border-b-[3px] border-r-[3px] border-[#140529] bg-[#fef3c7]"
            aria-hidden="true"
          />
        </div>
      )}

      {/* Main Character Stage Container */}
      <div
        role={onClick ? 'button' : undefined}
        tabIndex={onClick ? 0 : undefined}
        onClick={onClick}
        onKeyDown={
          onClick
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onClick();
                }
              }
            : undefined
        }
        title={onClick ? clickHint || 'Apasă pe Călin pentru o nouă expresie!' : undefined}
        className={`relative flex items-center justify-center ${SIZE_CLASSES[size]} ${
          onClick ? 'cursor-pointer group' : ''
        }`}
      >
        {/* BACK LAYER 1: Divine Radiant Glow */}
        <div
          className={`pointer-events-none absolute left-1/2 top-[34%] -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-500 ${
            haloBurst
              ? 'h-[155%] w-[155%] opacity-100 scale-110'
              : isRevelation
                ? 'h-[138%] w-[138%] opacity-95'
                : 'h-[115%] w-[115%] opacity-75'
          }`}
          style={{
            background: isRevelation
              ? 'radial-gradient(circle, rgba(255,250,180,0.9) 0%, rgba(255,204,0,0.55) 36%, rgba(34,229,255,0.32) 62%, transparent 74%)'
              : haloBurst
                ? 'radial-gradient(circle, rgba(255,250,175,0.98) 0%, rgba(255,195,0,0.68) 42%, transparent 74%)'
                : 'radial-gradient(circle, rgba(255,218,75,0.68) 0%, rgba(255,175,0,0.24) 48%, transparent 72%)',
          }}
        />

        {/* BACK LAYER 2: Spinning SVG Golden God-Rays */}
        <svg
          viewBox="0 0 300 300"
          className={`pointer-events-none absolute left-1/2 top-[33%] h-[142%] w-[142%] -translate-x-1/2 -translate-y-1/2 transition-transform duration-500 ${
            haloBurst || isRevelation ? 'animate-spin-fast-rays opacity-95' : 'animate-spin-slow opacity-70'
          }`}
          aria-hidden="true"
        >
          {Array.from({ length: 16 }).map((_, i) => (
            <polygon
              key={i}
              points="150,150 142,8 158,8"
              fill={
                isRevelation && i % 2 === 1
                  ? 'rgba(34, 229, 255, 0.55)'
                  : i % 2 === 0
                    ? 'rgba(255, 224, 102, 0.65)'
                    : 'rgba(255, 250, 200, 0.35)'
              }
              transform={`rotate(${i * 22.5} 150 150)`}
            />
          ))}
        </svg>

        {/* BACK LAYER 3: Extra Orbiting Halo Rings for higher ranks / revelation / speaking */}
        {(rankLevel >= 3 || isRevelation || haloBurst || reaction === 'speaking') && (
          <div
            className={`pointer-events-none absolute left-1/2 top-[31%] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed ${
              isRevelation
                ? 'h-[108%] w-[108%] border-cyan-300/90 animate-spin-reverse-slow'
                : 'h-[98%] w-[98%] border-amber-300/75 animate-spin-reverse-slow'
            }`}
          />
        )}
        {(rankLevel >= 6 || isRevelation || haloBurst) && (
          <div
            className="animate-halo-pulse pointer-events-none absolute left-1/2 top-[31%] h-[118%] w-[118%] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-amber-300/80 shadow-[0_0_28px_rgba(255,212,59,0.9)]"
          />
        )}

        {/* Speaking Sonic Gold Rings */}
        {reaction === 'speaking' && (
          <div className="pointer-events-none absolute left-1/2 top-[35%] h-[108%] w-[108%] -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full border-2 border-amber-200/50" />
        )}

        {/* COSTUME BACK OVERLAY: Heavenly Cloud Wings (Rank 6 & 7) */}
        {showWings && (
          <svg
            viewBox="0 0 400 220"
            className="animate-char-breathe pointer-events-none absolute left-1/2 top-[56%] w-[148%] -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_4px_14px_rgba(255,212,59,0.65)]"
            aria-hidden="true"
          >
            {/* Left wing */}
            <path
              d="M170,125 C120,65 55,25 14,42 C32,68 48,80 72,88 C36,84 18,98 12,118 C44,126 70,124 94,120 C56,132 38,148 36,168 C78,170 124,158 170,145 Z"
              fill="#fffdf5"
              stroke="#ffd43b"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            {/* Right wing */}
            <path
              d="M230,125 C280,65 345,25 386,42 C368,68 352,80 328,88 C364,84 382,98 388,118 C356,126 330,124 306,120 C344,132 362,148 364,168 C322,170 276,158 230,145 Z"
              fill="#fffdf5"
              stroke="#ffd43b"
              strokeWidth="5"
              strokeLinejoin="round"
            />
          </svg>
        )}

        {/* MAIN ANIMATED CHARACTER SPRITE */}
        <div
          className={`relative z-10 h-full w-full ${motionClass} ${
            onClick ? 'transition-transform duration-150 group-hover:scale-[1.04]' : ''
          }`}
        >
          <img
            src={meta.image}
            alt={`Caricatură satirică Călin Georgescu — ${meta.label}`}
            draggable={false}
            className="char-bust-mask h-full w-full object-contain drop-shadow-[0_10px_22px_rgba(10,2,28,0.65)]"
          />

          {/* Subtle Eyelid Blink micro-animation for calm front-facing poses */}
          {blinking && (expression === 'serious' || expression === 'smile') && (
            <>
              <div
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#d89c78] border-b-2 border-[#2a150c]"
                style={{ left: leftEyeX, top: eyeY, width: '7.5%', height: '3.2%' }}
              />
              <div
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#d89c78] border-b-2 border-[#2a150c]"
                style={{ left: rightEyeX, top: eyeY, width: '7.5%', height: '3.2%' }}
              />
            </>
          )}

          {/* COSTUME OVERLAYS (scaled inside sprite box so they move with breathing!) */}
          {costume === 'spring-medal' && (
            <svg
              viewBox="0 0 80 80"
              className="pointer-events-none absolute bottom-[14%] left-1/2 h-[22%] w-[22%] -translate-x-1/2 drop-shadow-[0_3px_8px_rgba(0,0,0,0.6)]"
            >
              <circle cx="40" cy="40" r="28" fill="#ffd43b" stroke="#140529" strokeWidth="4" />
              <circle cx="40" cy="40" r="21" fill="#06b6d4" stroke="#fffdf5" strokeWidth="2.5" />
              <path
                d="M40 22 C40 22 52 37 52 45 C52 51.6 46.6 57 40 57 C33.4 57 28 51.6 28 45 C28 37 40 22 40 22 Z"
                fill="#fffdf5"
              />
            </svg>
          )}

          {costume === 'carpathian-wreath' && (
            <svg
              viewBox="0 0 220 90"
              className="pointer-events-none absolute -top-[4%] left-1/2 w-[56%] -translate-x-1/2 drop-shadow-[0_3px_6px_rgba(0,0,0,0.65)]"
            >
              <path
                d="M25,68 Q110,8 195,68"
                fill="none"
                stroke="#059669"
                strokeWidth="12"
                strokeLinecap="round"
              />
              {[42, 68, 95, 125, 152, 178].map((x, idx) => (
                <g key={x} transform={`translate(${x}, ${idx === 2 || idx === 3 ? 28 : idx === 1 || idx === 4 ? 38 : 53})`}>
                  <ellipse rx="10" ry="6" fill="#34d399" stroke="#064e3b" strokeWidth="2" transform={`rotate(${(idx - 2.5) * 20})`} />
                </g>
              ))}
              <polygon
                points="110,6 116,20 131,20 119,29 123,43 110,34 97,43 101,29 89,20 104,20"
                fill="#ffd43b"
                stroke="#140529"
                strokeWidth="2.5"
              />
            </svg>
          )}

          {costume === 'cosmic-shades' && (
            <svg
              viewBox="0 0 180 60"
              className="pointer-events-none absolute left-1/2 top-[27%] w-[34%] -translate-x-1/2 drop-shadow-[0_4px_10px_rgba(34,229,255,0.75)]"
            >
              <rect x="8" y="10" width="70" height="36" rx="11" fill="#061430" stroke="#ffd43b" strokeWidth="5" />
              <rect x="102" y="10" width="70" height="36" rx="11" fill="#061430" stroke="#ffd43b" strokeWidth="5" />
              <path d="M78,24 Q90,16 102,24" stroke="#ffd43b" strokeWidth="5" fill="none" />
              <path d="M18,38 L42,16 L54,16 L30,38 Z" fill="#22e5ff" opacity="0.7" />
              <path d="M112,38 L136,16 L148,16 L124,38 Z" fill="#22e5ff" opacity="0.7" />
            </svg>
          )}

          {costume === 'truth-scepter' && (
            <svg
              viewBox="0 0 80 180"
              className="pointer-events-none absolute -right-[8%] bottom-[12%] h-[68%] drop-shadow-[0_4px_14px_rgba(255,212,59,0.8)]"
            >
              <rect x="35" y="56" width="10" height="118" rx="5" fill="#ffd43b" stroke="#140529" strokeWidth="3.5" />
              <circle cx="40" cy="40" r="24" fill="#22e5ff" stroke="#ffd43b" strokeWidth="5" />
              <polygon points="40,21 54,48 26,48" fill="#fffdf5" stroke="#140529" strokeWidth="2" />
              <circle cx="40" cy="14" r="5" fill="#ffd43b" />
            </svg>
          )}

          {costume === 'supreme-crown' && (
            <svg
              viewBox="0 0 180 105"
              className="animate-halo-pulse pointer-events-none absolute -top-[14%] left-1/2 w-[48%] -translate-x-1/2 drop-shadow-[0_6px_18px_rgba(255,212,59,0.95)]"
            >
              <path
                d="M18,86 L10,32 L54,56 L90,12 L126,56 L170,32 L162,86 Z"
                fill="url(#crownGrad)"
                stroke="#140529"
                strokeWidth="5"
                strokeLinejoin="round"
              />
              <rect x="18" y="80" width="144" height="16" rx="6" fill="#f59e0b" stroke="#140529" strokeWidth="4" />
              <circle cx="90" cy="60" r="10" fill="#22e5ff" stroke="#140529" strokeWidth="2.5" />
              <circle cx="48" cy="68" r="6" fill="#fb7185" stroke="#140529" strokeWidth="2" />
              <circle cx="132" cy="68" r="6" fill="#fb7185" stroke="#140529" strokeWidth="2" />
              <circle cx="90" cy="12" r="7" fill="#fffdf5" stroke="#140529" strokeWidth="2" />
              <defs>
                <linearGradient id="crownGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fff9c4" />
                  <stop offset="50%" stopColor="#ffd43b" />
                  <stop offset="100%" stopColor="#d97706" />
                </linearGradient>
              </defs>
            </svg>
          )}

          {/* Extra Sparkles in Revelation / Joy mode */}
          {(isRevelation || haloBurst || reaction === 'joy') && (
            <>
              <span className="pointer-events-none absolute -left-2 top-[16%] animate-bounce text-xl sm:text-2xl">
                ✨
              </span>
              <span className="pointer-events-none absolute -right-2 top-[12%] animate-pulse text-xl sm:text-2xl">
                ⭐
              </span>
              <span className="pointer-events-none absolute right-[8%] top-[46%] animate-ping text-sm text-cyan-300">
                ✦
              </span>
            </>
          )}
        </div>

        {/* FRONT BASE LAYER: Fluffy Cartoon Golden Clouds framing bottom bust edge */}
        {size !== 'xs' && (
          <svg
            viewBox="0 0 360 80"
            className="pointer-events-none absolute -bottom-3 left-1/2 z-20 w-[116%] -translate-x-1/2 drop-shadow-[0_-4px_12px_rgba(255,212,59,0.42)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="baseCloudGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fffef5" />
                <stop offset="55%" stopColor="#ffe58f" />
                <stop offset="100%" stopColor="#f59e0b" />
              </linearGradient>
            </defs>
            <path
              fill="url(#baseCloudGrad)"
              stroke="#140529"
              strokeWidth="4"
              strokeLinejoin="round"
              d="M22,68 C10,68 4,56 12,45 C19,35 36,34 48,42 C58,24 85,22 103,36 C118,18 152,18 168,36 C182,14 218,14 234,35 C252,20 284,22 296,40 C312,32 336,34 345,46 C354,58 346,68 334,68 Z"
            />
          </svg>
        )}
      </div>

      {/* Optional Expression Label Pill */}
      {showExpressionTag && (
        <div className="relative z-20 mt-2 inline-flex items-center gap-1.5 rounded-full border-2 border-[#140529] bg-[#1e0b42]/95 px-3 py-0.5 text-[11px] font-black uppercase tracking-wide text-amber-300 shadow-md">
          <span className="h-2 w-2 rounded-full bg-cyan-300 animate-pulse" />
          {meta.label}
        </div>
      )}

      {clickHint && onClick && (
        <div className="relative z-20 mt-1.5 text-[11px] font-bold text-amber-200/85">
          {clickHint}
        </div>
      )}
    </div>
  );
};
