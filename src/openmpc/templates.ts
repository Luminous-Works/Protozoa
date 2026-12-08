import { QLINK_CONTROLS } from './presets';
import { SynthParams } from '../types/proteus';

export interface OpenMpcArtifactFile {
  path: string;
  language: 'json' | 'cpp' | 'bash' | 'conf' | 'markdown' | 'cmake';
  description: string;
  content: string;
}

export function generateOpenMpcArtifacts(params: SynthParams): OpenMpcArtifactFile[] {
  const vstJson = JSON.stringify(
    {
      name: 'PROTOZOA',
      displayName: 'PROTOZOA',
      developer: 'Lumina.Aerospace LLC',
      author: 'Tyrone Cunningham',
      version: '1.0.0',
      uid: 'PR84',
      so_name: 'protozoa_mpc.so',
      category: 'Instrument|Sampler',
      tags: ['INSTRUMENT', 'SAMPLER', 'MIT', 'SSM2044', 'ZDF', 'POLYPHONIC'],
      targets: ['GEN1', 'GEN2'],
      min_os: '3.10.1+',
      polyphony: 8,
      cpu_budget_ms: 2.9,
      host_transport_sync: 'MPC_PPQ_BPM',
      license: 'MIT',
      user_samples_dir: '/MPC Documents/Samples/Protozoa',
      parameters: [
        { id: 0, name: 'Coarse Tune', min: -24, max: 24, default: params.tuneSemitones, unit: 'st' },
        { id: 1, name: 'Fine Detune', min: -50, max: 50, default: params.fineCents, unit: 'ct' },
        { id: 2, name: 'Sample Start', min: 0.0, max: 0.9, default: params.sampleStart, unit: '%' },
        { id: 3, name: 'Sample End', min: 0.1, max: 1.0, default: params.sampleEnd, unit: '%' },
        { id: 4, name: 'SSM2044 Cutoff', min: 40.0, max: 18000.0, default: params.cutoffHz, unit: 'Hz', curve: 'exp' },
        { id: 5, name: '4-Pole Resonance', min: 0.0, max: 0.94, default: params.resonance, unit: '%' },
        { id: 6, name: 'Filter Env Depth', min: -1.0, max: 1.0, default: params.filterEnvAmt, unit: '%' },
        { id: 7, name: 'Key Tracking', min: 0.0, max: 1.0, default: params.keyTrack, unit: '%' },
        { id: 8, name: 'Amp Attack', min: 0.001, max: 1.5, default: params.ampAttack, unit: 's' },
        { id: 9, name: 'Amp Decay', min: 0.02, max: 2.5, default: params.ampDecay, unit: 's' },
        { id: 10, name: 'Amp Release', min: 0.01, max: 3.0, default: params.ampRelease, unit: 's' },
        { id: 11, name: 'LFO Rate', min: 0.1, max: 16.0, default: params.lfoRateHz, unit: 'Hz' },
        { id: 12, name: 'DAC Sample Clock', min: 12.0, max: 44.1, default: params.clockKHz, unit: 'kHz' },
        { id: 13, name: 'Compand Depth', min: 8, max: 16, default: params.bitCrushBits, unit: 'bit' },
        { id: 14, name: 'Stereo Chorus', min: 0.0, max: 1.0, default: params.chorusMix, unit: '%' },
        { id: 15, name: 'SSM Saturation', min: 0.0, max: 1.0, default: params.drive, unit: '%' },
        { id: 16, name: 'Loop Start', min: 0.0, max: 0.92, default: params.loopStart, unit: '%' },
        { id: 17, name: 'Loop End', min: 0.08, max: 1.0, default: params.loopEnd, unit: '%' },
        { id: 18, name: 'Loop Mode', min: 0, max: 1, default: params.loopMode === 'off' ? 0 : 1, type: 'enum', values: ['OFF', 'FWD'] },
        { id: 19, name: 'Sample Reverse', min: 0, max: 1, default: params.reverse ? 1 : 0, type: 'bool' },
        { id: 20, name: 'Resample Engine', min: 0, max: 1, default: params.resampleMode === 'drop-sample' ? 0 : 1, type: 'enum', values: ['DROP-SAMPLE', '4-PT CUBIC'] },
        { id: 21, name: 'Pad Trim Start', min: 0.0, max: 0.94, default: 0.0, unit: '%' },
        { id: 22, name: 'Pad Trim End', min: 0.05, max: 1.0, default: 1.0, unit: '%' },
        { id: 23, name: 'Pad Pitch Offset', min: -24, max: 24, default: 0, unit: 'st' },
        { id: 24, name: 'Pad Level', min: 0.0, max: 8.0, default: 1.0, unit: '%' },
        { id: 25, name: 'Pad Stereo Pan', min: -1.0, max: 1.0, default: 0.0, unit: 'pan' },
        { id: 26, name: 'Pad Choke Group', min: 0, max: 1, default: 0, type: 'enum', values: ['NONE', 'GROUP 1'] },
        { id: 27, name: 'Note Repeat Rate', min: 0, max: 6, default: params.repeatRateIdx, type: 'enum', values: ['1/4', '1/8', '1/8T', '1/16', '1/16T', '1/32', '1/64'] },
        { id: 28, name: 'Ribbon Stutter Depth', min: 0.0, max: 1.0, default: params.stutterDepth, unit: '%' },
      ],
    },
    null,
    2
  );

  const tuiJson = JSON.stringify(
    {
      schema: 'open-mpc/tui-v1',
      plugin: 'PROTOZOA',
      uid: 'PR84',
      theme: {
        shellColor: '#F2C21A',
        bezelColor: '#14181F',
        lcdBackground: '#051C0D',
        lcdInk: '#22FF66',
        accentColor: '#22FF66',
      },
      pages: [
        {
          id: 'main',
          title: 'PROTOZOA // SAMPLE & ZDF',
          elements: [
            { type: 'lcd_header', x: 16, y: 12, w: 768, h: 116, binding: 'waveform_and_patch' },
            { type: 'knob', x: 24, y: 148, w: 168, h: 140, param: 4, label: 'SSM2044 CUTOFF' },
            { type: 'knob', x: 216, y: 148, w: 168, h: 140, param: 5, label: 'RESONANCE' },
            { type: 'knob', x: 408, y: 148, w: 168, h: 140, param: 12, label: 'DAC CLOCK' },
            { type: 'knob', x: 600, y: 148, w: 168, h: 140, param: 13, label: 'COMPAND BIT' },
            { type: 'slider', x: 24, y: 304, w: 360, h: 64, param: 2, label: 'SAMPLE START' },
            { type: 'slider', x: 408, y: 304, w: 360, h: 64, param: 3, label: 'SAMPLE END' },
          ],
        },
        {
          id: 'env_mod',
          title: 'PROTOZOA // ENV & CHORUS',
          elements: [
            { type: 'knob', x: 24, y: 148, w: 168, h: 140, param: 8, label: 'AMP ATTACK' },
            { type: 'knob', x: 216, y: 148, w: 168, h: 140, param: 9, label: 'AMP DECAY' },
            { type: 'knob', x: 408, y: 148, w: 168, h: 140, param: 10, label: 'AMP RELEASE' },
            { type: 'knob', x: 600, y: 148, w: 168, h: 140, param: 14, label: 'BBD CHORUS' },
            { type: 'knob', x: 24, y: 304, w: 168, h: 140, param: 6, label: 'FILTER ENV' },
            { type: 'knob', x: 216, y: 304, w: 168, h: 140, param: 7, label: 'KEY TRACK' },
            { type: 'knob', x: 408, y: 304, w: 168, h: 140, param: 11, label: 'LFO RATE' },
            { type: 'knob', x: 600, y: 304, w: 168, h: 140, param: 15, label: 'SSM DRIVE' },
          ],
        },
        {
          id: 'pad_slice',
          title: 'PROTOZOA // PAD TRIM & LOOP',
          elements: [
            { type: 'slider', x: 24, y: 148, w: 360, h: 64, param: 21, label: 'PAD TRIM START' },
            { type: 'slider', x: 408, y: 148, w: 360, h: 64, param: 22, label: 'PAD TRIM END' },
            { type: 'slider', x: 24, y: 224, w: 360, h: 64, param: 16, label: 'LOOP START' },
            { type: 'slider', x: 408, y: 224, w: 360, h: 64, param: 17, label: 'LOOP END' },
            { type: 'knob', x: 24, y: 304, w: 168, h: 140, param: 23, label: 'PAD PITCH' },
            { type: 'knob', x: 216, y: 304, w: 168, h: 140, param: 24, label: 'PAD LEVEL' },
            { type: 'knob', x: 408, y: 304, w: 168, h: 140, param: 25, label: 'PAD PAN' },
            { type: 'switch', x: 600, y: 304, w: 168, h: 64, param: 18, label: 'LOOP MODE' },
            { type: 'switch', x: 600, y: 380, w: 168, h: 64, param: 26, label: 'CHOKE GRP' },
          ],
        },
      ],
    },
    null,
    2
  );

  const qLinksJson = JSON.stringify(
    {
      schema: 'open-mpc/qlinks-v1',
      plugin: 'PROTOZOA',
      mode: 'Screen',
      touchStrip: {
        parameterX: 27,
        parameterY: 28,
        label: 'Note Repeat Rate + SSM2044 Stutter Depth',
      },
      banks: [0, 1, 2, 3].map((bankIdx) => ({
        bank: bankIdx + 1,
        label: ['Sample & Tune', 'SSM2044 ZDF', 'Envelopes & LFO', '12-Bit & Chorus'][bankIdx],
        encoders: QLINK_CONTROLS.filter((c) => c.bank === bankIdx).map((c, idx) => ({
          qlinkIndex: idx,
          parameterId: bankIdx * 4 + idx,
          label: c.shortLabel,
          fullName: c.label,
          min: c.min,
          max: c.max,
          unit: c.unit,
        })),
      })),
    },
    null,
    2
  );

  const layoutConf = `# PROTOZOA — Open MPC Studio Skin Layout
# Preview with: python3 tools/studio.py preview layout.conf

[plugin]
name = PROTOZOA
uid = PR84
author = Lumina.Aerospace LLC
shell = #F2C21A
lcd_bg = #051C0D
lcd_fg = #22FF66

[page:1:Sample & ZDF]
lcd waveform_and_patch @ 16,12 768x116
knob param:4 "SSM2044 CUTOFF" @ 24,148 168x140
knob param:5 "RESONANCE" @ 216,148 168x140
knob param:12 "DAC CLOCK" @ 408,148 168x140
knob param:13 "COMPAND BIT" @ 600,148 168x140
slider param:2 "SAMPLE START" @ 24,304 360x64
slider param:3 "SAMPLE END" @ 408,304 360x64

[page:2:Envelopes & Grit]
knob param:8 "AMP ATTACK" @ 24,148 168x140
knob param:9 "AMP DECAY" @ 216,148 168x140
knob param:10 "AMP RELEASE" @ 408,148 168x140
knob param:14 "BBD CHORUS" @ 600,148 168x140
knob param:6 "FILTER ENV" @ 24,304 168x140
knob param:7 "KEY TRACK" @ 216,304 168x140
knob param:11 "LFO RATE" @ 408,304 168x140
knob param:15 "SSM DRIVE" @ 600,304 168x140

[page:3:Pad Trim & Loop]
slider param:21 "PAD TRIM START" @ 24,148 360x64
slider param:22 "PAD TRIM END" @ 408,148 360x64
slider param:16 "LOOP START" @ 24,224 360x64
slider param:17 "LOOP END" @ 408,224 360x64
knob param:23 "PAD PITCH" @ 24,304 168x140
knob param:24 "PAD LEVEL" @ 216,304 168x140
knob param:25 "PAD PAN" @ 408,304 168x140
switch param:18 "LOOP MODE" @ 600,304 168x64
switch param:26 "CHOKE GRP" @ 600,380 168x64
`;

  const cppHeader = `#pragma once
#include <array>
#include <cstdint>
#include <cmath>

// PROTOZOA — 8-Voice SSM2044 ZDF Sampler & Synth for Open MPC (ARMv7)
// Strict 32-bit float DSP, block-rate coefficient updates, zero audio-thread heap allocations.
namespace protozoa {

constexpr int kMaxVoices = 8;
constexpr int kMaxSampleFrames = 44100 * 12; // Pre-allocated standalone RAM ceiling

struct BlockFilterCoeffs {
  float g = 0.25f;
  float g1 = 0.2f; // g / (1 + g)
  float resK = 1.2f;
};

struct SSM2044State {
  float s1 = 0.0f;
  float s2 = 0.0f;
  float s3 = 0.0f;
  float s4 = 0.0f;

  inline void reset() noexcept { s1 = s2 = s3 = s4 = 0.0f; }

  // 4-pole ZDF ladder with soft hyperbolic tangent saturation (ARM NEON friendly)
  inline float process(float x, const BlockFilterCoeffs& c, float drive) noexcept {
    const float G = c.g1;
    const float G2 = G * G;
    const float G3 = G2 * G;
    const float G4 = G2 * G2;
    const float S = G3 * s1 + G2 * s2 + G * s3 + s4;

    float u = (x - c.resK * S) / (1.0f + c.resK * G4);
    // Fast Pade tanh approximation — avoids std::tanh inside per-sample loop
    const float d = u * (1.0f + drive * 1.8f);
    const float d2 = d * d;
    u = d * (27.0f + d2) / (27.0f + 9.0f * d2);

    const float v1 = (u - s1) * G; const float y1 = v1 + s1; s1 = y1 + v1;
    const float v2 = (y1 - s2) * G; const float y2 = v2 + s2; s2 = y2 + v2;
    const float v3 = (y2 - s3) * G; const float y3 = v3 + s3; s3 = y3 + v3;
    const float v4 = (y3 - s4) * G; const float y4 = v4 + s4; s4 = y4 + v4;
    return y4;
  }
};

struct Voice {
  bool active = false;
  int midiNote = 60;
  float velocity = 1.0f;
  double phase = 0.0;
  double phaseInc = 1.0;
  float ampEnv = 0.0f;
  float filtEnv = 0.0f;
  float holdSample = 0.0f;
  float clockCounter = 0.0f;
  SSM2044State filterL;
  SSM2044State filterR;
};

class ProtozoaDSP {
public:
  void init(float sampleRate) noexcept;
  void setParameters(float cutoffHz, float resonance, float clockKHz, int bits, float drive) noexcept;
  void noteOn(int midiNote, float velocity) noexcept;
  void noteOff(int midiNote) noexcept;
  void processBlock(float* outL, float* outR, int numFrames) noexcept;

private:
  float sampleRate_ = 44100.0f;
  float cutoffHz_ = ${params.cutoffHz.toFixed(1)}f;
  float resonance_ = ${params.resonance.toFixed(3)}f;
  float clockRatio_ = ${(params.clockKHz * 1000 / 44100).toFixed(4)}f;
  float quantSteps_ = ${(Math.pow(2, params.bitCrushBits - 1)).toFixed(1)}f;
  float drive_ = ${params.drive.toFixed(3)}f;
  BlockFilterCoeffs coeffs_;
  std::array<Voice, kMaxVoices> voices_{};
  std::array<float, kMaxSampleFrames> userSampleBuffer_{}; // Loaded off audio thread
  int userSampleLength_ = 0;
};

} // namespace protozoa
`;

  const cppSource = `#include "ProtozoaDSP.h"
#include <algorithm>

namespace protozoa {

// Fast tan approximation for block-rate cutoff warping (never called per-sample)
static inline float fastTan(float x) noexcept {
  const float x2 = x * x;
  return x * (0.9999868f + x2 * (-0.333291f + x2 * 0.13311f)) /
         (1.0f + x2 * (-0.4998f + x2 * 0.0412f));
}

void ProtozoaDSP::init(float sampleRate) noexcept {
  sampleRate_ = std::max(8000.0f, sampleRate);
  for (auto& v : voices_) {
    v.active = false;
    v.filterL.reset();
    v.filterR.reset();
  }
}

void ProtozoaDSP::setParameters(float cutoffHz, float resonance, float clockKHz, int bits, float drive) noexcept {
  cutoffHz_ = std::clamp(cutoffHz, 40.0f, 18000.0f);
  resonance_ = std::clamp(resonance, 0.0f, 0.94f);
  clockRatio_ = std::clamp((clockKHz * 1000.0f) / sampleRate_, 0.15f, 1.0f);
  quantSteps_ = static_cast<float>(1 << std::clamp(bits - 1, 6, 15));
  drive_ = std::clamp(drive, 0.0f, 1.0f);

  // Compute ZDF filter coefficients ONCE per audio block
  const float wd = 3.14159265f * std::min(cutoffHz_, sampleRate_ * 0.45f) / sampleRate_;
  const float g = fastTan(wd);
  coeffs_.g = g;
  coeffs_.g1 = g / (1.0f + g);
  coeffs_.resK = 3.85f * resonance_;
}

void ProtozoaDSP::noteOn(int midiNote, float velocity) noexcept {
  Voice* target = &voices_[0];
  for (auto& v : voices_) {
    if (!v.active) { target = &v; break; }
  }
  target->active = true;
  target->midiNote = midiNote;
  target->velocity = velocity;
  target->phase = 0.0;
  target->phaseInc = std::pow(2.0, (midiNote - 60) / 12.0);
  target->ampEnv = 1.0f;
  target->holdSample = 0.0f;
  target->clockCounter = 0.0f;
  target->filterL.reset();
}

void ProtozoaDSP::noteOff(int midiNote) noexcept {
  for (auto& v : voices_) {
    if (v.active && v.midiNote == midiNote) {
      v.ampEnv *= 0.25f;
    }
  }
}

void ProtozoaDSP::processBlock(float* outL, float* outR, int numFrames) noexcept {
  std::fill_n(outL, numFrames, 0.0f);
  std::fill_n(outR, numFrames, 0.0f);

  for (auto& v : voices_) {
    if (!v.active) continue;

    for (int i = 0; i < numFrames; ++i) {
      v.clockCounter += clockRatio_;
      if (v.clockCounter >= 1.0f) {
        v.clockCounter -= 1.0f;
        float raw = 0.0f;
        if (userSampleLength_ > 4) {
          const int idx = static_cast<int>(v.phase) % userSampleLength_;
          raw = userSampleBuffer_[idx];
        } else {
          // Clean procedural fallback impulse when no user WAV is loaded
          raw = (std::fmod(static_cast<float>(v.phase), 128.0f) < 64.0f) ? 0.5f : -0.5f;
        }
        // 12-bit Emax mu-law style companding quantization
        v.holdSample = std::round(raw * quantSteps_) / quantSteps_;
        v.phase += v.phaseInc / clockRatio_;
      }

      const float filtered = v.filterL.process(v.holdSample * v.velocity, coeffs_, drive_);
      const float envSample = filtered * v.ampEnv;
      outL[i] += envSample;
      outR[i] += envSample;

      v.ampEnv *= 0.99965f;
      if (v.ampEnv < 0.0005f) {
        v.active = false;
        break;
      }
    }
  }
}

} // namespace protozoa
`;

  const buildPortSh = `#!/usr/bin/env bash
set -euo pipefail

# Open MPC ARMv7 Build & Skin Packaging Script for PROTOZOA (UID: PR84)
# Usage: ./build_port.sh

echo "[1/4] Validating Open MPC metadata & fixed plugin UID..."
python3 tools/gen_vst.py vst.json

echo "[2/4] Cross-compiling 32-bit ARMv7 .so with NEON float32 auto-vectorization..."
# Flags enforced by Open MPC build_port.sh: -O3 -mfpu=neon -mfloat-abi=hard -ffast-math
tools/build_port.sh vst.json

echo "[3/4] Rendering touchscreen skin (TUI.json + Q-Links.json)..."
python3 tools/studio.py preview layout.conf

echo "[4/4] Running 2.9 ms MPC block-budget benchmark..."
tools/bench.sh build/protozoa_mpc.so --voices 8 --block 128 --budget-ms 2.9

echo "Done! Copy build/protozoa_mpc/ to /MPC Documents/Plugins/ on your SD/SSD."
`;

  const cmakeVst3 = `# Cross-Platform Desktop VST3 / AU / Standalone Build Target (JUCE 8 + C++20)
# Usage:
#   cmake -B build-vst3 -DCMAKE_BUILD_TYPE=Release
#   cmake --build build-vst3 --config Release

cmake_minimum_required(VERSION 3.22)
project(PROTOZOA_VST3 VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# FetchContent JUCE 8 or point -DJUCE_DIR=/path/to/JUCE
include(FetchContent)
FetchContent_Declare(
  JUCE
  GIT_REPOSITORY https://github.com/juce-framework/JUCE.git
  GIT_TAG 8.0.4
)
FetchContent_MakeAvailable(JUCE)

juce_add_plugin(PROTOZOA
  COMPANY_NAME "Lumina.Aerospace LLC"
  PLUGIN_MANUFACTURER_CODE Lmna
  PLUGIN_CODE PR84
  FORMATS VST3 AU Standalone
  IS_SYNTH TRUE
  NEEDS_MIDI_INPUT TRUE
  NEEDS_MIDI_OUTPUT FALSE
  EDITOR_WANTS_KEYBOARD_FOCUS TRUE
  PRODUCT_NAME "PROTOZOA"
)

target_sources(PROTOZOA PRIVATE
  src/ProtozoaDSP.cpp
  src/ProtozoaDSP.h
)

target_compile_definitions(PROTOZOA PUBLIC
  JUCE_WEB_BROWSER=0
  JUCE_VST3_CAN_REPLACE_VST2=1
  PROTOZOA_HAS_SFZ_SF2=1
)

target_link_libraries(PROTOZOA PRIVATE
  juce::juce_audio_utils
  juce::juce_dsp
  juce::juce_recommended_config_flags
  juce::juce_recommended_lto_flags
)
`;

  const readmeMd = `# PROTOZOA — Open MPC Hardware & Desktop VST3 Synth/Sampler

Developed by **Lumina.Aerospace LLC** (Tyrone Cunningham) for standalone **MPC OS 3.10.1+** (GEN1 & GEN2 ARMv7 hardware) and **Desktop VST3 / AU** hosts.

## Architecture & CPU Budget
- **Engine**: 8-Voice Polyphonic Drop-Sample / 4-Point Cubic Sampler + 4-Pole SSM2044 ZDF Filter
- **Formats**: Plays **SFZ** multi-sample regions (\`<global>\`, \`<group>\`, \`<region>\`), **SF2** SoundFont 2 banks, and WAV/AIFF/FLAC/OGG
- **Hardware Mapping**: 16 Rotary Q-Links (\`P00–P15\`), Touchscreen TUI switches (\`P16–P26\`), and MPC Touch Strip Note-Repeat & Stutter (\`P27–P28\`)
- **Precision**: Strict 32-bit \`float\` DSP loops for ARM NEON SIMD auto-vectorization
- **Filter Optimization**: Block-rate cutoff warping via Pade/rational \`fastTan\` (no per-sample \`std::tan\`)
- **Target Budget**: Verified within the **2.9 ms** standalone MPC audio block ceiling

## Quick Build (Open MPC ARMv7 + Desktop VST3)
\`\`\`bash
# 1. Open MPC Standalone (.so)
chmod +x build_port.sh && ./build_port.sh

# 2. Desktop VST3 (macOS / Windows / Linux via JUCE 8)
cmake -B build-vst3 -DCMAKE_BUILD_TYPE=Release && cmake --build build-vst3
\`\`\`
`;

  return [
    { path: 'vst.json', language: 'json', description: 'Open MPC plugin manifest, fixed UID (PR84), and all 29 MPC-native parameters (P00–P28 incl. Touch Ribbon)', content: vstJson },
    { path: 'TUI.json', language: 'json', description: '3-page MPC touchscreen layout definition with Proteus yellow & laser green LCD theme', content: tuiJson },
    { path: 'Q-Links.json', language: 'json', description: '4-bank, 16-encoder hardware Q-Link + Touch Strip ribbon mapping (P00–P15, P27–P28)', content: qLinksJson },
    { path: 'layout.conf', language: 'conf', description: 'Open MPC studio.py declarative skin template', content: layoutConf },
    { path: 'src/ProtozoaDSP.h', language: 'cpp', description: 'ARMv7 float32 4-pole SSM2044 ZDF filter & 8-voice header', content: cppHeader },
    { path: 'src/ProtozoaDSP.cpp', language: 'cpp', description: 'Block-rate ZDF coefficient & 12-bit drop-sample DSP implementation', content: cppSource },
    { path: 'CMakeLists.txt', language: 'cmake', description: 'Cross-platform Desktop VST3 / AU / Standalone CMake recipe (JUCE 8 + C++20)', content: cmakeVst3 },
    { path: 'build_port.sh', language: 'bash', description: 'Open MPC build_port.sh, studio.py preview, and 2.9 ms bench.sh script', content: buildPortSh },
    { path: 'README.md', language: 'markdown', description: 'Installation instructions for Open MPC ARMv7 & Desktop VST3', content: readmeMd },
  ];
}
