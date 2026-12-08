import React, { useState, useRef, useEffect } from 'react';
import { ShellTheme } from '../types/proteus';
import { Palette, Check } from 'lucide-react';
import { getThemeConfig } from '../utils/themeHelper';

interface LuminaLogoProps {
  className?: string;
  variant?: ShellTheme;
  onSelectTheme?: (theme: ShellTheme) => void;
}

const LEFT_BARS = [
  { h: 16, color: '#EF4444' },
  { h: 28, color: '#F97316' },
  { h: 42, color: '#F59E0B' },
  { h: 31, color: '#FACC15' },
  { h: 50, color: '#22C55E' },
  { h: 36, color: '#2DD4BF' },
  { h: 22, color: '#38BDF8' },
  { h: 34, color: '#6366F1' },
  { h: 19, color: '#A855F7' },
];

const THEME_OPTIONS: Array<{ id: ShellTheme; label: string; tag: string; swatchGradient: string }> = [
  { id: 'proteus-yellow', label: 'Proteus Yellow', tag: 'Yellow + Mint Aqua', swatchGradient: 'linear-gradient(135deg, #FBE240, #12F55D, #0FFCEF)' },
  { id: 'mpc-red', label: 'Fiery MPC Red', tag: 'Crimson + Amber', swatchGradient: 'linear-gradient(135deg, #FFE33F, #F22920, #EC0958)' },
  { id: 'obsidian-amber', label: 'Obsidian Amber', tag: 'Goldenrod + Rose', swatchGradient: 'linear-gradient(135deg, #FFE33F, #ECB315, #DC3B6F)' },
  { id: 'cyan-laser', label: 'Cyan Laser', tag: 'Cyan + Goldenrod', swatchGradient: 'linear-gradient(135deg, #0DE7FA, #079BA5, #ECB315)' },
  { id: 'emerald-phosphor', label: 'Emerald Phosphor', tag: 'Emerald + Aqua', swatchGradient: 'linear-gradient(135deg, #AFE35B, #12F55D, #0DE7FA)' },
  { id: 'violet-quantum', label: 'Quantum Violet', tag: 'Violet + Magenta', swatchGradient: 'linear-gradient(135deg, #FF026A, #F92EDC, #811FEE)' },
];

