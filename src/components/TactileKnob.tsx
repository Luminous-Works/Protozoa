import React, { useCallback, useEffect, useRef, useState } from 'react';
import { protozoaEngine } from '../audio/proteusEngine';
import { ShellTheme } from '../types/proteus';
import { getThemeConfig } from '../utils/themeHelper';

export type TactileKnobTheme = ShellTheme | 'dark';

interface TactileKnobProps {
  label: string;
  shortLabel?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  defaultValue?: number;
  unit?: string;
  decimals?: number;
  bipolar?: boolean;
  curve?: 'linear' | 'exp';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  knobAccent?: 'default' | 'teal' | 'crimson' | 'amber' | 'green';
  ccTag?: string;
  midiCc?: number | null;
  midiChannel?: number | null;
  midiLearnMode?: boolean;
  isMidiLearning?: boolean;
  onArmMidiLearn?: () => void;
  onClearMidiLearn?: () => void;
  modOffset?: number; // -1..1 live automation modulation delta
  theme: TactileKnobTheme;
  hapticEnabled?: boolean;
  hideLabel?: boolean;
  hideValue?: boolean;
  compact?: boolean;
  onChange: (val: number) => void;
  formatValue?: (val: number) => string;
}

function defaultDecimals(step: number, unit: string): number {
  if (unit === '%' || unit === 'st' || unit === 'ct' || unit === 'bit' || unit === 'Hz') {
    return step >= 1 ? 0 : 1;
  }
  if (step >= 1) return 0;
  if (step >= 0.05) return 2;
  return 3;
}

