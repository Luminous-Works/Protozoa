import React from 'react';

export const SignalFlowDiagram: React.FC = () => (
  <div className="rounded-xl bg-[#090C11] border border-white/10 p-4 space-y-2">
    <div className="font-mono text-xs font-bold text-[var(--theme-secondary)]">
      FIGURE 1.1 · PER-VOICE FLOAT32 SIGNAL ARCHITECTURE (8-VOICE POLYPHONY)
    </div>
    <svg viewBox="0 0 760 195" className="w-full h-auto" role="img" aria-label="Protozoa Signal Flow Diagram">
      <g stroke="var(--theme-secondary)" strokeWidth="2.2" fill="none">
        <line x1="125" y1="62" x2="152" y2="62" />
        <line x1="282" y1="62" x2="308" y2="62" />
        <line x1="458" y1="62" x2="484" y2="62" />
        <line x1="600" y1="62" x2="628" y2="62" />
        <line x1="383" y1="128" x2="383" y2="96" stroke="var(--theme-accent)" strokeDasharray="4 3" />
        <line x1="542" y1="128" x2="542" y2="96" stroke="#F97316" strokeDasharray="4 3" />
        <line x1="217" y1="128" x2="217" y2="96" stroke="var(--theme-primary)" strokeDasharray="4 3" />
      </g>

      <rect x="10" y="30" width="115" height="64" rx="8" fill="#171C26" stroke="var(--theme-primary)" strokeWidth="2" />
      <text x="67" y="54" textAnchor="middle" fill="var(--theme-primary)" fontSize="11" fontWeight="bold" fontFamily="JetBrains Mono">1. KEYZONE</text>
      <text x="67" y="72" textAnchor="middle" fill="#CBD5E1" fontSize="9.5" fontFamily="Public Sans">WAV / SF2 / SFZ</text>

      <rect x="152" y="30" width="130" height="64" rx="8" fill="#171C26" stroke="#F97316" strokeWidth="2" />
      <text x="217" y="54" textAnchor="middle" fill="#F97316" fontSize="11" fontWeight="bold" fontFamily="JetBrains Mono">2. 12-BIT DAC</text>
      <text x="217" y="72" textAnchor="middle" fill="#CBD5E1" fontSize="9.5" fontFamily="Public Sans">Clock + Companding</text>

      <rect x="308" y="30" width="150" height="64" rx="8" fill="var(--theme-lcd-card)" stroke="var(--theme-secondary)" strokeWidth="2" />
      <text x="383" y="54" textAnchor="middle" fill="var(--theme-secondary)" fontSize="11" fontWeight="bold" fontFamily="JetBrains Mono">3. SSM2044 ZDF</text>
      <text x="383" y="72" textAnchor="middle" fill="var(--theme-accent)" fontSize="9.5" fontFamily="Public Sans">4-Pole 24dB/Oct Filter</text>

      <rect x="484" y="30" width="116" height="64" rx="8" fill="#171C26" stroke="#38BDF8" strokeWidth="2" />
      <text x="542" y="54" textAnchor="middle" fill="#38BDF8" fontSize="11" fontWeight="bold" fontFamily="JetBrains Mono">4. AMP VCA</text>
      <text x="542" y="72" textAnchor="middle" fill="#CBD5E1" fontSize="9.5" fontFamily="Public Sans">Velocity &amp; Pan</text>

      <rect x="628" y="30" width="122" height="64" rx="8" fill="#171C26" stroke="#A855F7" strokeWidth="2" />
      <text x="689" y="54" textAnchor="middle" fill="#C084FC" fontSize="11" fontWeight="bold" fontFamily="JetBrains Mono">5. BBD BUS</text>
      <text x="689" y="72" textAnchor="middle" fill="#CBD5E1" fontSize="9.5" fontFamily="Public Sans">Stereo Chorus + Out</text>

      <rect x="152" y="128" width="130" height="44" rx="6" fill="#0D1420" stroke="var(--theme-primary)" strokeWidth="1.5" />
      <text x="217" y="147" textAnchor="middle" fill="var(--theme-primary)" fontSize="10" fontFamily="JetBrains Mono">Drop-Sample / Cubic</text>
      <text x="217" y="162" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="Public Sans">8–16 Bit + SSM Drive</text>

      <rect x="308" y="128" width="150" height="44" rx="6" fill="#0D1420" stroke="#38BDF8" strokeWidth="1.5" />
      <text x="383" y="147" textAnchor="middle" fill="#7DD3FC" fontSize="10" fontFamily="JetBrains Mono">Filter Env + LFO + Strip</text>
      <text x="383" y="162" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="Public Sans">Bipolar Depth + KTrack</text>

      <rect x="484" y="128" width="116" height="44" rx="6" fill="#0D1420" stroke="#F97316" strokeWidth="1.5" />
      <text x="542" y="147" textAnchor="middle" fill="#FDBA74" fontSize="10" fontFamily="JetBrains Mono">Amp ADSR Env</text>
      <text x="542" y="162" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="Public Sans">Series VCA Contour</text>
    </svg>
  </div>
);

