'use client';

import React, { useState } from 'react';

interface FieldPreset {
  id: string;
  name: string;
  ground: string;
  ink: string;
  cell1: { label: string; value: string; desc: string };
  cell2: { label: string; value: string; desc: string };
  cell3: { label: string; value: string; desc: string };
}

const PRESETS: FieldPreset[] = [
  {
    id: 'studio-video',
    name: 'STUDIO // VIDEO',
    ground: 'var(--color-ground)',
    ink: 'var(--color-ink)',
    cell1: { label: 'VIDEO CADENCE', value: '60.0 FPS', desc: 'Hardware-synced Remotion video compositor' },
    cell2: { label: 'TIMECODE PHASE', value: '< 16.6 ms', desc: 'LRC sub-syllabic frame margin' },
    cell3: { label: 'OUTPUT MATRIX', value: '16:9 & 9:16', desc: 'YouTube & Spotify Canvas dual-render' },
  },
  {
    id: 'learn-linguistic',
    name: 'LEARN // LINGUISTICS',
    ground: 'var(--color-ground-dimmer)',
    ink: 'var(--color-ink)',
    cell1: { label: 'AI TRANSLATION', value: 'Gemini Neural', desc: 'Poetic English-to-Spanish adaptation' },
    cell2: { label: 'GRAMMAR TOKENS', value: '8 Categories', desc: 'Irregular verbs, modals, slang & conditionals' },
    cell3: { label: 'PHONETIC ENGINE', value: 'Native Audio', desc: 'Web Speech API synthesis rate 0.85x' },
  },
  {
    id: 'nocturnal-deep',
    name: 'CORE // NOCTURNAL',
    ground: 'var(--color-ground-deep)',
    ink: 'var(--color-ink)',
    cell1: { label: 'INGESTION PROTOCOL', value: 'Genius + LRC', desc: '1-Click automatic lyrics & audio retrieval' },
    cell2: { label: 'SAMPLING RATE', value: '96kHz / 24-Bit', desc: 'Uncompressed master PCM audio stream' },
    cell3: { label: 'PIPELINE DRIFT', value: 'Zero-Interpolation', desc: 'Direct-drive phase lock on master clock' },
  },
];

