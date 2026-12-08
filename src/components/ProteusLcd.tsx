import React, { useEffect, useRef } from 'react';
import { PadSlot, ShellTheme, SynthParams } from '../types/proteus';
import { protozoaEngine } from '../audio/proteusEngine';
import { getThemeConfig } from '../utils/themeHelper';

interface ProteusLcdProps {
  presetName: string;
  activePad: PadSlot;
  params: SynthParams;
  activeVoices: number;
  bpm: number;
  swing: number;
  isPlaying: boolean;
  lcdPage: 'waveform' | 'filter' | 'matrix';
  onChangeLcdPage: (page: 'waveform' | 'filter' | 'matrix') => void;
  midiConnectedName: string | null;
  shellTheme?: ShellTheme;
}

export const ProteusLcd: React.FC<ProteusLcdProps> = ({
  presetName,
  activePad,
  params,
  activeVoices,
  bpm,
  swing,
  isPlaying,
  lcdPage,
  onChangeLcdPage,
  midiConnectedName,
  shellTheme = 'proteus-yellow',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const theme = getThemeConfig(shellTheme);

  const primaryStroke = theme.accent;
  const primaryFill = theme.primary;
  const glowColor = `${theme.waveformGradient[1]}B8`;
  const centerLineColor = `${theme.primary}33`;
  const nyquistColor = `${theme.gridAccent}CC`;
  const [grad0, grad1, grad2] = theme.waveformGradient;

  useEffect(() => {
    let rafId = 0;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const timeData = new Uint8Array(256);

    const makeWaveStrokeGradient = (w: number, h: number) => {
      const g = ctx.createLinearGradient(0, 0, w, h * 0.4);
      g.addColorStop(0, grad0);
      g.addColorStop(0.5, grad1);
      g.addColorStop(1, grad2);
      return g;
    };

    const makeWaveFillGradient = (h: number) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, `${grad0}40`);
      g.addColorStop(0.5, `${grad1}18`);
      g.addColorStop(1, `${grad2}38`);
      return g;
    };

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Centerline
      ctx.strokeStyle = centerLineColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      if (lcdPage === 'waveform') {
        const analyser = protozoaEngine.getAnalyser();
        let hasLiveSignal = false;
        if (analyser) {
          analyser.getByteTimeDomainData(timeData);
          for (let i = 0; i < timeData.length; i++) {
            if (Math.abs(timeData[i] - 128) > 2) {
              hasLiveSignal = true;
              break;
            }
          }
        }

        const strokeGrad = makeWaveStrokeGradient(w, h);
        const fillGrad = makeWaveFillGradient(h);

        if (hasLiveSignal) {
          ctx.strokeStyle = strokeGrad;
          ctx.shadowColor = glowColor;
          ctx.shadowBlur = 5;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          for (let i = 0; i < timeData.length; i++) {
            const x = (i / (timeData.length - 1)) * w;
            const y = ((timeData[i] - 128) / 128) * (h * 0.42) + h / 2;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
          ctx.shadowBlur = 0;

          // Translucent gradient under-fill
          ctx.lineTo(w, h / 2);
          ctx.lineTo(0, h / 2);
          ctx.closePath();
          ctx.fillStyle = fillGrad;
          ctx.fill();
        } else if (activePad.buffer) {
          const data = activePad.buffer.getChannelData(0);
          const startIdx = Math.floor(Math.max(padStart(activePad, params), 0) * data.length);
          const endIdx = Math.floor(Math.min(padEnd(activePad, params), 1) * data.length);
          const span = Math.max(64, endIdx - startIdx);
          const step = Math.max(1, Math.floor(span / w));

          ctx.strokeStyle = strokeGrad;
          ctx.shadowColor = glowColor;
          ctx.shadowBlur = 4;
          ctx.lineWidth = 1.9;
          ctx.beginPath();

          let px = 0;
          for (let i = startIdx; i < endIdx; i += step) {
            const val = data[i];
            const py = h / 2 - val * (h * 0.42);
            if (px === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
            px++;
            if (px >= w) break;
          }
          ctx.stroke();
          ctx.shadowBlur = 0;

          ctx.lineTo(Math.min(w, px), h / 2);
          ctx.lineTo(0, h / 2);
          ctx.closePath();
          ctx.fillStyle = fillGrad;
          ctx.fill();
        } else {
          ctx.fillStyle = primaryFill;
          ctx.font = '11px "JetBrains Mono", monospace';
          ctx.fillText('NO AUDIO BUFFER LOADED IN P' + (activePad.id + 1), 16, h / 2 + 4);
        }
      } else if (lcdPage === 'filter') {
        const nyquistX = w * 0.72;
        ctx.strokeStyle = nyquistColor;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(nyquistX, 0);
        ctx.lineTo(nyquistX, h);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = theme.gridAccent;
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillText(`NYQUIST ${(params.clockKHz * 500).toFixed(0)}Hz`, nyquistX - 86, 16);

        ctx.strokeStyle = makeWaveStrokeGradient(w, h);
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = 5;
        ctx.lineWidth = 2.4;
        ctx.beginPath();

        const cutoffNorm = Math.min(1, params.cutoffHz / 18000);
        const peakX = cutoffNorm * w * 0.85;
        const resPeak = 1 + params.resonance * 3.5;

        for (let x = 0; x < w; x++) {
          const ratio = x / w;
          let y = h * 0.82;
          if (x < peakX) {
            y = h * 0.2 + (1 - ratio / Math.max(0.01, cutoffNorm)) * (h * 0.3);
          } else {
            const dist = (x - peakX) / w;
            y = h * 0.82 - Math.exp(-dist * 6 * resPeak) * (h * 0.5 * resPeak);
          }
          y = Math.max(8, Math.min(h - 8, y));
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
      } else if (lcdPage === 'matrix') {
        ctx.fillStyle = primaryFill;
        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillText(`MOD MATRIX · 4-POLE SSM2044 ZDF`, 14, 20);
        ctx.fillStyle = grad1;
        ctx.fillText(`AMP ATTACK: ${params.ampAttack.toFixed(3)}s | DECAY: ${params.ampDecay.toFixed(2)}s`, 14, 40);
        ctx.fillStyle = theme.gridAccent;
        ctx.fillText(`FILTER ENV AMT: ${(params.filterEnvAmt * 100).toFixed(0)}% | KEYTRK: ${(params.keyTrack * 100).toFixed(0)}%`, 14, 58);
        ctx.fillStyle = primaryStroke;
        ctx.fillText(`LFO RATE: ${params.lfoRateHz.toFixed(1)}Hz | DEPTH: ${(params.lfoDepth * 100).toFixed(0)}%`, 14, 76);
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [lcdPage, activePad, params, primaryStroke, primaryFill, glowColor, centerLineColor, nyquistColor, grad0, grad1, grad2, theme.gridAccent]);

  return (
    <div className={`rounded-xl ${theme.lcdClass} p-3.5 border ${theme.borderLcd} shadow-2xl relative overflow-hidden flex flex-col justify-between h-[164px]`}>
      <div className={`absolute inset-0 pointer-events-none opacity-40 ${theme.lcdGridClass}`} />

      {/* Top LCD Status Bar */}
      <div className="relative z-10 flex items-center justify-between text-[11px] font-mono tracking-wider border-b border-white/10 pb-1.5" style={{ color: theme.primary }}>
        <div className="flex items-center gap-2">
          <span className="font-extrabold px-1.5 py-0.5 rounded bg-black/40" style={{ color: theme.primary }}>
            P{activePad.id + 1}
          </span>
          <span className="font-bold truncate max-w-[180px]">{activePad.label}</span>
          <span className="text-[10px] opacity-75 hidden sm:inline">({activePad.category})</span>
        </div>

        <div className="flex items-center gap-3 tabular-nums">
          <span className="hidden md:inline text-[10px] opacity-80">
            {activePad.buffer ? `${Math.round(activePad.buffer.duration * 1000)} ms` : '0 ms'} · {Math.round(activePad.buffer?.sampleRate ?? 44100)} Hz
          </span>
          <span className="font-bold px-1.5 py-0.5 rounded bg-black/40" style={{ color: theme.primary }}>
            VOX {activeVoices}/8
          </span>
        </div>
      </div>

      {/* Center Waveform / Filter / Matrix Canvas Viewport */}
      <div className="relative z-10 flex-1 my-1.5 rounded bg-black/40 border border-white/5 overflow-hidden flex items-center justify-center">
        <canvas ref={canvasRef} width={540} height={82} className="w-full h-full object-fill block" />
      </div>

      {/* Bottom LCD Soft-Keys */}
      <div className="relative z-10 flex items-center justify-between gap-2 pt-1 border-t border-white/10 text-[11px] font-bold">
        <div className="flex items-center gap-1.5">
          {(
            [
              ['waveform', 'F1: WAVE'],
              ['filter', 'F2: SSM2044'],
              ['matrix', 'F3: ENV/ADSR'],
            ] as const
          ).map(([pageKey, label]) => (
            <button
              key={pageKey}
              type="button"
              onClick={() => onChangeLcdPage(pageKey)}
              className={`px-2 py-0.5 rounded-[3px] transition-colors whitespace-nowrap ${
                lcdPage === pageKey
                  ? 'bg-black/60 font-extrabold shadow'
                  : 'bg-black/20 hover:bg-black/40 opacity-80 hover:opacity-100'
              }`}
              style={{
                color: lcdPage === pageKey ? theme.accent : theme.primary,
                borderColor: lcdPage === pageKey ? theme.accent : 'transparent',
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="text-[10px] opacity-85 truncate" style={{ color: theme.accent }}>
          SRC: {activePad.sourceName.toUpperCase()}
        </span>
      </div>
    </div>
  );
};

function padStart(pad: PadSlot, params: SynthParams): number {
  return Math.max(pad.trimStart, params.sampleStart);
}

function padEnd(pad: PadSlot, params: SynthParams): number {
  return Math.min(pad.trimEnd, params.sampleEnd);
}
