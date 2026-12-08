import React, { useMemo, useRef, useState } from 'react';
import {
  Minus,
  Plus,
  Trash2,
  Copy,
  Music,
  Pencil,
  Eraser,
  Lasso,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { PadSlot, PianoRollNote, SequencerPattern, ShellTheme } from '../types/proteus';
import { getThemeConfig } from '../utils/themeHelper';

type PianoTool = 'pencil' | 'eraser' | 'lasso';

interface PianoRollEditorProps {
  pattern: SequencerPattern;
  viewBar: number;
  barOffset: number;
  currentStep: number;
  isPlaying: boolean;
  pads: PadSlot[];
  melodicPadId: number;
  onChangeMelodicPadId: (padId: number) => void;
  onPaintNote: (
    step: number,
    midiNote: number,
    durationSteps: number,
    velocity: number,
    targetPadId: number
  ) => void;
  onDeleteNotes: (noteIds: string[]) => void;
  onTransposeNotes: (noteIds: string[] | null, semitones: number) => void;
  onNudgeNotes: (noteIds: string[] | null, deltaSteps: number) => void;
  onAuditionNote: (padId: number, midiNote: number, gateSteps: number) => void;
  onClonePianoBarToAll: (sourceBar: number) => void;
  onClearPianoBar: (barIdx: number) => void;
  onLoadBassStarter: () => void;
  shellTheme?: ShellTheme;
}

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function formatMidiNote(midi: number): string {
  const name = NOTE_NAMES[((midi % 12) + 12) % 12];
  const octave = Math.floor(midi / 12) - 1;
  return `${name}${octave}`;
}

function isBlackKey(midi: number): boolean {
  const pc = ((midi % 12) + 12) % 12;
  return pc === 1 || pc === 3 || pc === 6 || pc === 8 || pc === 10;
}

const GATE_OPTIONS = [
  { steps: 1, label: '1/16' },
  { steps: 2, label: '1/8' },
  { steps: 4, label: '1/4' },
  { steps: 8, label: '1/2' },
  { steps: 16, label: '1 BAR' },
] as const;

const VISIBLE_ROW_COUNT = 19;

export const PianoRollEditor: React.FC<PianoRollEditorProps> = ({
  pattern,
  viewBar,
  barOffset,
  currentStep,
  isPlaying,
  pads,
  melodicPadId,
  onChangeMelodicPadId,
  onPaintNote,
  onDeleteNotes,
  onTransposeNotes,
  onNudgeNotes,
  onAuditionNote,
  onClonePianoBarToAll,
  onClearPianoBar,
  onLoadBassStarter,
  shellTheme = 'proteus-yellow',
}) => {
  const theme = getThemeConfig(shellTheme);

  // Lowest visible MIDI note in the 19-row window (36 = C2..F#3, clamped 24..66)
  const [viewLowestMidi, setViewLowestMidi] = useState<number>(36);
  const [tool, setTool] = useState<PianoTool>('pencil');
  const [gateSteps, setGateSteps] = useState<number>(2);
  const [velocity, setVelocity] = useState<number>(112);
  const [selectedNoteIds, setSelectedNoteIds] = useState<string[]>([]);

  // Drag state for Pencil, Eraser, and Lasso box selection
  const matrixRef = useRef<HTMLDivElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const lastPaintedCellRef = useRef<string | null>(null);
  const [lassoBox, setLassoBox] = useState<{
    startX: number;
    startY: number;
    currX: number;
    currY: number;
  } | null>(null);

  const visibleNotes = useMemo(() => {
    return Array.from(
      { length: VISIBLE_ROW_COUNT },
      (_, i) => viewLowestMidi + (VISIBLE_ROW_COUNT - 1 - i)
    );
  }, [viewLowestMidi]);

  const activeMelodicPad = pads[melodicPadId] ?? pads[10] ?? pads[0];

  const barNotes = useMemo(() => {
    return pattern.pianoNotes.filter(
      (n) => n.step >= barOffset && n.step < barOffset + 16
    );
  }, [pattern.pianoNotes, barOffset]);

  const validSelectedIds = useMemo(() => {
    const existingSet = new Set(pattern.pianoNotes.map((n) => n.id));
    return selectedNoteIds.filter((id) => existingSet.has(id));
  }, [selectedNoteIds, pattern.pianoNotes]);

  const activeSelectionTarget = validSelectedIds.length > 0 ? validSelectedIds : null;
  const targetNoteCount = activeSelectionTarget
    ? activeSelectionTarget.length
    : pattern.pianoNotes.length;

  const noteCoveringCell = (globalStep: number, midi: number): PianoRollNote | undefined => {
    return barNotes.find(
      (n) =>
        n.midiNote === midi &&
        globalStep >= n.step &&
        globalStep < Math.min(barOffset + 16, n.step + n.durationSteps)
    );
  };

  const applyToolAtCell = (globalStep: number, midi: number, isInitialClick: boolean) => {
    const cellKey = `${globalStep}:${midi}`;
    if (!isInitialClick && lastPaintedCellRef.current === cellKey) return;
    lastPaintedCellRef.current = cellKey;

    const existing = noteCoveringCell(globalStep, midi);

    if (tool === 'pencil') {
      if (isInitialClick && existing && existing.step === globalStep) {
        onDeleteNotes([existing.id]);
        onAuditionNote(melodicPadId, midi, gateSteps);
      } else if (!existing) {
        onPaintNote(globalStep, midi, gateSteps, velocity, melodicPadId);
        onAuditionNote(melodicPadId, midi, gateSteps);
      }
    } else if (tool === 'eraser') {
      if (existing) {
        onDeleteNotes([existing.id]);
      }
    }
  };

  const handlePointerDownMatrix = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = matrixRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const rowH = el.clientHeight / VISIBLE_ROW_COUNT;
    const colW = el.clientWidth / 16;

    const rowIdx = Math.floor(y / rowH);
    const colIdx = Math.floor(x / colW);

    if (rowIdx < 0 || rowIdx >= VISIBLE_ROW_COUNT || colIdx < 0 || colIdx >= 16) return;

    const midi = visibleNotes[rowIdx];
    const globalStep = barOffset + colIdx;

    if (tool === 'lasso') {
      setIsDragging(true);
      setLassoBox({ startX: x, startY: y, currX: x, currY: y });
      setSelectedNoteIds([]);
    } else {
      setIsDragging(true);
      applyToolAtCell(globalStep, midi, true);
    }
  };

  const handlePointerMoveMatrix = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const el = matrixRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (tool === 'lasso' && lassoBox) {
      setLassoBox((prev) => (prev ? { ...prev, currX: x, currY: y } : null));
    } else if (tool === 'pencil' || tool === 'eraser') {
      const rowH = el.clientHeight / VISIBLE_ROW_COUNT;
      const colW = el.clientWidth / 16;
      const rowIdx = Math.floor(y / rowH);
      const colIdx = Math.floor(x / colW);
      if (rowIdx >= 0 && rowIdx < VISIBLE_ROW_COUNT && colIdx >= 0 && colIdx < 16) {
        const midi = visibleNotes[rowIdx];
        const globalStep = barOffset + colIdx;
        applyToolAtCell(globalStep, midi, false);
      }
    }
  };

  const handlePointerUpMatrix = () => {
    if (!isDragging) return;
    setIsDragging(false);
    lastPaintedCellRef.current = null;

    if (tool === 'lasso' && lassoBox && matrixRef.current) {
      const el = matrixRef.current;
      const rowH = el.clientHeight / VISIBLE_ROW_COUNT;
      const colW = el.clientWidth / 16;

      const minX = Math.min(lassoBox.startX, lassoBox.currX);
      const maxX = Math.max(lassoBox.startX, lassoBox.currX);
      const minY = Math.min(lassoBox.startY, lassoBox.currY);
      const maxY = Math.max(lassoBox.startY, lassoBox.currY);

      const hitIds: string[] = [];
      for (const note of barNotes) {
        const nCol = note.step - barOffset;
        const nRow = visibleNotes.indexOf(note.midiNote);
        if (nRow < 0) continue;

        const nx = nCol * colW;
        const ny = nRow * rowH;
        const nw = note.durationSteps * colW;
        const nh = rowH;

        if (nx + nw >= minX && nx <= maxX && ny + nh >= minY && ny <= maxY) {
          hitIds.push(note.id);
        }
      }
      setSelectedNoteIds(hitIds);
      setLassoBox(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Header & Composition Controls */}
      <div className="rounded-xl bg-[#131720] border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 font-mono text-xs font-bold" style={{ color: theme.secondary }}>
            <Music className="w-4 h-4" />
            <span>BAR {viewBar} / {pattern.barCount} &middot; PIANO ROLL EDITOR</span>
          </div>

          {/* Tool Selector */}
          <div className="inline-flex items-center rounded-lg bg-[#0A0D12] border border-white/10 p-0.5">
            {(
              [
                ['pencil', 'Pencil', Pencil],
                ['eraser', 'Eraser', Eraser],
                ['lasso', 'Lasso', Lasso],
              ] as const
            ).map(([tId, label, Icon]) => (
              <button
                key={tId}
                type="button"
                onClick={() => setTool(tId)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                  tool === tId ? '' : 'text-slate-400 hover:text-white'
                }`}
                style={
                  tool === tId
                    ? { backgroundColor: theme.primary, color: theme.onPrimaryText }
                    : undefined
                }
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Melodic Target Pad Selector */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-slate-400">Target Timbre:</span>
            <select
              value={melodicPadId}
              onChange={(e) => onChangeMelodicPadId(Number(e.target.value))}
              className="bg-[#0A0D12] border border-white/15 rounded-lg px-2 py-1 font-mono text-xs font-bold outline-none cursor-pointer"
              style={{ color: theme.secondary }}
            >
              {pads.map((p) => (
                <option key={p.id} value={p.id} className="bg-[#0B0E14] text-slate-200">
                  P{p.id + 1}: {p.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={onLoadBassStarter}
            className="px-3 py-1.5 rounded-lg border text-xs font-bold transition-colors whitespace-nowrap"
            style={{ backgroundColor: theme.bgLcdCard, color: theme.secondary, borderColor: `${theme.secondary}55` }}
          >
            Load 2044 Bass Line
          </button>
        </div>
      </div>

      {/* Piano Roll Grid & Keyboard Viewport */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
        {/* Left: Vertical Piano Key Strip (19 rows) */}
        <div className="lg:col-span-2 rounded-xl bg-[#131720] border border-white/10 p-2 flex flex-col justify-between select-none">
          <div className="flex items-center justify-between pb-2 border-b border-white/10 px-1 font-mono text-[10px] text-slate-400">
            <span>KEY RANGE</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setViewLowestMidi((m) => Math.max(24, m - 12))}
                className="p-1 rounded bg-white/5 hover:bg-white/15 text-slate-200"
                title="Octave Down"
              >
                <ChevronDown className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => setViewLowestMidi((m) => Math.min(60, m + 12))}
                className="p-1 rounded bg-white/5 hover:bg-white/15 text-slate-200"
                title="Octave Up"
              >
                <ChevronUp className="w-3 h-3" />
              </button>
            </div>
          </div>

          <div className="space-y-[2px] py-1 flex-1 flex flex-col justify-between">
            {visibleNotes.map((midi) => {
              const black = isBlackKey(midi);
              const noteName = formatMidiNote(midi);
              return (
                <button
                  key={midi}
                  type="button"
                  onClick={() => onAuditionNote(melodicPadId, midi, gateSteps)}
                  className={`w-full h-5 rounded-[3px] text-right px-2 font-mono text-[10px] font-bold transition-colors flex items-center justify-between ${
                    black
                      ? 'bg-[#181C26] text-slate-300 hover:bg-[#222836]'
                      : 'bg-[#222836] text-slate-100 hover:bg-[#2C3446]'
                  }`}
                  title={`Audition Note ${noteName} (MIDI ${midi})`}
                >
                  <span className="opacity-50 text-[9px]">{midi}</span>
                  <span>{noteName}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-2 border-t border-white/10 text-center font-mono text-[10px]" style={{ color: theme.secondary }}>
            PAD P{melodicPadId + 1} ACTIVE
          </div>
        </div>

        {/* Right: 16-Step × 19-Row Piano Matrix Grid */}
        <div className="lg:col-span-10 rounded-xl bg-[#131720] border border-white/10 p-4 space-y-3 flex flex-col">
          {/* Sub-toolbar: Step Gate, Velocity & Note Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
            <div className="flex flex-wrap items-center gap-3">
              {/* Gate Length */}
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-[10px] text-slate-400">GATE:</span>
                <div className="inline-flex items-center rounded-lg bg-[#0A0D12] border border-white/10 p-0.5">
                  {GATE_OPTIONS.map((g) => (
                    <button
                      key={g.steps}
                      type="button"
                      onClick={() => setGateSteps(g.steps)}
                      className={`px-2 py-1 rounded font-mono text-[10px] font-bold transition-colors ${
                        gateSteps === g.steps ? '' : 'text-slate-400 hover:text-white'
                      }`}
                      style={
                        gateSteps === g.steps
                          ? { backgroundColor: theme.primary, color: theme.onPrimaryText }
                          : undefined
                      }
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Velocity */}
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-[10px] text-slate-400">VEL:</span>
                <select
                  value={velocity}
                  onChange={(e) => setVelocity(Number(e.target.value))}
                  className="bg-[#0A0D12] border border-white/15 rounded-lg px-2 py-1 font-mono text-xs font-bold text-slate-200 outline-none cursor-pointer"
                >
                  <option value={80}>80 (Soft)</option>
                  <option value={112}>112 (Normal)</option>
                  <option value={127}>127 (Max Accent)</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className={`w-[72px] shrink-0 font-mono text-[10px] font-bold`} style={{ color: theme.secondary }}>
                {targetNoteCount} NOTES
              </span>

              <button
                type="button"
                onClick={() => onTransposeNotes(activeSelectionTarget, 1)}
                className="px-2 py-1 rounded bg-white/5 hover:bg-white/15 text-slate-200 font-mono text-xs"
                title="Transpose Up 1 Semitone"
              >
                +1st
              </button>
              <button
                type="button"
                onClick={() => onTransposeNotes(activeSelectionTarget, -1)}
                className="px-2 py-1 rounded bg-white/5 hover:bg-white/15 text-slate-200 font-mono text-xs"
                title="Transpose Down 1 Semitone"
              >
                -1st
              </button>
              <button
                type="button"
                onClick={() => onNudgeNotes(activeSelectionTarget, 1)}
                className="px-2 py-1 rounded bg-white/5 hover:bg-white/15 text-slate-200 font-mono text-xs"
                title="Nudge Right 1 Step"
              >
                Nudge &rarr;
              </button>
              <button
                type="button"
                onClick={() => onClonePianoBarToAll(viewBar - 1)}
                className="px-2.5 py-1 rounded bg-white/5 hover:bg-white/15 text-slate-200 font-mono text-xs"
                title="Clone this 16-step bar across all bars in pattern"
              >
                <Copy className="w-3.5 h-3.5 inline mr-1" />
                Clone Bar
              </button>
              <button
                type="button"
                onClick={() => onClearPianoBar(viewBar - 1)}
                className="px-2.5 py-1 rounded bg-rose-950/40 hover:bg-rose-900/50 text-rose-300 font-mono text-xs"
                title="Clear notes in current bar"
              >
                <Trash2 className="w-3.5 h-3.5 inline mr-1" />
                Clear Bar
              </button>
            </div>
          </div>

          {/* Matrix Grid */}
          <div
            ref={matrixRef}
            onPointerDown={handlePointerDownMatrix}
            onPointerMove={handlePointerMoveMatrix}
            onPointerUp={handlePointerUpMatrix}
            onPointerLeave={handlePointerUpMatrix}
            className="relative flex-1 rounded-lg bg-[#0B0E14] border border-white/10 p-2 overflow-hidden cursor-crosshair select-none"
            style={{ minHeight: '380px' }}
          >
            {visibleNotes.map((midi, rowIdx) => {
              const black = isBlackKey(midi);
              return (
                <div
                  key={midi}
                  className="grid grid-cols-16 gap-[2px] mb-[2px]"
                  style={{ height: '22px' }}
                >
                  {Array.from({ length: 16 }, (_, colIdx) => {
                    const localStep = colIdx;
                    const globalStep = barOffset + colIdx;
                    const note = noteCoveringCell(globalStep, midi);
                    const isStart = note ? note.step === globalStep : false;
                    const isNoteSelected = note ? validSelectedIds.includes(note.id) : false;
                    const isPlayhead = isPlaying && currentStep === globalStep;
                    const beatGroup = Math.floor(localStep / 4) % 2 === 0;
                    const isBeatStart = localStep % 4 === 0;
                    const isAccentNote = note ? note.velocity >= 118 : false;

                    return (
                      <div
                        key={globalStep}
                        className={`h-5 rounded-[3px] border transition-colors ${
                          note
                            ? isNoteSelected
                              ? 'border-white shadow-md'
                              : isPlayhead
                              ? 'border-white'
                              : isStart
                              ? 'border-white/80'
                              : 'border-white/30'
                            : isPlayhead
                            ? 'border'
                            : black
                            ? 'bg-[#0F131B] border-white/[0.03]'
                            : beatGroup
                            ? 'bg-[#191F2B] border-white/[0.04]'
                            : 'bg-[#141923] border-white/[0.04]'
                        }`}
                        style={
                          note
                            ? isNoteSelected
                              ? {
                                  backgroundColor: theme.secondary,
                                  borderColor: '#ffffff',
                                  boxShadow: `0 0 10px ${theme.secondary}AA`,
                                }
                              : isPlayhead
                              ? {
                                  backgroundColor: theme.accent,
                                  borderColor: '#ffffff',
                                  boxShadow: `0 0 8px ${theme.accent}AA`,
                                }
                              : isAccentNote
                              ? {
                                  backgroundColor: isStart ? theme.gridAccent : `${theme.gridAccent}B8`,
                                  borderColor: '#FFFFFFAA',
                                  boxShadow: isStart ? `0 0 7px ${theme.gridAccent}66` : undefined,
                                }
                              : isStart
                              ? {
                                  backgroundColor: theme.primary,
                                  borderColor: theme.accent,
                                }
                              : {
                                  backgroundColor: `${theme.secondary}A8`,
                                  borderColor: `${theme.primary}66`,
                                }
                            : isPlayhead
                            ? {
                                backgroundColor: `${theme.gridAccent}38`,
                                borderColor: `${theme.gridAccent}99`,
                              }
                            : isBeatStart
                            ? { borderLeftColor: `${theme.gridAccent}52` }
                            : undefined
                        }
                      />
                    );
                  })}
                </div>
              );
            })}

            {/* Glowing Selection Marquee */}
            {lassoBox && (
              <div
                style={{
                  left: `${Math.min(lassoBox.startX, lassoBox.currX)}px`,
                  top: `${Math.min(lassoBox.startY, lassoBox.currY)}px`,
                  width: `${Math.max(2, Math.abs(lassoBox.currX - lassoBox.startX))}px`,
                  height: `${Math.max(2, Math.abs(lassoBox.currY - lassoBox.startY))}px`,
                  borderColor: theme.secondary,
                  backgroundColor: `${theme.secondary}26`,
                }}
                className="absolute pointer-events-none border-2 rounded-sm z-20"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
