import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FaceplateTheme } from '../types/synth';
import { audioEngine } from '../audio/AudioEngine';

interface TactileKnobProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  defaultValue?: number;
  unit?: string;
  decimals?: number;
  bipolar?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  knobAccent?: 'default' | 'teal' | 'crimson' | 'amber';
  ccTag?: string;
  modOffset?: number; // -1..1 live automation modulation delta
  theme: FaceplateTheme;
  hapticEnabled?: boolean;
  hideLabel?: boolean;
  hideValue?: boolean;
  onChange: (val: number) => void;
  formatValue?: (val: number) => string;
}

export const TactileKnob: React.FC<TactileKnobProps> = ({
  label,
  value,
  min,
  max,
  step = 0.01,
  defaultValue,
  unit = '',
  decimals = 2,
  bipolar = false,
  size = 'md',
  knobAccent = 'default',
  ccTag,
  modOffset = 0,
  theme,
  hapticEnabled = true,
  hideLabel = false,
  hideValue = false,
  onChange,
  formatValue,
}) => {
  const [dragging, setDragging] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState('');
  const dragStartY = useRef(0);
  const dragStartX = useRef(0);
  const dragStartVal = useRef(value);
  const lastDetent = useRef(Math.round(((value - min) / Math.max(0.0001, max - min)) * 24));

  const norm = Math.max(0, Math.min(1, (value - min) / Math.max(0.0001, max - min)));
  const modNorm = Math.max(0, Math.min(1, norm + modOffset));
  const startAngle = -135;
  const endAngle = 135;
  const currentAngle = startAngle + norm * (endAngle - startAngle);
  const modAngle = startAngle + modNorm * (endAngle - startAngle);

  const dim = size === 'lg' ? 76 : size === 'md' ? 62 : size === 'sm' ? 52 : 42;
  const cx = dim / 2;
  const cy = dim / 2;
  const tickOuter = dim / 2 - 2;
  const tickInner = dim / 2 - (size === 'xs' ? 4.5 : 6);
  const arcR = dim / 2 - (size === 'xs' ? 6.5 : 8);
  const capR = dim / 2 - (size === 'xs' ? 9.5 : 12);

  const polarToCartesian = (r: number, angleDeg: number) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  const describeArc = (r: number, a1: number, a2: number) => {
    if (Math.abs(a2 - a1) < 0.5) return '';
    const p1 = polarToCartesian(r, Math.min(a1, a2));
    const p2 = polarToCartesian(r, Math.max(a1, a2));
    const largeArc = Math.abs(a2 - a1) > 180 ? 1 : 0;
    return `M ${p1.x} ${p1.y} A ${r} ${r} 0 ${largeArc} 1 ${p2.x} ${p2.y}`;
  };

  // Generate Arturia Bus FORCE-style 9-lobe chiseled scalloped polygon path
  const buildChiseledCapPath = (r: number, angleDeg: number) => {
    const lobes = 9;
    const pts: string[] = [];
    const steps = lobes * 4;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2 + ((angleDeg * Math.PI) / 180);
      const wave = Math.cos(i * ((Math.PI * 2) / 4));
      const rr = r - 1.1 + wave * 1.45;
      const x = cx + rr * Math.cos(a);
      const y = cy + rr * Math.sin(a);
      pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`);
    }
    return pts.join(' ') + ' Z';
  };

  const clampAndRound = useCallback(
    (v: number) => {
      const clamped = Math.max(min, Math.min(max, v));
      const stepped = step >= 1 ? Math.round(clamped / step) * step : clamped;
      return Number(stepped.toFixed(4));
    },
    [min, max, step]
  );

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const clampRef = useRef(clampAndRound);
  clampRef.current = clampAndRound;
  const hapticRef = useRef(hapticEnabled);
  hapticRef.current = hapticEnabled;

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 || editing) return;
    e.preventDefault();
    setDragging(true);
    dragStartY.current = e.clientY;
    dragStartX.current = e.clientX;
    dragStartVal.current = value;
  };

  useEffect(() => {
    if (!dragging) return;

    const onMove = (ev: PointerEvent) => {
      const dy = dragStartY.current - ev.clientY;
      const dx = ev.clientX - dragStartX.current;
      const travel = dy + dx * 0.65;
      const sensitivity = ev.shiftKey ? 480 : 140;
      const delta = (travel / sensitivity) * (max - min);
      const next = clampRef.current(dragStartVal.current + delta);

      const detent = Math.round(((next - min) / Math.max(0.0001, max - min)) * 24);
      if (detent !== lastDetent.current) {
        lastDetent.current = detent;
        if (hapticRef.current) audioEngine.triggerHapticClick();
      }
      onChangeRef.current(next);
    };

    const onUp = () => {
      setDragging(false);
    };

    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setDragging(false);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      window.removeEventListener('keydown', onKey);
    };
  }, [dragging, min, max]);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const dir = e.deltaY < 0 ? 1 : -1;
    const mult = e.shiftKey ? 0.005 : 0.025;
    onChange(clampAndRound(value + dir * (max - min) * mult));
  };

  const commitEdit = () => {
    const parsed = parseFloat(editText);
    if (!Number.isNaN(parsed)) {
      onChange(clampAndRound(parsed));
    }
    setEditing(false);
  };

  const isLightTheme =
    theme === 'ceramic-white' || theme === 'mutable-classic' || theme === 'bamboo-seasoned';

  let arcColor =
    theme === 'space-black'
      ? '#22d3ee'
      : theme === 'ceramic-white'
      ? '#0284c7'
      : theme === 'mutable-classic'
      ? '#1A7877'
      : theme === 'bamboo-seasoned'
      ? '#1b6b52'
      : theme === 'cocuswood'
      ? '#d99b43'
      : theme === 'graphite-orange'
      ? '#ff6b00'
      : theme === 'crimson-studio'
      ? '#ef4444'
      : '#f59e0b';

  if (knobAccent === 'teal') {
    arcColor =
      theme === 'mutable-classic'
        ? '#1A7877'
        : theme === 'bamboo-seasoned'
        ? '#1b6b52'
        : theme === 'cocuswood'
        ? '#d99b43'
        : theme === 'graphite-orange'
        ? '#2ec4b6'
        : '#2dd4bf';
  } else if (knobAccent === 'crimson') {
    // Mutable Magenta #B31748 sits strictly on Beige (#F2EFE9) light surface!
    arcColor =
      theme === 'mutable-classic'
        ? '#B31748'
        : theme === 'bamboo-seasoned'
        ? '#b45309'
        : theme === 'cocuswood'
        ? '#c96836'
        : theme === 'crimson-studio'
        ? '#fb7185'
        : '#f43f5e';
  } else if (knobAccent === 'amber') {
    arcColor =
      theme === 'mutable-classic'
        ? '#B31748'
        : theme === 'bamboo-seasoned'
        ? '#b45309'
        : theme === 'cocuswood'
        ? '#e5a952'
        : '#f59e0b';
  }

  const capFill =
    theme === 'mutable-classic' && knobAccent === 'teal'
      ? '#1A7877'
      : theme === 'mutable-classic' && (knobAccent === 'crimson' || knobAccent === 'amber')
      ? '#B31748'
      : theme === 'mutable-classic'
      ? '#000000'
      : theme === 'bamboo-seasoned'
      ? '#3a2916'
      : theme === 'cocuswood'
      ? '#1a100a'
      : theme === 'ceramic-white'
      ? '#e2e8f0'
      : '#12151c';

  const capInnerFill =
    theme === 'ceramic-white'
      ? '#f8fafc'
      : theme === 'mutable-classic'
      ? '#000000'
      : theme === 'bamboo-seasoned'
      ? '#24180c'
      : theme === 'cocuswood'
      ? '#0e0805'
      : '#090b10';

  const pointerTip = polarToCartesian(capR - 2.5, currentAngle);
  const pointerBase = polarToCartesian(4.5, currentAngle);
  const modTip = polarToCartesian(arcR + 1, modAngle);

  const displayStr = formatValue
    ? formatValue(value)
    : `${value.toFixed(decimals)}${unit ? ` ${unit}` : ''}`;

  const zeroAngle = bipolar ? 0 : startAngle;
  const hasMod = Math.abs(modOffset) > 0.004;

  return (
    <div className="flex flex-col items-center gap-0.5 select-none group">
      {ccTag && (
        <span
          className={`px-1.5 py-[1px] rounded-[2px] font-mono-tabular text-[8px] font-bold tracking-wider leading-tight ${
            theme === 'mutable-classic'
              ? 'bg-[#1A7877] text-[#F2EFE9]'
              : theme === 'bamboo-seasoned'
              ? 'bg-[#1b6b52] text-[#fbf7eb]'
              : theme === 'cocuswood'
              ? 'bg-[#d99b43] text-[#160c05]'
              : theme === 'graphite-orange'
              ? 'bg-[#ff6b00] text-[#140800]'
              : 'bg-[#eab308] text-[#0b0e14]'
          }`}
        >
          {ccTag}
        </span>
      )}

      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        onPointerDown={handlePointerDown}
        onWheel={handleWheel}
        onDoubleClick={() => {
          setEditText(value.toFixed(decimals));
          setEditing(true);
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          if (defaultValue !== undefined) onChange(defaultValue);
        }}
        onKeyDown={(e) => {
          const inc = (max - min) * (e.shiftKey ? 0.01 : 0.05);
          if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
            e.preventDefault();
            onChange(clampAndRound(value + inc));
          } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
            e.preventDefault();
            onChange(clampAndRound(value - inc));
          }
        }}
        title={`${label}: ${displayStr} (Drag, Shift+Drag fine, Double-click edit, Right-click reset)`}
        className={`relative cursor-ns-resize touch-none focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-full transition-transform duration-100 ${
          dragging ? 'scale-[1.04]' : 'hover:scale-[1.02]'
        }`}
        style={{ width: dim, height: dim }}
      >
        <svg width={dim} height={dim} viewBox={`0 0 ${dim} ${dim}`} className="pointer-events-none block">
          {/* Precision Radial Scale Ticks */}
          {Array.from({ length: 11 }, (_, idx) => {
            const a = startAngle + (idx / 10) * (endAngle - startAngle);
            const p1 = polarToCartesian(tickInner, a);
            const p2 = polarToCartesian(tickOuter, a);
            return (
              <line
                key={idx}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={
                  theme === 'mutable-classic'
                    ? 'rgba(0,0,0,0.45)'
                    : isLightTheme
                    ? 'rgba(15,23,42,0.28)'
                    : 'rgba(255,255,255,0.22)'
                }
                strokeWidth={idx % 5 === 0 ? 1.4 : 0.9}
              />
            );
          })}

          {/* Track Arc */}
          <path
            d={describeArc(arcR, startAngle, endAngle)}
            fill="none"
            stroke={
              theme === 'mutable-classic'
                ? 'rgba(0,0,0,0.16)'
                : isLightTheme
                ? 'rgba(15,23,42,0.14)'
                : 'rgba(255,255,255,0.09)'
            }
            strokeWidth={2.4}
            strokeLinecap="round"
          />

          {/* Active Value Arc */}
          <path
            d={describeArc(arcR, zeroAngle, currentAngle)}
            fill="none"
            stroke={arcColor}
            strokeWidth={2.6}
            strokeLinecap="round"
          />

          {/* Live Automated Modulation Halo Arc */}
          {hasMod && (
            <>
              <path
                d={describeArc(arcR, currentAngle, modAngle)}
                fill="none"
                stroke="#f59e0b"
                strokeWidth={3.2}
                strokeLinecap="round"
              />
              <circle cx={modTip.x} cy={modTip.y} r={2} fill="#fbbf24" />
            </>
          )}

          {/* Chiseled Scalloped Arturia-style Fluted Cap */}
          <path
            d={buildChiseledCapPath(capR, currentAngle)}
            fill={capFill}
            stroke={theme === 'ceramic-white' ? '#64748b' : '#334155'}
            strokeWidth={1.3}
          />

          {/* Machined Inner Octagonal Bevel */}
          <circle
            cx={cx}
            cy={cy}
            r={capR - 4.2}
            fill={capInnerFill}
            stroke={theme === 'ceramic-white' ? 'rgba(0,0,0,0.15)' : 'rgba(255,255,255,0.12)'}
            strokeWidth={1}
          />

          {/* Chiseled Machined Pointer Bar */}
          <line
            x1={pointerBase.x}
            y1={pointerBase.y}
            x2={pointerTip.x}
            y2={pointerTip.y}
            stroke={theme === 'ceramic-white' && knobAccent === 'default' ? '#0f172a' : '#f8fafc'}
            strokeWidth={2.4}
            strokeLinecap="square"
          />
        </svg>
      </div>

      {!hideLabel && (
        <span className="text-[10px] font-mono-tabular uppercase tracking-wider font-semibold text-[var(--fp-text)] text-center leading-tight whitespace-nowrap max-w-[106px] truncate h-3.5">
          {label}
        </span>
      )}

      {!hideValue &&
        (editing ? (
          <input
            type="text"
            autoFocus
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            onBlur={commitEdit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitEdit();
              if (e.key === 'Escape') setEditing(false);
            }}
            className="w-16 h-4 text-center text-[10px] font-mono-tabular px-1 rounded bg-[var(--fp-screen-bg)] text-cyan-300 border border-cyan-500/60 outline-none"
          />
        ) : (
          <span className="text-[10px] font-mono-tabular text-[var(--fp-text-muted)] leading-4 h-4 whitespace-nowrap">
            {displayStr}
          </span>
        ))}
    </div>
  );
};