export const NyquistDropSampleDiagram: React.FC = () => (
  <div className="rounded-xl bg-[#090C11] border border-white/10 p-4 space-y-2">
    <div className="font-mono text-xs font-bold text-[var(--theme-primary)]">
      FIGURE 1.2 · DROP-SAMPLE STAIR-STEP (ZOH) VS. 4-POINT CUBIC INTERPOLATION
    </div>
    <svg viewBox="0 0 720 165" className="w-full h-auto" role="img" aria-label="Drop-Sample vs Cubic Interpolation Diagram">
      <line x1="40" y1="85" x2="340" y2="85" stroke="#334155" strokeWidth="1" />
      <line x1="380" y1="85" x2="680" y2="85" stroke="#334155" strokeWidth="1" />

      {/* Left: Drop-sample */}
      <text x="190" y="20" textAnchor="middle" fill="var(--theme-primary)" fontSize="11" fontWeight="bold" fontFamily="JetBrains Mono">DROP-SAMPLE (ZERO-ORDER HOLD)</text>
      <path d="M 55 85 L 55 45 L 95 45 L 95 32 L 135 32 L 135 64 L 175 64 L 175 112 L 215 112 L 215 130 L 255 130 L 255 96 L 295 96 L 295 62 L 330 62" fill="none" stroke="var(--theme-primary)" strokeWidth="2.4" />
      <text x="190" y="152" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="Public Sans">Holds last sample value across pitch steps &rarr; gritty aliasing crunch</text>

      {/* Right: 4-pt Cubic */}
      <text x="530" y="20" textAnchor="middle" fill="var(--theme-secondary)" fontSize="11" fontWeight="bold" fontFamily="JetBrains Mono">4-POINT CUBIC HERMITE</text>
      <path d="M 395 85 C 425 25, 470 25, 515 72 C 555 120, 600 140, 645 85 C 658 68, 668 62, 675 62" fill="none" stroke="var(--theme-secondary)" strokeWidth="2.4" />
      <text x="530" y="152" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="Public Sans">Fits smooth 4-point spline between reads &rarr; clean pitched strings &amp; choir</text>
    </svg>
  </div>
);

