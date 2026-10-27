'use client';

import React, { useEffect, useRef, useState } from 'react';

export const TechnicalDiagramSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.08 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const definitions = [
    {
      label: 'SYS.01 // SYLLABIC CADENCE',
      desc: 'Interpolación de compás y distribución temporal por fonemas',
      value: '< 16.6 ms (1 FRAME)',
    },
    {
      label: 'SYS.02 // ARTISTIC TRANSLATION',
      desc: 'Adaptación lírica y poética inglés-español con Google Gemini',
      value: 'NEURAL POETIC MODE',
    },
    {
      label: 'SYS.03 // MORPHO-SYNTAX DECODER',
      desc: 'Tokenizador de verbos irregulares, modales, condicionales y slang',
      value: 'CEFR A1–C1 CLASSIFIED',
    },
    {
      label: 'SYS.04 // REMOTION COMPOSITOR',
      desc: 'Renderizado de video en formatos 16:9 y 9:16 Canvas con fotogramas exactos',
      value: '60.0 FPS HARDWARE LOCK',
    },
    {
      label: 'SYS.05 // SOURCE INGESTION',
      desc: 'Ingesta 1-Click con base de datos de Genius, LRCLIB y YouTube',
      value: 'API + SCRAPER HYBRID',
    },
  ];

  return (
    <section
      ref={sectionRef}
      className="relative w-full bg-ground-dimmer text-ink py-24 sm:py-32 px-6 sm:px-12 isolate overflow-hidden hairline-t hairline-b"
    >
      {/* Pinned Top Metadata */}
      <div className="max-w-[1440px] mx-auto flex items-center justify-between font-mono-meta text-ink-muted mb-12 sm:mb-16 pb-4 hairline-b">
        <span>[ARCHITECTURE // AI_LINGUISTIC_ENGINE]</span>
        <span>STARDUST_DUAL_CORE_SPECIFICATION</span>
      </div>

      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 sm:gap-16 items-start">
        {/* LEFT COLUMN: HEADLINE, LEDE & HAIRLINE DEFINITION LIST */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          <div className="font-mono-meta text-ink-secondary flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-signal" />
            <span>DUAL-ENGINE SYSTEM SPECIFICATION</span>
          </div>

          <h2
            className="font-display text-ink"
            style={{ fontSize: 'clamp(30px, 4vw, 56px)', lineHeight: 0.94 }}
          >
            PRECISIÓN CALCULADA EN UNIDADES DE SUB-FRAME.
          </h2>

          <p className="text-ink-secondary text-[15px] font-mono leading-relaxed max-w-[46ch]">
            Cada verso, traducción lírica y token gramatical en la línea de tiempo proviene de coordenadas acústicas directas. Sin desfasajes de audio ni aproximaciones manuales.
          </p>

          {/* Hairline-ruled Definition List */}
          <div className="w-full flex flex-col mt-4">
            {definitions.map((item, idx) => (
              <div
                key={idx}
                className="py-3.5 hairline-t flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-4">
                  <span className="font-mono text-[11px] font-bold text-signal tracking-wider uppercase flex-shrink-0">
                    {item.label}
                  </span>
                  <span className="text-[13px] text-ink-secondary font-mono">
                    {item.desc}
                  </span>
                </div>
                <span className="font-mono-data text-[12px] font-bold text-ink text-left sm:text-right flex-shrink-0">
                  {item.value}
                </span>
              </div>
            ))}
            <div className="hairline-t" />
          </div>
        </div>

        {/* RIGHT COLUMN: SCALE SVG LINE DRAWING */}
        <div className="lg:col-span-6 flex flex-col">
          <div className="w-full bg-ground hairline-all p-6 sm:p-8 relative">
            <div className="absolute top-4 right-4 font-mono text-[10px] text-ink-muted uppercase tracking-widest">
              SCHEMATIC // AUDIO-LYRIC SCANNING LATHE
            </div>

            <svg
              viewBox="0 0 540 380"
              className="w-full h-auto block"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Construction Geometry Grid */}
              <line x1="40" y1="40" x2="500" y2="40" stroke="var(--hairline)" strokeWidth="0.75" strokeDasharray="3 3" />
              <line x1="40" y1="190" x2="500" y2="190" stroke="var(--hairline)" strokeWidth="0.75" strokeDasharray="4 4" />
              <line x1="40" y1="340" x2="500" y2="340" stroke="var(--hairline)" strokeWidth="0.75" strokeDasharray="3 3" />
              <line x1="160" y1="30" x2="160" y2="350" stroke="var(--hairline)" strokeWidth="0.75" strokeDasharray="3 3" />
              <line x1="400" y1="30" x2="400" y2="350" stroke="var(--hairline)" strokeWidth="0.75" strokeDasharray="3 3" />

              {/* Dimension Callout Guides */}
              <line x1="160" y1="355" x2="400" y2="355" stroke="var(--color-ink-muted)" strokeWidth="0.75" />
              <line x1="160" y1="350" x2="160" y2="360" stroke="var(--color-ink)" strokeWidth="1" />
              <line x1="400" y1="350" x2="400" y2="360" stroke="var(--color-ink)" strokeWidth="1" />
              <text x="280" y="368" textAnchor="middle" fill="var(--color-ink-muted)" fontSize="10" fontFamily="var(--font-mono)" letterSpacing="0.1em">
                240.0 mm CHASSIS BEAM
              </text>

              {/* Gimbal Support Pillar */}
              <rect x="380" y="140" width="40" height="150" fill="none" stroke="var(--color-ink)" strokeWidth="1.5" />
              <circle cx="400" cy="140" r="14" fill="var(--color-ground-dimmer)" stroke="var(--color-ink)" strokeWidth="1.5" />

              {/* Tonearm Primary Vector Path */}
              <path
                d="M 400 140 C 340 140, 240 180, 160 270 L 100 310"
                stroke="var(--color-ink)"
                strokeWidth="2.5"
                strokeLinecap="square"
                fill="none"
                style={{
                  strokeDasharray: 480,
                  strokeDashoffset: isInView ? 0 : 480,
                  transition: 'stroke-dashoffset 1.35s var(--ease-technical)',
                }}
              />

              {/* Platter Outline */}
              <ellipse cx="210" cy="300" rx="140" ry="24" fill="none" stroke="var(--color-ink)" strokeWidth="1.5" />
              <line x1="70" y1="300" x2="70" y2="315" stroke="var(--color-ink)" strokeWidth="1.5" />
              <line x1="350" y1="300" x2="350" y2="315" stroke="var(--color-ink)" strokeWidth="1.5" />
              <path d="M 70 315 C 70 330, 350 330, 350 315" stroke="var(--color-ink)" strokeWidth="1.5" fill="none" />

              {/* Points of Interest (POI) with signal accent */}
              <circle cx="400" cy="140" r="3.5" fill="var(--color-signal)" />
              <line x1="400" y1="140" x2="455" y2="90" stroke="var(--hairline)" strokeWidth="0.75" />
              <line x1="455" y1="90" x2="510" y2="90" stroke="var(--hairline)" strokeWidth="0.75" />
              <text x="515" y="93" fill="var(--color-ink)" fontSize="9.5" fontFamily="var(--font-mono)" letterSpacing="0.14em">
                MASTER.CLOCK
              </text>

              <circle cx="100" cy="310" r="3.5" fill="var(--color-signal)" />
              <line x1="100" y1="310" x2="60" y2="250" stroke="var(--hairline)" strokeWidth="0.75" />
              <line x1="60" y1="250" x2="15" y2="250" stroke="var(--hairline)" strokeWidth="0.75" />
              <text x="15" y="244" fill="var(--color-ink)" fontSize="9.5" fontFamily="var(--font-mono)" letterSpacing="0.14em">
                SYLLABIC.DATUM
              </text>

              <circle cx="430" cy="120" r="3" fill="var(--color-signal)" />
              <line x1="430" y1="120" x2="465" y2="120" stroke="var(--hairline)" strokeWidth="0.75" />
              <text x="472" y="123" fill="var(--color-ink-secondary)" fontSize="9" fontFamily="var(--font-mono)" letterSpacing="0.12em">
                REMOTION.60FPS
              </text>
            </svg>

            {/* Bottom Scale Rule */}
            <div className="flex justify-between items-center font-mono text-[10px] text-ink-muted pt-4 hairline-t mt-2">
              <span>DATUM: AUDIO PCM TIMELINE ZERO</span>
              <span className="text-signal font-bold">CALCULATED SYNC JITTER: &lt;16.6ms</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