export const FieldSwapAndSpecSection: React.FC = () => {
  const [activePreset, setActivePreset] = useState<FieldPreset>(PRESETS[0]);

  // 12 Rigorous Measured Specifications for the Spec Table
  const specListCol1 = [
    { label: 'Master Audio Ingestion', value: '96,000 Hz / 24-Bit PCM' },
    { label: 'Lyric Timecode Margin', value: '< 16.6 ms (1 Frame @ 60FPS)' },
    { label: 'Translation Model', value: 'Google Gemini AI Poetic' },
    { label: 'Syllable Interpolation', value: 'Proportional Word Weighting' },
    { label: 'Aspect Ratio Presets', value: '16:9 Landscape / 9:16 Canvas' },
    { label: 'Grammar Classification', value: 'CEFR A1–C1 Multilayer' },
  ];

  const specListCol2 = [
    { label: 'Video Render Compositor', value: 'Remotion 60FPS Engine' },
    { label: 'Typography Rasterizer', value: 'Instrument Serif + Plus Jakarta Sans' },
    { label: 'Slang & Informal Lexicon', value: 'Real Lyric Corpus (ain\'t, gonna)' },
    { label: 'Speech Synthesis Voice', value: 'US/UK English Phonetics' },
    { label: 'Database Ingestion', value: 'Genius API + LRCLIB Hybrid' },
    { label: 'Output Video Format', value: 'MP4 H.264 Audio-Synced' },
  ];

  return (
    <section
      id="specs"
      className="relative w-full py-24 sm:py-32 px-6 sm:px-12 isolate transition-colors duration-700"
      style={{
        backgroundColor: activePreset.ground,
        color: activePreset.ink,
        transition: 'background-color 0.7s var(--ease-technical), color 0.7s var(--ease-technical)',
      }}
    >
      <div className="max-w-[1440px] mx-auto flex flex-col gap-16">
        {/* Top Pinned Metadata */}
        <div
          className="flex items-center justify-between font-mono-meta pb-4"
          style={{
            borderBottom: `1px solid color-mix(in srgb, currentColor 20%, transparent)`,
            color: 'color-mix(in srgb, currentColor 65%, transparent)',
          }}
        >
          <span>[SYSTEM_RUNTIME // FIELD_SWAP]</span>
          <span>CALIBRATED TELEMETRY MATRIX</span>
        </div>

        {/* RUNTIME FIELD-SWAP PICKER */}
        <div className="flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4">
            <div>
              <h2
                className="font-display"
                style={{ fontSize: 'clamp(28px, 3.6vw, 50px)', lineHeight: 0.94 }}
              >
                RUNTIME FIELD CONFIGURATION.
              </h2>
              <p
                className="text-[14px] font-mono mt-2"
                style={{ color: 'color-mix(in srgb, currentColor 70%, transparent)' }}
              >
                Repaints the operational field and reconfigures sensor telemetry values in real time.
              </p>
            </div>

            {/* Row of Pill Buttons with data attributes */}
            <div className="flex flex-wrap items-center gap-2 pt-2 sm:pt-0">
              {PRESETS.map((p) => {
                const isActive = activePreset.id === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    data-ground={p.ground}
                    data-ink={p.ink}
                    onClick={() => setActivePreset(p)}
                    className="pill-button"
                    style={{
                      backgroundColor: isActive ? 'currentColor' : 'transparent',
                      color: isActive ? activePreset.ground : 'currentColor',
                      border: `1px solid ${
                        isActive ? 'currentColor' : 'color-mix(in srgb, currentColor 28%, transparent)'
                      }`,
                    }}
                  >
                    <span>{p.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Three-Cell Definition Panel Below */}
          <div
            className="grid grid-cols-1 md:grid-cols-3 mt-4"
            style={{
              borderTop: `1px solid color-mix(in srgb, currentColor 24%, transparent)`,
              borderBottom: `1px solid color-mix(in srgb, currentColor 24%, transparent)`,
            }}
          >
            {[activePreset.cell1, activePreset.cell2, activePreset.cell3].map((cell, idx) => (
              <div
                key={idx}
                className="p-6 sm:p-8 flex flex-col justify-between gap-3"
                style={{
                  borderRight:
                    idx < 2
                      ? `1px solid color-mix(in srgb, currentColor 24%, transparent)`
                      : 'none',
                }}
              >
                <div
                  className="font-mono-meta text-[11px]"
                  style={{ color: 'var(--color-signal)' }}
                >
                  {cell.label}
                </div>
                <div
                  className="font-display font-extrabold text-[28px] sm:text-[34px] tracking-tight"
                  style={{ lineHeight: 0.95 }}
                >
                  {cell.value}
                </div>
                <div
                  className="font-mono text-[12px] leading-relaxed"
                  style={{ color: 'color-mix(in srgb, currentColor 65%, transparent)' }}
                >
                  {cell.desc}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 12-ROW BALANCED SPEC TABLE */}
        <div className="flex flex-col gap-6 pt-8">
          <div className="flex items-center gap-3">
            <span className="w-1.5 h-1.5 bg-signal" />
            <h3 className="font-mono-meta text-[12px] tracking-[0.16em] uppercase">
              CERTIFIED BENCHMARK SPECIFICATIONS // 12 PARAMETERS
            </h3>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-12 gap-y-0">
            {/* Column 1 (Rows 1 - 6) */}
            <div className="flex flex-col">
              {specListCol1.map((item, idx) => (
                <div
                  key={idx}
                  className="py-3 flex items-baseline justify-between gap-4"
                  style={{
                    borderTop: `1px solid color-mix(in srgb, currentColor 20%, transparent)`,
                  }}
                >
                  <span
                    className="font-mono text-[13px]"
                    style={{ color: 'color-mix(in srgb, currentColor 75%, transparent)' }}
                  >
                    {item.label}
                  </span>
                  <span className="font-mono-data text-[12px] font-bold text-right flex-shrink-0">
                    {item.value}
                  </span>
                </div>
              ))}
              <div
                style={{
                  borderTop: `1px solid color-mix(in srgb, currentColor 20%, transparent)`,
                }}
              />
            </div>

            {/* Column 2 (Rows 7 - 12) */}
            <div className="flex flex-col">
              {specListCol2.map((item, idx) => (
                <div
                  key={idx}
                  className="py-3 flex items-baseline justify-between gap-4"
                  style={{
                    borderTop: `1px solid color-mix(in srgb, currentColor 20%, transparent)`,
                  }}
                >
                  <span
                    className="font-mono text-[13px]"
                    style={{ color: 'color-mix(in srgb, currentColor 75%, transparent)' }}
                  >
                    {item.label}
                  </span>
                  <span className="font-mono-data text-[12px] font-bold text-right flex-shrink-0">
                    {item.value}
                  </span>
                </div>
              ))}
              <div
                style={{
                  borderTop: `1px solid color-mix(in srgb, currentColor 20%, transparent)`,
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