export const TactileKnob: React.FC<TactileKnobProps> = ({
  label,
  shortLabel,
  value,
  min,
  max,
  step = 0.01,
  defaultValue,
  unit = '',
  decimals,
  bipolar = false,
  curve = 'linear',
  size = 'md',
  knobAccent = 'default',
  ccTag,
  midiCc = null,
  midiChannel = null,
  midiLearnMode = false,
  isMidiLearning = false,
  onArmMidiLearn,
  onClearMidiLearn,
  modOffset = 0,
  theme,
  hapticEnabled = true,
  hideLabel = false,
  hideValue = false,
  compact = false,
  onChange,
  formatValue,
}) => {
  const [dragging, setDragging] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState('');
  const dragStartY = useRef(0);
  const dragStartX = useRef(0);
  const dragStartNorm = useRef(0);

  const tcfg = getThemeConfig(theme === 'dark' ? 'proteus-yellow' : theme);

  const valueToNorm = useCallback(
    (v: number): number => {
      const clamped = Math.max(min, Math.min(max, v));
      if (curve === 'exp' && min > 0) {
        return Math.log(clamped / min) / Math.log(max / min);
      }
      return (clamped - min) / Math.max(0.0001, max - min);
    },
    [min, max, curve]
  );

  const normToValue = useCallback(
    (n: number): number => {
      const clamped = Math.max(0, Math.min(1, n));
      let raw: number;
      if (curve === 'exp' && min > 0) {
        raw = min * Math.pow(max / min, clamped);
      } else {
        raw = min + clamped * (max - min);
      }
      const snapped = step > 0 ? Math.round(raw / step) * step : raw;
      return Number(Math.max(min, Math.min(max, snapped)).toFixed(4));
    },
    [min, max, step, curve]
  );

  const clampAndRound = useCallback(
    (v: number) => {
      const clamped = Math.max(min, Math.min(max, v));
      const stepped = step > 0 ? Math.round(clamped / step) * step : clamped;
      return Number(Math.max(min, Math.min(max, stepped)).toFixed(4));
    },
    [min, max, step]
  );

  const norm = valueToNorm(value);
  const lastDetent = useRef(Math.round(norm * 24));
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

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const normToValRef = useRef(normToValue);
  normToValRef.current = normToValue;
  const hapticRef = useRef(hapticEnabled);
  hapticRef.current = hapticEnabled;

  const handlePointerDown = (e: React.PointerEvent) => {
    if (midiLearnMode && onArmMidiLearn && e.button === 0) {
      e.preventDefault();
      onArmMidiLearn();
      return;
    }
    if (e.button !== 0 || editing) return;
    e.preventDefault();
    setDragging(true);
    dragStartY.current = e.clientY;
    dragStartX.current = e.clientX;
    dragStartNorm.current = norm;
  };

  useEffect(() => {
    if (!dragging) return;

    const onMove = (ev: PointerEvent) => {
      const dy = dragStartY.current - ev.clientY;
      const dx = ev.clientX - dragStartX.current;
      const travel = dy + dx * 0.65;
      const sensitivity = ev.shiftKey ? 480 : 140;
      const nextNorm = Math.max(0, Math.min(1, dragStartNorm.current + travel / sensitivity));
      const nextVal = normToValRef.current(nextNorm);

      const detent = Math.round(nextNorm * 24);
      if (detent !== lastDetent.current) {
        lastDetent.current = detent;
        if (hapticRef.current) protozoaEngine.triggerHapticClick();
      }
      onChangeRef.current(nextVal);
    };

    const onUp = () => setDragging(false);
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
  }, [dragging]);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const dir = e.deltaY < 0 ? 1 : -1;
    const mult = e.shiftKey ? 0.005 : 0.025;
    onChange(normToValue(norm + dir * mult));
  };

  const commitEdit = () => {
    const parsed = parseFloat(editText);
    if (!Number.isNaN(parsed)) {
      const scaled = unit === '%' && max <= 10 && parsed > max ? parsed / 100 : parsed;
      onChange(clampAndRound(scaled));
    }
    setEditing(false);
  };

  const decPlaces = decimals ?? defaultDecimals(step, unit);

  const formatDefault = (v: number): string => {
    if (unit === '%' && max <= 10) return `${Math.round(v * 100)}%`;
    if (unit === 'Hz' && v >= 1000) return `${(v / 1000).toFixed(1)}kHz`;
    if (unit === 'pan') {
      if (Math.abs(v) < 0.03) return 'C';
      return v < 0 ? `L${Math.round(Math.abs(v) * 50)}` : `R${Math.round(v * 50)}`;
    }
    const numStr = decPlaces === 0 ? `${Math.round(v)}` : v.toFixed(decPlaces);
    return `${numStr}${unit ? ` ${unit}` : ''}`;
  };

  const displayStr = formatValue ? formatValue(value) : formatDefault(value);

  let arcColor = tcfg.knobIndicator;
  if (knobAccent === 'teal') arcColor = '#2dd4bf';
  else if (knobAccent === 'crimson') arcColor = '#ef4444';
  else if (knobAccent === 'amber') arcColor = '#f59e0b';
  else if (knobAccent === 'green') arcColor = '#22C55E';

  const capFill = '#12151C';
  const capInnerFill = '#090B10';
  const capStroke = 'rgba(255,255,255,0.15)';
  const tickStroke = 'rgba(255,255,255,0.22)';
  const trackStroke = 'rgba(255,255,255,0.10)';
  const pointerStroke = tcfg.accent;

  const pointerTip = polarToCartesian(capR - 2.5, currentAngle);
  const pointerBase = polarToCartesian(4.5, currentAngle);
  const modTip = polarToCartesian(arcR + 1, modAngle);

  const zeroAngle = bipolar || (min < 0 && max > 0) ? startAngle + valueToNorm(0) * (endAngle - startAngle) : startAngle;
  const hasMod = Math.abs(modOffset) > 0.004;

  const hasCc = midiCc !== null && midiCc !== undefined;

  return (
    <div
      className={`flex flex-col items-center gap-0.5 select-none rounded-lg transition-all ${
        compact ? 'p-0' : 'px-2 py-2 border'
      } ${
        isMidiLearning
          ? 'animate-pulse border'
          : midiLearnMode
          ? 'cursor-pointer border'
          : compact
          ? ''
          : 'border-white/10 bg-black/20 hover:border-white/25'
      }`}
      style={
        isMidiLearning
          ? {
              backgroundColor: `${tcfg.gridAccent}1F`,
              borderColor: tcfg.gridAccent,
              boxShadow: `0 0 12px ${tcfg.gridAccent}55`,
            }
          : midiLearnMode
          ? {
              backgroundColor: `${tcfg.secondary}12`,
              borderColor: `${tcfg.secondary}80`,
              borderStyle: 'dashed',
            }
          : undefined
      }
      onClick={() => {
        if (midiLearnMode && onArmMidiLearn) {
          onArmMidiLearn();
        }
      }}
    >
      {(ccTag || hasCc || isMidiLearning) && (
        <div className="flex items-center gap-1 max-w-full">
          {isMidiLearning ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onArmMidiLearn?.();
              }}
              className="px-1.5 py-[1px] rounded-[3px] font-mono text-[9px] font-extrabold tracking-wider leading-tight border"
              style={{
                backgroundColor: tcfg.gridAccent,
                color: tcfg.gridAccentText,
                borderColor: '#FFFFFFAA',
              }}
              title="Move a knob or fader on your hardware MIDI controller to bind CC, or click to cancel"
            >
              MOVE CC...
            </button>
          ) : (
            <>
              {ccTag && (
                <button
                  type="button"
                  onClick={(e) => {
                    if (!onArmMidiLearn) return;
                    e.stopPropagation();
                    onArmMidiLearn();
                  }}
                  className={`px-1.5 py-[1px] rounded-[3px] font-mono text-[9px] font-bold tracking-wider leading-tight border ${
                    onArmMidiLearn ? 'hover:brightness-125 cursor-pointer' : ''
                  }`}
                  style={{
                    backgroundColor: tcfg.bgLcdCard,
                    color: tcfg.accent,
                    borderColor: `${tcfg.primary}55`,
                  }}
                  title={
                    onArmMidiLearn
                      ? `Click to MIDI Learn ${label}`
                      : undefined
                  }
                >
                  {ccTag}
                </button>
              )}
              {hasCc && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onArmMidiLearn?.();
                  }}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onClearMidiLearn?.();
                  }}
                  className="px-1 py-[1px] rounded-[3px] font-mono text-[9px] font-extrabold tracking-tight leading-tight border"
                  style={{
                    backgroundColor: tcfg.gridAccent,
                    color: tcfg.gridAccentText,
                    borderColor: `${tcfg.accent}AA`,
                  }}
                  title={`Mapped to MIDI CC ${midiCc}${
                    midiChannel !== null && midiChannel !== undefined ? ` (Ch ${midiChannel + 1})` : ' (Omni)'
                  } — Click to re-learn, Right-click to clear`}
                >
                  CC{midiCc}
                </button>
              )}
            </>
          )}
        </div>
      )}

      {!hideLabel && (
        <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-center leading-tight whitespace-nowrap max-w-[106px] truncate text-slate-200">
          {shortLabel || label}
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
          if (midiLearnMode) return;
          setEditText(decPlaces === 0 ? String(Math.round(value)) : value.toFixed(decPlaces));
          setEditing(true);
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          if (midiLearnMode && onClearMidiLearn) {
            onClearMidiLearn();
          } else if (defaultValue !== undefined) {
            onChange(defaultValue);
          }
        }}
        onKeyDown={(e) => {
          const mult = e.shiftKey ? 0.01 : 0.05;
          if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
            e.preventDefault();
            onChange(normToValue(norm + mult));
          } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
            e.preventDefault();
            onChange(normToValue(norm - mult));
          }
        }}
        title={
          midiLearnMode
            ? `Click to arm MIDI Learn for ${label}`
            : `${label}: ${displayStr} (Drag, Shift+Drag fine, Double-click edit, Right-click reset)`
        }
        className={`relative touch-none focus:outline-none focus-visible:ring-2 rounded-full transition-transform duration-100 ${
          midiLearnMode ? 'cursor-pointer' : 'cursor-ns-resize'
        } ${dragging ? 'scale-[1.04]' : 'hover:scale-[1.02]'}`}
        style={{ width: dim, height: dim, '--tw-ring-color': tcfg.primary } as React.CSSProperties}
      >
        <svg width={dim} height={dim} viewBox={`0 0 ${dim} ${dim}`} className="pointer-events-none block">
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
                stroke={tickStroke}
                strokeWidth={idx % 5 === 0 ? 1.4 : 0.9}
              />
            );
          })}

          <path
            d={describeArc(arcR, startAngle, endAngle)}
            fill="none"
            stroke={trackStroke}
            strokeWidth={2.4}
            strokeLinecap="round"
          />

          <path
            d={describeArc(arcR, zeroAngle, currentAngle)}
            fill="none"
            stroke={arcColor}
            strokeWidth={2.6}
            strokeLinecap="round"
          />

          {hasMod && (
            <>
              <path
                d={describeArc(arcR, currentAngle, modAngle)}
                fill="none"
                stroke={tcfg.secondary}
                strokeWidth={3.2}
                strokeLinecap="round"
              />
              <circle cx={modTip.x} cy={modTip.y} r={2} fill={tcfg.accent} />
            </>
          )}

          <path
            d={buildChiseledCapPath(capR, currentAngle)}
            fill={capFill}
            stroke={capStroke}
            strokeWidth={1.3}
          />

          <circle
            cx={cx}
            cy={cy}
            r={Math.max(4, capR - 4.2)}
            fill={capInnerFill}
            stroke="rgba(255,255,255,0.14)"
            strokeWidth={1}
          />

          <line
            x1={pointerBase.x}
            y1={pointerBase.y}
            x2={pointerTip.x}
            y2={pointerTip.y}
            stroke={pointerStroke}
            strokeWidth={2.4}
            strokeLinecap="square"
          />
        </svg>
      </div>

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
            className="w-16 h-4 text-center text-[10px] font-mono px-1 rounded bg-black text-white border outline-none"
            style={{ borderColor: tcfg.primary }}
          />
        ) : (
          <span
            className="text-[11px] font-mono font-semibold leading-4 h-4 whitespace-nowrap tabular-nums"
            style={{ color: tcfg.accent }}
          >
            {displayStr}
          </span>
        ))}
    </div>
  );
};
