import React, { useEffect, useRef, useState } from 'react';
import { REPEAT_RATES } from '../openmpc/presets';
import { ShellTheme } from '../types/proteus';
import { TactileKnob } from './TactileKnob';
import { getThemeConfig } from '../utils/themeHelper';

export type NoteRepeatMode = 'off' | 'hold' | 'latch';

interface MpcTouchRibbonProps {
  bpm: number;
  repeatMode: NoteRepeatMode;
  onChangeRepeatMode: (mode: NoteRepeatMode) => void;
  repeatRateIdx: number;
  onChangeRepeatRateIdx: (idx: number) => void;
  stutterDepth: number;
  onChangeStutterDepth: (depth: number) => void;
  activePadLabel: string;
  ribbonPos: number; // 0..1 visual ribbon cursor
  onChangeRibbonPos: (pos: number) => void;
  onRibbonPressChange: (pressed: boolean, pos: number) => void;
  shellTheme?: ShellTheme;
  stutterMidiCc?: number | null;
  stutterMidiChannel?: number | null;
  midiLearnMode?: boolean;
  isStutterMidiLearning?: boolean;
  onArmStutterMidiLearn?: () => void;
  onClearStutterMidiLearn?: () => void;
}

export const MpcTouchRibbon: React.FC<MpcTouchRibbonProps> = ({
  bpm,
  repeatMode,
  onChangeRepeatMode,
  repeatRateIdx,
  onChangeRepeatRateIdx,
  stutterDepth,
  onChangeStutterDepth,
  activePadLabel,
  ribbonPos,
  onChangeRibbonPos,
  onRibbonPressChange,
  shellTheme = 'proteus-yellow',
  stutterMidiCc = null,
  stutterMidiChannel = null,
  midiLearnMode = false,
  isStutterMidiLearning = false,
  onArmStutterMidiLearn,
  onClearStutterMidiLearn,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const theme = getThemeConfig(shellTheme);

  const ribbonPosRef = useRef(ribbonPos);
  ribbonPosRef.current = ribbonPos;
  const onChangeRibbonPosRef = useRef(onChangeRibbonPos);
  onChangeRibbonPosRef.current = onChangeRibbonPos;
  const onChangeRepeatRateIdxRef = useRef(onChangeRepeatRateIdx);
  onChangeRepeatRateIdxRef.current = onChangeRepeatRateIdx;
  const onRibbonPressChangeRef = useRef(onRibbonPressChange);
  onRibbonPressChangeRef.current = onRibbonPressChange;

  const calcPos = (clientX: number): number => {
    const el = trackRef.current;
    if (!el) return ribbonPosRef.current;
    const rect = el.getBoundingClientRect();
    return Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
  };

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: PointerEvent) => {
      const nextPos = calcPos(e.clientX);
      ribbonPosRef.current = nextPos;
      onChangeRibbonPosRef.current(nextPos);
      // Map ribbon left->right across Repeat Rates 1/4..1/64 while dragging
      const mappedIdx = Math.min(
        REPEAT_RATES.length - 1,
        Math.max(0, Math.floor(nextPos * REPEAT_RATES.length))
      );
      onChangeRepeatRateIdxRef.current(mappedIdx);
      onRibbonPressChangeRef.current(true, nextPos);
    };
    const onUp = () => {
      setDragging(false);
      onRibbonPressChangeRef.current(false, ribbonPosRef.current);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [dragging]);

  const currentRate = REPEAT_RATES[repeatRateIdx] ?? REPEAT_RATES[3];
  const intervalMs = Math.round(Math.max(24, (60 / bpm) * currentRate.beats * 1000));

  return (
    <div
      className="rounded-lg px-3 py-2.5 space-y-2 border"
      style={{ backgroundColor: theme.bgLcdCard, borderColor: `${theme.primary}55`, color: theme.secondary }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="font-mono text-[11px] font-extrabold tracking-wide whitespace-nowrap"
            style={{ color: theme.textAccent }}
          >
            MPC TOUCH RIBBON · NOTE REPEAT &amp; STUTTER
          </span>
          <span
            className="font-mono text-[10px] truncate tabular-nums"
            style={{ color: theme.textPrimary, opacity: 0.9 }}
          >
            P27: {currentRate.label} ({intervalMs}ms @ {bpm} BPM) · P28: {Math.round(stutterDepth * 100)}% · Target: {activePadLabel}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {(['off', 'hold', 'latch'] as const).map((m) => {
            const active = repeatMode === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => onChangeRepeatMode(m)}
                className="px-2 py-0.5 rounded font-mono text-[10px] font-bold uppercase transition-colors"
                style={
                  active
                    ? m === 'off'
                      ? { backgroundColor: '#f1f5f9', color: '#111317' }
                      : { backgroundColor: theme.primary, color: theme.onPrimaryText }
                    : { backgroundColor: 'rgba(255,255,255,0.1)', color: theme.textPrimary }
                }
              >
                {m === 'off' ? 'RPT OFF' : m === 'hold' ? 'HOLD PAD' : 'LATCH'}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-center">
        {/* Interactive Horizontal Touch Strip (Drag to Ratchet + Filter Sweep) */}
        <div
          ref={trackRef}
          onPointerDown={(e) => {
            e.preventDefault();
            const pos = calcPos(e.clientX);
            onChangeRibbonPos(pos);
            const mappedIdx = Math.min(
              REPEAT_RATES.length - 1,
              Math.max(0, Math.floor(pos * REPEAT_RATES.length))
            );
            onChangeRepeatRateIdx(mappedIdx);
            setDragging(true);
            onRibbonPressChange(true, pos);
          }}
          role="slider"
          aria-label="MPC Touch Strip Note Repeat and Stutter Ribbon"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(ribbonPos * 100)}
          tabIndex={0}
          className="lg:col-span-6 relative h-9 rounded-md cursor-ew-resize select-none overflow-hidden flex items-center justify-between px-2 border"
          style={{ backgroundColor: theme.bgLcdCard, borderColor: `${theme.primary}55` }}
          title="Touch & drag across the ribbon to trigger beat-synced Note Repeat ratchets (1/4 -> 1/64) and SSM2044 filter stutter sweeps"
        >
          {/* Subdivision step dividers */}
          <div className="absolute inset-0 grid grid-cols-7 pointer-events-none">
            {REPEAT_RATES.map((r, i) => {
              const active = i === repeatRateIdx;
              return (
                <div
                  key={r.label}
                  className="border-r flex items-end justify-center pb-0.5 font-mono text-[9px]"
                  style={{
                    borderColor: `${theme.primary}26`,
                    backgroundColor: active ? `${theme.primary}33` : 'transparent',
                    color: active ? theme.textAccent : `${theme.textPrimary}77`,
                    fontWeight: active ? 'bold' : 'normal',
                  }}
                >
                  {r.label}
                </div>
              );
            })}
          </div>

          {/* Glowing finger/cursor indicator */}
          <div
            className="absolute top-0 bottom-0 w-1.5 pointer-events-none"
            style={{
              left: `calc(${(ribbonPos * 100).toFixed(1)}% - 3px)`,
              backgroundColor: theme.accent,
              boxShadow: `0 0 12px ${theme.accent}fa`,
            }}
          />
        </div>

        {/* Direct Subdivision Buttons (P27) */}
        <div className="lg:col-span-4 flex items-center gap-1 flex-wrap">
          {REPEAT_RATES.map((r) => {
            const active = repeatRateIdx === r.idx;
            return (
              <button
                key={r.idx}
                type="button"
                onClick={() => {
                  onChangeRepeatRateIdx(r.idx);
                  onChangeRibbonPos((r.idx + 0.5) / REPEAT_RATES.length);
                }}
                className="px-1.5 py-1 rounded font-mono text-[10px] font-bold tabular-nums transition-colors"
                style={
                  active
                    ? { backgroundColor: theme.primary, color: theme.onPrimaryText }
                    : { backgroundColor: `${theme.primary}1a`, color: theme.textPrimary }
                }
              >
                {r.label}
              </button>
            );
          })}
        </div>

        {/* Stutter Gate / SSM2044 Sweep Depth (P28) — Company-Standard 9-Lobe TactileKnob */}
        <div className="lg:col-span-2 flex items-center justify-end">
          <TactileKnob
            size="xs"
            ccTag="P28"
            midiCc={stutterMidiCc}
            midiChannel={stutterMidiChannel}
            midiLearnMode={midiLearnMode}
            isMidiLearning={isStutterMidiLearning}
            onArmMidiLearn={onArmStutterMidiLearn}
            onClearMidiLearn={onClearStutterMidiLearn}
            shortLabel="STUT"
            label="Ribbon Stutter Filter Sweep Depth (P28)"
            value={stutterDepth}
            min={0}
            max={1}
            step={0.02}
            unit="%"
            defaultValue={0.45}
            onChange={onChangeStutterDepth}
            theme={shellTheme}
            knobAccent="default"
          />
        </div>
      </div>
    </div>
  );
};