export const HardwareMappingDiagram: React.FC = () => (
  <div className="rounded-xl bg-[#090C11] border border-white/10 p-4 space-y-2">
    <div className="font-mono text-xs font-bold text-[var(--theme-secondary)]">
      FIGURE 2.1 · AKAI MPC HARDWARE CONTROL BUS ROUTING (Q-LINKS vs. TOUCHSCREEN vs. RIBBON)
    </div>
    <svg viewBox="0 0 740 180" className="w-full h-auto" role="img" aria-label="MPC Q-Link and Touchscreen Routing Diagram">
      <rect x="16" y="24" width="210" height="132" rx="8" fill="#171C26" stroke="var(--theme-primary)" strokeWidth="2" />
      <text x="121" y="48" textAnchor="middle" fill="var(--theme-primary)" fontSize="11" fontWeight="bold" fontFamily="JetBrains Mono">4 ROTARY Q-LINKS</text>
      <text x="121" y="68" textAnchor="middle" fill="#CBD5E1" fontSize="9.5" fontFamily="Public Sans">Banks 1–4 = 16 Continuous</text>
      <text x="121" y="84" textAnchor="middle" fill="#CBD5E1" fontSize="9.5" fontFamily="Public Sans">Params (P00–P15)</text>
      <rect x="34" y="102" width="174" height="36" rx="4" fill="var(--theme-lcd-card)" stroke="var(--theme-secondary)" strokeWidth="1" />
      <text x="121" y="124" textAnchor="middle" fill="var(--theme-secondary)" fontSize="10" fontFamily="JetBrains Mono">Q-Links.json</text>

      <rect x="264" y="24" width="210" height="132" rx="8" fill="#171C26" stroke="#38BDF8" strokeWidth="2" />
      <text x="369" y="48" textAnchor="middle" fill="#38BDF8" fontSize="11" fontWeight="bold" fontFamily="JetBrains Mono">7&quot; TOUCHSCREEN UI</text>
      <text x="369" y="68" textAnchor="middle" fill="#CBD5E1" fontSize="9.5" fontFamily="Public Sans">Switches (Drop/Loop/Rev)</text>
      <text x="369" y="84" textAnchor="middle" fill="#CBD5E1" fontSize="9.5" fontFamily="Public Sans">+ Trim/Pad/Choke (P16–P26)</text>
      <rect x="282" y="102" width="174" height="36" rx="4" fill="var(--theme-lcd-card)" stroke="#38BDF8" strokeWidth="1" />
      <text x="369" y="124" textAnchor="middle" fill="#7DD3FC" fontSize="10" fontFamily="JetBrains Mono">TUI.json</text>

      <rect x="512" y="24" width="212" height="132" rx="8" fill="var(--theme-lcd-card)" stroke="var(--theme-secondary)" strokeWidth="2" />
      <text x="618" y="48" textAnchor="middle" fill="var(--theme-secondary)" fontSize="11" fontWeight="bold" fontFamily="JetBrains Mono">MPC TOUCH RIBBON</text>
      <text x="618" y="68" textAnchor="middle" fill="var(--theme-text-primary)" fontSize="9.5" fontFamily="Public Sans">Beat-Synced Repeat Rate</text>
      <text x="618" y="84" textAnchor="middle" fill="var(--theme-text-primary)" fontSize="9.5" fontFamily="Public Sans">(P27) + Stutter Depth (P28)</text>
      <rect x="530" y="102" width="176" height="36" rx="4" fill="#090C11" stroke="var(--theme-primary)" strokeWidth="1" />
      <text x="618" y="124" textAnchor="middle" fill="var(--theme-primary)" fontSize="10" fontFamily="JetBrains Mono">Ribbon / FX Assign</text>
    </svg>
  </div>
);

export const FilterSpectrumDiagram: React.FC = () => (
  <div className="rounded-xl bg-[#090C11] border border-white/10 p-4 space-y-2">
    <div className="font-mono text-xs font-bold text-[var(--theme-secondary)]">
      FIGURE 3.1 · HARMONIC PARTIALS &amp; 2-POLE (12 dB/OCT) VS. 4-POLE SSM2044 (24 dB/OCT)
    </div>
    <svg viewBox="0 0 720 185" className="w-full h-auto" role="img" aria-label="Filter Poles and Resonance Diagram">
      <line x1="50" y1="150" x2="680" y2="150" stroke="#334155" strokeWidth="1" />
      <line x1="50" y1="20" x2="50" y2="150" stroke="#334155" strokeWidth="1" />
      <line x1="320" y1="25" x2="320" y2="150" stroke="var(--theme-primary)" strokeDasharray="4 4" strokeWidth="1.2" />
      <text x="320" y="18" textAnchor="middle" fill="var(--theme-primary)" fontSize="10" fontFamily="JetBrains Mono">CUTOFF FREQ (Fc)</text>

      {/* Harmonic vertical overtone bars */}
      {[75, 105, 135, 165, 195, 225, 255, 285, 315, 345, 375, 405, 435, 465].map((x, idx) => {
        const h = idx < 9 ? 55 - idx * 4 : Math.max(4, 24 - (idx - 8) * 4);
        return (
          <line
            key={x}
            x1={x}
            y1={150}
            x2={x}
            y2={150 - h}
            stroke={idx < 9 ? '#38BDF8' : '#475569'}
            strokeWidth="3"
            opacity="0.45"
          />
        );
      })}

      {/* 2-Pole gentle curve */}
      <path d="M 55 85 L 285 85 Q 325 85 370 105 L 570 148" fill="none" stroke="#94A3B8" strokeWidth="2" strokeDasharray="5 4" />
      <text x="520" y="128" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono">2-Pole (12 dB/oct)</text>

      {/* 4-Pole steep curve with Q peak */}
      <path d="M 55 85 L 270 85 Q 305 85 320 35 Q 335 85 355 112 L 420 148" fill="none" stroke="var(--theme-secondary)" strokeWidth="2.8" />
      <text x="342" y="34" fill="var(--theme-secondary)" fontSize="10" fontWeight="bold" fontFamily="JetBrains Mono">Resonance Peak (Q)</text>
      <text x="435" y="143" fill="var(--theme-secondary)" fontSize="10" fontFamily="JetBrains Mono">4-Pole (24 dB/oct)</text>

      <text x="65" y="168" fill="#64748B" fontSize="10" fontFamily="JetBrains Mono">40 Hz</text>
      <text x="320" y="168" textAnchor="middle" fill="var(--theme-primary)" fontSize="10" fontFamily="JetBrains Mono">Fc (e.g. 900 Hz)</text>
      <text x="650" y="168" textAnchor="end" fill="#64748B" fontSize="10" fontFamily="JetBrains Mono">18 kHz</text>
    </svg>
  </div>
);

