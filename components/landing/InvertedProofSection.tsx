'use client';

import React, { useMemo } from 'react';

export const InvertedProofSection: React.FC = () => {
  const { refPath, stardustPath, width, height } = useMemo(() => {
    const w = 680;
    const h = 260;
    const midY = h / 2;
    const steps = 140;

    let refD = '';
    let stardustD = '';

    for (let i = 0; i <= steps; i++) {
      const x = (i / steps) * w;
      const refY =
        midY +
        28 * Math.sin(0.022 * x + 0.8) +
        14 * Math.sin(0.054 * x - 1.4) +
        6 * Math.cos(0.11 * x + 2.1);

      const stardustY =
        midY +
        1.2 * Math.sin(0.035 * x + 0.4) +
        0.6 * Math.cos(0.08 * x - 0.7);

      if (i === 0) {
        refD += `M ${x.toFixed(1)} ${refY.toFixed(2)}`;
        stardustD += `M ${x.toFixed(1)} ${stardustY.toFixed(2)}`;
      } else {
        refD += ` L ${x.toFixed(1)} ${refY.toFixed(2)}`;
        stardustD += ` L ${x.toFixed(1)} ${stardustY.toFixed(2)}`;
      }
    }

    return { refPath: refD, stardustPath: stardustD, width: w, height: h };
  }, []);

  return (
    <section
      id="telemetry"
      className="relative w-full bg-ink text-ground py-24 sm:py-32 px-6 sm:px-12 isolate overflow-hidden"
    >
      {/* Pinned Edge Metadata */}
      <div className="max-w-[1440px] mx-auto flex items-center justify-between font-mono-meta text-ink-muted mb-12 sm:mb-16 pb-4 hairline-dark-b">
        <span>[EVIDENCE_PROOF // SEC.03 // TEMPORAL_SYNC]</span>
        <span>AUDIO_LYRIC_DEVIATION_BENCHMARK_60FPS</span>
      </div>

      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 sm:gap-16 items-center">
        {/* LEFT COLUMN: CLAIM & MEASUREMENT */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="font-mono-meta text-signal-lift flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-signal" />
            <span>FRAME-EXACT SYLLABIC ALIGNMENT</span>
          </div>

          <h2
            className="font-display text-ground"
            style={{ fontSize: 'clamp(28px, 3.8vw, 54px)', lineHeight: 0.92 }}
          >
            DESINCRONIZACIÓN Y EDICIÓN MANUAL ELIMINADAS.
          </h2>

          <p className="text-ground/75 text-[15px] font-mono leading-relaxed">
            Los editores de video convencionales exigen horas de corte manual y sufren desfase temporal entre el audio y la tipografía. Stardust calcula la envolvente acústica exacta de cada verso, bloqueando cada sílaba al compás musical en tiempo real.
          </p>

          {/* Enormous Figure with Tabular Numerals & Small Baseline Mono Unit */}
          <div className="flex items-baseline gap-3 pt-2">
            <span
              className="font-display font-extrabold text-ground tracking-tight"
              style={{
                fontSize: 'clamp(56px, 9vw, 132px)',
                lineHeight: 0.85,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              &lt;16.6
            </span>
            <span className="font-mono-meta text-signal-lift text-[13px] tracking-[0.16em] uppercase">
              MS FRAME LOCK (60FPS)
            </span>
          </div>

          {/* Mono Legend */}
          <div className="font-mono-meta text-ink-muted hairline-dark-t pt-4 flex flex-col gap-1.5">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-[1px] bg-signal-lift" />
              <span className="text-ground">STARDUST PHASE-LOCKED STREAM (LRC / TAPSYNC)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-[1px] bg-ground/25" />
              <span>DESFASE TÍPICO DE CORTE MANUAL EN EDITORES TRADICIONALES</span>
            </div>
            <span className="text-[10px] text-ink-muted pt-1">
              CALIBRADO SOBRE 1,400 VERSOS CONTINUOS EN REMOTION RENDER PIPELINE
            </span>
          </div>
        </div>

        {/* RIGHT COLUMN: RIGOROUS SVG COMPARISON TRACES */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="border border-hairline-dark p-4 sm:p-6 bg-ink/90 relative">
            <div className="absolute top-3 right-4 font-mono text-[10px] text-ink-muted uppercase tracking-widest">
              WINDOW: 2400MS // SCALE: 1:1
            </div>

            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full h-auto block"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Center Zero Hairline */}
              <line
                x1="0"
                y1={height / 2}
                x2={width}
                y2={height / 2}
                stroke="var(--hairline-dark)"
                strokeDasharray="3 3"
                strokeWidth="1"
              />

              <line
                x1="0"
                y1={height / 2 - 40}
                x2={width}
                y2={height / 2 - 40}
                stroke="var(--hairline-dark)"
                strokeOpacity="0.5"
                strokeWidth="1"
              />
              <line
                x1="0"
                y1={height / 2 + 40}
                x2={width}
                y2={height / 2 + 40}
                stroke="var(--hairline-dark)"
                strokeOpacity="0.5"
                strokeWidth="1"
              />

              {/* Faint reference trace that wanders */}
              <path
                d={refPath}
                stroke="var(--color-ground)"
                strokeOpacity="0.22"
                strokeWidth="1.5"
                fill="none"
              />

              {/* Accent-coloured Stardust trace holding nearly flat */}
              <path
                d={stardustPath}
                stroke="var(--color-signal)"
                strokeWidth="2.5"
                strokeLinecap="round"
                fill="none"
              />

              <circle
                cx={width - 2}
                cy={height / 2}
                r="3"
                fill="var(--color-signal)"
              />
            </svg>

            {/* Scale Axes Labels */}
            <div className="flex justify-between font-mono text-[10px] text-ink-muted pt-3 hairline-dark-t mt-3">
              <span>0.00 SEC</span>
              <span className="text-signal-lift">STEADY LOCK CONFIRMED</span>
              <span>2.40 SEC</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
