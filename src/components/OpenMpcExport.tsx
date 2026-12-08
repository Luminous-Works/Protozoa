import React, { useMemo, useState } from 'react';
import { Download, CheckCircle2, FileCode2, Cpu, ShieldCheck, Copy, Check } from 'lucide-react';
import JSZip from 'jszip';
import { ShellTheme, SynthParams } from '../types/proteus';
import { generateOpenMpcArtifacts } from '../openmpc/templates';
import { getThemeConfig } from '../utils/themeHelper';

interface OpenMpcExportProps {
  params: SynthParams;
  shellTheme?: ShellTheme;
}

export const OpenMpcExport: React.FC<OpenMpcExportProps> = ({ params, shellTheme = 'proteus-yellow' }) => {
  const artifacts = useMemo(() => generateOpenMpcArtifacts(params), [params]);
  const [selectedFile, setSelectedFile] = useState(artifacts[0].path);
  const [exporting, setExporting] = useState(false);
  const [copied, setCopied] = useState(false);

  const theme = getThemeConfig(shellTheme);

  const currentArtifact = artifacts.find((a) => a.path === selectedFile) ?? artifacts[0];

  const handleDownloadZip = async () => {
    setExporting(true);
    try {
      const zip = new JSZip();
      for (const file of artifacts) {
        zip.file(file.path, file.content);
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'protozoa-open-mpc-v1.0.0.zip';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(currentArtifact.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const voices = 8;
  const resampleCost = params.resampleMode === 'drop-sample' ? 0.24 : 0.42;
  const filterCost = 0.56;
  const gritAndChorusCost = 0.28;
  const totalEstimatedMs = Number((resampleCost + filterCost + gritAndChorusCost).toFixed(2));
  const headroomPct = Math.round(((2.9 - totalEstimatedMs) / 2.9) * 100);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 rounded-xl bg-[#F4F3EF] text-[#17191C] border border-black/15 p-5 flex flex-col justify-between">
          <div>
            <div className={`rounded-lg ${theme.shellClass} p-3 border border-black/30 mb-4 shadow-inner`}>
              <div className="flex items-center justify-between text-[10px] font-mono font-bold mb-2" style={{ color: theme.faceplateText }}>
                <span>PROTOZOA · LUMINA.AEROSPACE</span>
                <span>PR84</span>
              </div>
              <div className={`rounded px-2.5 py-2 flex items-center justify-between font-mono text-[11px]`} style={{ backgroundColor: theme.bgLcdCard, color: theme.secondary }}>
                <span>kit:E-II Boom 84</span>
                <span>CUT {(params.cutoffHz / 1000).toFixed(1)}k</span>
              </div>
              <div className="mt-2.5 grid grid-cols-4 gap-2">
                {['CUTOFF', 'RESO', 'CLOCK', 'BITS'].map((k) => (
                  <div key={k} className="bg-black/15 rounded py-1.5 text-center">
                    <div className="w-5 h-5 mx-auto rounded-full bg-[#14171D] border border-black flex items-center justify-center">
                      <div className="w-0.5 h-2 -translate-y-1" style={{ backgroundColor: theme.secondary }} />
                    </div>
                    <div className="text-[9px] font-bold mt-0.5" style={{ color: theme.faceplateMutedText }}>{k}</div>
                  </div>
                ))}
              </div>
            </div>

            <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#111317]">
              PROTOZOA
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">by Lumina.Aerospace LLC</p>

            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold">
                <span className="bg-[#111317] text-white px-2 py-0.5 rounded">GEN1</span>
                <span className="bg-[#111317] text-white px-2 py-0.5 rounded">GEN2</span>
                <span className="border border-slate-300 text-slate-600 px-2 py-0.5 rounded">
                  OS 3.10.1+
                </span>
              </div>
              <span className="bg-[#111317] text-white font-mono text-[11px] font-bold px-2 py-0.5 rounded">
                v1.0.0
              </span>
            </div>

            <div className="mt-3 text-xs text-slate-600 font-medium">
              OPEN MPC ARMv7 · VST3 CMake · MIT · SSM2044 · SFZ / SF2 · TOUCH RIBBON
            </div>

            <p className="mt-3 text-sm text-slate-800 leading-relaxed">
              8-voice Emulator II / Emax sampler &amp; 4-pole SSM2044 ZDF synth with 6 Lumina Spectrum skins, 16 Q-Links, Touch Strip Note-Repeat, native ISO/SFZ/SF2 unpacking (exportable to MPC-ready 16-bit WAV ZIPs for <code>/MPC Documents/Samples/Protozoa</code>), and both Open MPC + VST3 JUCE CMake build files.
            </p>
          </div>

          <div className="mt-5 pt-4 border-t border-black/10 flex items-center gap-2.5">
            <button
              type="button"
              disabled={exporting}
              onClick={handleDownloadZip}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-xs font-bold tracking-wide transition-opacity hover:opacity-90 whitespace-nowrap"
              style={{ backgroundColor: theme.primary, color: theme.onPrimaryText }}
            >
              <Download className="w-4 h-4" />
              {exporting ? 'PACKAGING ZIP...' : 'DOWNLOAD SOURCE & SKIN'}
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl bg-[#131720] border border-white/10 p-5 flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-slate-100">
                ARMv7 Standalone 2.9 ms CPU Budget
              </h3>
              <span className="font-mono text-xs font-bold tabular-nums" style={{ color: theme.secondary }}>
                {totalEstimatedMs} ms / 2.90 ms ({headroomPct}% headroom)
              </span>
            </div>
            <p className="text-sm text-slate-400 mt-1">
              Engineered specifically for standalone Akai MPC Gen1/Gen2 (32-bit ARMv7 NEON) using single-precision float DSP and block-rate filter coefficient calculation.
            </p>

            <div className="mt-4 space-y-2">
              <div className="h-4 w-full rounded-full bg-[#0B0D11] overflow-hidden flex border border-white/10">
                <div
                  style={{ width: `${(resampleCost / 2.9) * 100}%`, backgroundColor: theme.primary }}
                  title={`Resampler (${resampleCost} ms)`}
                />
                <div
                  style={{ width: `${(filterCost / 2.9) * 100}%`, backgroundColor: theme.secondary }}
                  title={`4-Pole SSM2044 ZDF (${filterCost} ms)`}
                />
                <div
                  style={{ width: `${(gritAndChorusCost / 2.9) * 100}%` }}
                  className="bg-sky-400"
                  title={`12-Bit Compand & Chorus (${gritAndChorusCost} ms)`}
                />
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 font-mono tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: theme.primary }} />
                  {voices}-Voice {params.resampleMode}: {resampleCost} ms
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: theme.secondary }} />
                  4-Pole ZDF Filter: {filterCost} ms
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-sky-400" />
                  Compand &amp; Chorus: {gritAndChorusCost} ms
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="rounded-lg bg-[#0B0D11] border border-white/10 p-3.5 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold" style={{ color: theme.secondary }}>
                <Cpu className="w-4 h-4" />
                ARMv7 NEON Float32 Pipeline
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Uses 32-bit float throughout <code className="text-slate-200">SSM2044State</code> and fast Pade <code className="text-slate-200">fastTan()</code> once per block—never calling <code className="text-slate-200">std::tan()</code> inside the sample loop.
              </p>
            </div>

            <div className="rounded-lg bg-[#0B0D11] border border-white/10 p-3.5 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold" style={{ color: theme.primary }}>
                <ShieldCheck className="w-4 h-4" />
                Open MPC Licensing &amp; UID Rules
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Fixed UID <code className="text-slate-200">PR84</code> and <code className="text-slate-200">protozoa_mpc.so</code> filename so MPC saves never break. Zero copyrighted E-mu ROMs bundled.
              </p>
            </div>
          </div>

          <div className="rounded-lg bg-[#0B0D11] border border-white/10 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-300">
            <span>tools/build_port.sh vst.json &amp;&amp; python3 tools/studio.py preview layout.conf</span>
            <span className="inline-flex items-center gap-1" style={{ color: theme.secondary }}>
              <CheckCircle2 className="w-3.5 h-3.5" />
              Ready for Open MPC
            </span>
          </div>
        </div>
      </div>

      <div className="rounded-xl bg-[#131720] border border-white/10 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-white/10 bg-[#0E1118]">
          <div className="flex items-center gap-2 overflow-x-auto">
            {artifacts.map((file) => (
              <button
                key={file.path}
                type="button"
                onClick={() => setSelectedFile(file.path)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-mono text-xs transition-colors whitespace-nowrap shrink-0 ${
                  selectedFile === file.path
                    ? 'border'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
                }`}
                style={
                  selectedFile === file.path
                    ? { backgroundColor: theme.bgLcdCard, color: theme.secondary, borderColor: `${theme.secondary}66` }
                    : undefined
                }
              >
                <FileCode2 className="w-3.5 h-3.5" />
                {file.path}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/5 hover:bg-white/10 text-xs font-medium text-slate-200 whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5" style={{ color: theme.secondary }} /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy File'}
          </button>
        </div>

        <div className="px-4 py-2 bg-[#0B0D11] border-b border-white/5 text-xs text-slate-400">
          {currentArtifact.description}
        </div>

        <pre className="p-4 overflow-x-auto max-h-[420px] font-mono text-xs leading-relaxed text-slate-200 bg-[#090B0F]">
          <code>{currentArtifact.content}</code>
        </pre>
      </div>
    </div>
  );
};