export const LuminaLogo: React.FC<LuminaLogoProps> = ({
  className = 'h-9 w-auto',
  variant = 'proteus-yellow',
  onSelectTheme,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const theme = getThemeConfig(variant);

  const isYellow = variant === 'proteus-yellow';
  const isRed = variant === 'mpc-red';
  const isAmber = variant === 'obsidian-amber';
  const isCyan = variant === 'cyan-laser';
  const isEmerald = variant === 'emerald-phosphor';
  const isViolet = variant === 'violet-quantum';

  const uid = isYellow
    ? 'yl'
    : isRed
    ? 'rd'
    : isAmber
    ? 'am'
    : isCyan
    ? 'cn'
    : isEmerald
    ? 'em'
    : 'vt';

  useEffect(() => {
    if (!isOpen) return;
    const onClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    window.addEventListener('mousedown', onClickOutside);
    return () => window.removeEventListener('mousedown', onClickOutside);
  }, [isOpen]);

  return (
    <div className="relative inline-block" ref={menuRef}>
      <button
        type="button"
        onClick={() => onSelectTheme && setIsOpen((o) => !o)}
        className="group relative focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded-lg transition-transform hover:scale-[1.01]"
        title="Click to open Lumina Spectrum Faceplate Skin Selector"
      >
        <svg
          viewBox="0 0 360 96"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          role="img"
          aria-label="Lumina Aerospace"
        >
          <defs>
            <linearGradient
              id={`luminaTrim-${uid}`}
              x1="0"
              y1="0"
              x2="0"
              y2="96"
              gradientUnits="userSpaceOnUse"
            >
              {isYellow ? (
                <>
                  <stop offset="0%" stopColor="#FBE240" />
                  <stop offset="50%" stopColor="#12F55D" />
                  <stop offset="100%" stopColor="#0FFCEF" />
                </>
              ) : isRed ? (
                <>
                  <stop offset="0%" stopColor="#FFE33F" />
                  <stop offset="50%" stopColor="#FF9933" />
                  <stop offset="100%" stopColor="#EC0958" />
                </>
              ) : isAmber ? (
                <>
                  <stop offset="0%" stopColor="#FFE33F" />
                  <stop offset="50%" stopColor="#ECB315" />
                  <stop offset="100%" stopColor="#DC3B6F" />
                </>
              ) : isCyan ? (
                <>
                  <stop offset="0%" stopColor="#0DE7FA" />
                  <stop offset="50%" stopColor="#0AD3FA" />
                  <stop offset="100%" stopColor="#ECB315" />
                </>
              ) : isEmerald ? (
                <>
                  <stop offset="0%" stopColor="#AFE35B" />
                  <stop offset="50%" stopColor="#12F55D" />
                  <stop offset="100%" stopColor="#079BA5" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="#FF026A" />
                  <stop offset="50%" stopColor="#F92EDC" />
                  <stop offset="100%" stopColor="#811FEE" />
                </>
              )}
            </linearGradient>

            <linearGradient
              id={`luminaWord-${uid}`}
              x1="72"
              y1="20"
              x2="288"
              y2="55"
              gradientUnits="userSpaceOnUse"
            >
              {isYellow ? (
                <>
                  <stop offset="0%" stopColor="#8FF090" />
                  <stop offset="50%" stopColor="#12F55D" />
                  <stop offset="100%" stopColor="#0FFCEF" />
                </>
              ) : isRed ? (
                <>
                  <stop offset="0%" stopColor="#FFE33F" />
                  <stop offset="50%" stopColor="#FF9933" />
                  <stop offset="100%" stopColor="#F22920" />
                </>
              ) : isAmber ? (
                <>
                  <stop offset="0%" stopColor="#FFFBC8" />
                  <stop offset="50%" stopColor="#ECB315" />
                  <stop offset="100%" stopColor="#FAA62F" />
                </>
              ) : isCyan ? (
                <>
                  <stop offset="0%" stopColor="#0DE7FA" />
                  <stop offset="55%" stopColor="#0AD3FA" />
                  <stop offset="100%" stopColor="#ECB315" />
                </>
              ) : isEmerald ? (
                <>
                  <stop offset="0%" stopColor="#AFE35B" />
                  <stop offset="50%" stopColor="#12F55D" />
                  <stop offset="100%" stopColor="#1BA797" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="#F92EDC" />
                  <stop offset="50%" stopColor="#811FEE" />
                  <stop offset="100%" stopColor="#001AF5" />
                </>
              )}
            </linearGradient>

            <linearGradient
              id={`luminaSub-${uid}`}
              x1="72"
              y1="60"
              x2="288"
              y2="78"
              gradientUnits="userSpaceOnUse"
            >
              {isYellow ? (
                <>
                  <stop offset="0%" stopColor="#FBE240" />
                  <stop offset="50%" stopColor="#8FF090" />
                  <stop offset="100%" stopColor="#0FFCEF" />
                </>
              ) : isRed ? (
                <>
                  <stop offset="0%" stopColor="#FFE33F" />
                  <stop offset="50%" stopColor="#FF9933" />
                  <stop offset="100%" stopColor="#EC0958" />
                </>
              ) : isAmber ? (
                <>
                  <stop offset="0%" stopColor="#FFE33F" />
                  <stop offset="50%" stopColor="#FAA62F" />
                  <stop offset="100%" stopColor="#DC3B6F" />
                </>
              ) : isCyan ? (
                <>
                  <stop offset="0%" stopColor="#ECB315" />
                  <stop offset="50%" stopColor="#0DE7FA" />
                  <stop offset="100%" stopColor="#079BA5" />
                </>
              ) : isEmerald ? (
                <>
                  <stop offset="0%" stopColor="#AFE35B" />
                  <stop offset="50%" stopColor="#31B68B" />
                  <stop offset="100%" stopColor="#0DE7FA" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor="#FF026A" />
                  <stop offset="50%" stopColor="#F92EDC" />
                  <stop offset="100%" stopColor="#AB18A2" />
                </>
              )}
            </linearGradient>
          </defs>

          {/* Dark Chassis Plate */}
          <rect
            x="0"
            y="0"
            width="360"
            height="96"
            rx="8"
            fill={isRed ? '#120608' : isAmber ? '#0e0b07' : isCyan ? '#041014' : isEmerald ? '#031208' : isViolet ? '#100416' : '#06080B'}
          />

          {/* Color-Matched Corner Brackets & Horizontal Rules */}
          <path d="M8 32 V8 H38" stroke={`url(#luminaTrim-${uid})`} strokeWidth="4.5" strokeLinecap="square" />
          <path d="M8 64 V88 H38" stroke={`url(#luminaTrim-${uid})`} strokeWidth="4.5" strokeLinecap="square" />
          <path d="M352 32 V8 H322" stroke={`url(#luminaTrim-${uid})`} strokeWidth="4.5" strokeLinecap="square" />
          <path d="M352 64 V88 H322" stroke={`url(#luminaTrim-${uid})`} strokeWidth="4.5" strokeLinecap="square" />
          <line x1="50" y1="8" x2="310" y2="8" stroke={`url(#luminaTrim-${uid})`} strokeWidth="2.5" />
          <line x1="50" y1="88" x2="310" y2="88" stroke={`url(#luminaTrim-${uid})`} strokeWidth="2.5" />

          {/* Left Spectrum Equalizer */}
          {LEFT_BARS.map((bar, idx) => (
            <rect
              key={`l-${idx}`}
              x={28 + idx * 4.1}
              y={76 - bar.h}
              width="2.6"
              height={bar.h}
              rx="0.6"
              fill={bar.color}
            />
          ))}

          {/* Right Mirrored Spectrum Equalizer */}
          {[...LEFT_BARS].reverse().map((bar, idx) => (
            <rect
              key={`r-${idx}`}
              x={296 + idx * 4.1}
              y={76 - bar.h}
              width="2.6"
              height={bar.h}
              rx="0.6"
              fill={bar.color}
            />
          ))}

          {/* LUMINA Display Title */}
          <text
            x="180"
            y="49"
            textAnchor="middle"
            fill={`url(#luminaWord-${uid})`}
            fontFamily="Outfit, sans-serif"
            fontWeight="800"
            fontSize="36"
            letterSpacing="6"
          >
            LUMINA
          </text>

          {/* AEROSPACE Subtitle */}
          <text
            x="180"
            y="73"
            textAnchor="middle"
            fill={`url(#luminaSub-${uid})`}
            fontFamily="Outfit, sans-serif"
            fontWeight="700"
            fontSize="13.5"
            letterSpacing="7"
          >
            AEROSPACE
          </text>
        </svg>

        {onSelectTheme && (
          <span className="absolute -bottom-1 -right-1 bg-black/80 text-white rounded-full p-1 shadow border border-white/20 flex items-center justify-center">
            <Palette className="w-3 h-3" style={{ color: theme.primary }} />
          </span>
        )}
      </button>

      {/* Skin Selector Dropdown Menu */}
      {isOpen && onSelectTheme && (
        <div className="absolute left-0 top-full mt-2 z-50 w-64 rounded-xl bg-[#0D1017] border border-white/25 shadow-2xl p-2 space-y-1">
          <div className="px-2 py-1.5 text-[10px] font-mono font-bold text-slate-400 border-b border-white/10 flex items-center justify-between">
            <span>LUMINA SPECTRUM SKINS</span>
            <Palette className="w-3 h-3" style={{ color: theme.primary }} />
          </div>
          <div className="space-y-0.5 pt-1">
            {THEME_OPTIONS.map((opt) => {
              const active = variant === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    onSelectTheme(opt.id);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center justify-between gap-2 ${
                    active
                      ? 'bg-white/15 text-white border border-white/20'
                      : 'hover:bg-white/5 text-slate-300 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-4 h-4 rounded-full shrink-0 border border-white/20 shadow-inner"
                      style={{ background: opt.swatchGradient }}
                    />
                    <div className="truncate">
                      <div className="truncate">{opt.label}</div>
                      <div className="font-mono text-[9px] text-slate-400">{opt.tag}</div>
                    </div>
                  </div>
                  {active && <Check className="w-3.5 h-3.5 shrink-0" style={{ color: theme.secondary }} />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