export const EnvelopeContoursDiagram: React.FC = () => (
  <div className="rounded-xl bg-[#090C11] border border-white/10 p-4 space-y-2">
    <div className="font-mono text-xs font-bold text-[var(--theme-primary)]">
      FIGURE 4.1 · INSTRUMENT VOLUME CONTOURS &amp; BIPOLAR FILTER ENVELOPE MODULATION
    </div>
    <svg viewBox="0 0 740 175" className="w-full h-auto" role="img" aria-label="Envelope Contours and Bipolar Filter Modulation">
      {/* Left: Classic Volume Shapes */}
      <text x="165" y="20" textAnchor="middle" fill="var(--theme-secondary)" fontSize="10.5" fontWeight="bold" fontFamily="JetBrains Mono">4 VOLUME CONTOUR ARCHETYPES</text>
      {/* Perc */}
      <path d="M 25 78 L 28 36 Q 42 62, 85 78" fill="none" stroke="var(--theme-primary)" strokeWidth="2" />
      <text x="55" y="94" textAnchor="middle" fill="#CBD5E1" fontSize="9" fontFamily="JetBrains Mono">Percussion</text>
      {/* Piano */}
      <path d="M 105 78 L 108 36 Q 125 46, 155 56 L 170 78" fill="none" stroke="var(--theme-secondary)" strokeWidth="2" />
      <text x="138" y="94" textAnchor="middle" fill="#CBD5E1" fontSize="9" fontFamily="JetBrains Mono">Piano/Pluck</text>
      {/* Organ */}
      <path d="M 185 78 L 188 38 L 240 38 L 245 78" fill="none" stroke="#38BDF8" strokeWidth="2" />
      <text x="215" y="94" textAnchor="middle" fill="#CBD5E1" fontSize="9" fontFamily="JetBrains Mono">Organ Gate</text>
      {/* Choir/Strings */}
      <path d="M 262 78 Q 282 40, 305 38 L 328 38 Q 345 55, 360 78" fill="none" stroke="#C084FC" strokeWidth="2" />
      <text x="310" y="94" textAnchor="middle" fill="#CBD5E1" fontSize="9" fontFamily="JetBrains Mono">Choir/Strings</text>

      {/* Right: Bipolar Filter Envelope */}
      <line x1="400" y1="88" x2="720" y2="88" stroke="#475569" strokeDasharray="3 3" strokeWidth="1" />
      <text x="560" y="20" textAnchor="middle" fill="var(--theme-primary)" fontSize="10.5" fontWeight="bold" fontFamily="JetBrains Mono">BIPOLAR FILTER ENVELOPE (P06 ENV)</text>
      <text x="410" y="84" fill="#94A3B8" fontSize="9" fontFamily="JetBrains Mono">Fc Base (0%)</text>
      {/* Positive */}
      <path d="M 460 88 L 485 34 Q 535 58, 600 84" fill="none" stroke="var(--theme-secondary)" strokeWidth="2.4" />
      <text x="545" y="42" fill="var(--theme-secondary)" fontSize="9.5" fontFamily="JetBrains Mono">+ENV (Snap Bright)</text>
      {/* Negative */}
      <path d="M 460 88 L 485 142 Q 535 118, 600 92" fill="none" stroke="#F97316" strokeWidth="2.4" />
      <text x="545" y="148" fill="#F97316" fontSize="9.5" fontFamily="JetBrains Mono">-ENV (Duck &amp; Swell)</text>
      <text x="190" y="146" textAnchor="middle" fill="var(--theme-accent)" fontSize="9.5" fontFamily="Public Sans">Series VCA Rule: Amp Release must exceed Filter Decay!</text>
    </svg>
  </div>
);
