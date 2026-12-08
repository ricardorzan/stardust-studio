'use client';

import React, { useEffect, useRef, useState } from 'react';

export const PinnedCounterTravelStage: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (!containerRef.current) return;
          const rect = containerRef.current.getBoundingClientRect();
          const totalScrollable = rect.height - window.innerHeight;
          if (totalScrollable <= 0) return;

          const currentScroll = -rect.top;
          const t = Math.max(0, Math.min(1, currentScroll / totalScrollable));
          setProgress(t);

          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const rotationDeg = progress * 360;
  const marqueeShiftX = progress * -24;
  const torqueNm = (progress * 0.428).toFixed(3);

  return (
    <section
      id="mechanics"
      ref={containerRef}
      className="relative w-full h-[320vh] bg-ground text-ink"
    >
      {/* Sticky 100svh viewport stage */}
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex items-center justify-center isolate">
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-hairline z-10" />

        <div className="absolute top-6 right-6 sm:right-10 z-20 font-mono-meta text-ink-muted">
          RENDER_PIPELINE: 60.0 FPS // {(progress * 100).toFixed(0)}%
        </div>

        {/* BEHIND: MARQUEE AT Z-INDEX 1 */}
        <div
          aria-hidden="true"
          className="absolute z-[1] whitespace-nowrap pointer-events-none select-none font-display-poster text-ink uppercase will-change-transform"
          style={{
            fontSize: 'clamp(78px, 17vw, 250px)',
            opacity: 0.14,
            lineHeight: 0.8,
            letterSpacing: '-0.05em',
            transform: `translateX(${marqueeShiftX}%)`,
          }}
        >
          DECODE — TRANSLATE — RENDER — LEARN — DECODE — TRANSLATE — RENDER
        </div>

        {/* CENTER: PRODUCT'S ROTATING PART AT Z-INDEX 2 */}
        <div
          className="relative z-[2] flex items-center justify-center will-change-transform pointer-events-none"
          style={{
            width: 'min(56vw, 600px)',
            height: 'min(56vw, 600px)',
            transform: `rotate(${rotationDeg}deg)`,
          }}
        >
          <svg
            viewBox="0 0 600 600"
            className="w-full h-full block"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <radialGradient id="rotorRadial" cx="48%" cy="46%" r="52%">
                <stop offset="0%" stopColor="var(--ground-deep)" />
                <stop offset="40%" stopColor="var(--ground)" />
                <stop offset="72%" stopColor="var(--ground-dimmer)" />
                <stop offset="94%" stopColor="var(--hairline)" />
                <stop offset="100%" stopColor="var(--ink-muted)" />
              </radialGradient>

              <linearGradient id="rotorSheen" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--signal-accent)" stopOpacity="0.9" />
                <stop offset="50%" stopColor="var(--signal-accent-lift)" stopOpacity="0.55" />
                <stop offset="100%" stopColor="var(--signal-accent)" stopOpacity="0.9" />
              </linearGradient>
            </defs>

            <circle cx="300" cy="300" r="280" fill="url(#rotorRadial)" stroke="var(--hairline)" strokeWidth="2" />
            
            {Array.from({ length: 72 }).map((_, i) => {
              const angle = (i * 360) / 72;
              const rad = (angle * Math.PI) / 180;
              const x1 = Number((300 + 265 * Math.cos(rad)).toFixed(2));
              const y1 = Number((300 + 265 * Math.sin(rad)).toFixed(2));
              const x2 = Number((300 + 276 * Math.cos(rad)).toFixed(2));
              const y2 = Number((300 + 276 * Math.sin(rad)).toFixed(2));
              return (
                <line
                  key={i}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="var(--ink-secondary)"
                  strokeWidth={i % 4 === 0 ? '3' : '1.5'}
                />
              );
            })}

            <circle cx="300" cy="300" r="240" fill="none" stroke="var(--hairline)" strokeWidth="1" />
            <circle cx="300" cy="300" r="220" fill="none" stroke="var(--ink-muted)" strokeOpacity="0.35" strokeWidth="1.5" />
            <circle cx="300" cy="300" r="190" fill="none" stroke="var(--hairline)" strokeWidth="0.75" />
            <circle cx="300" cy="300" r="150" fill="none" stroke="var(--ink-muted)" strokeOpacity="0.35" strokeWidth="1" />
            <circle cx="300" cy="300" r="110" fill="none" stroke="var(--hairline)" strokeWidth="2" />

            <circle cx="300" cy="300" r="85" fill="var(--signal-accent)" stroke="var(--hairline)" strokeWidth="2" />
            <circle cx="300" cy="300" r="60" fill="url(#rotorSheen)" stroke="var(--ground)" strokeWidth="1.5" />

            <circle cx="300" cy="300" r="26" fill="var(--ground)" />
            <circle cx="300" cy="300" r="14" fill="var(--ground-dimmer)" stroke="var(--signal-accent)" strokeWidth="1.5" />
            <circle cx="300" cy="300" r="4" fill="var(--signal-accent)" />

            <line x1="300" y1="300" x2="300" y2="40" stroke="var(--signal-accent)" strokeWidth="3" strokeLinecap="square" />
            <circle cx="300" cy="40" r="4" fill="var(--signal-accent)" />
          </svg>
        </div>

        {/* PINNED BOTTOM-LEFT SECTION LABEL */}
        <div className="absolute bottom-6 left-6 sm:left-10 z-20 font-mono-meta text-ink-secondary">
          <span className="text-signal mr-2">04 //</span>
          <span>AUDIO-DECODING-LATHE</span>
        </div>

        {/* PINNED BOTTOM-RIGHT LIVE MONO READOUT */}
        <div className="absolute bottom-6 right-6 sm:right-10 z-20 font-mono-data text-ink bg-ground/90 px-3 py-1 hairline-all flex items-center gap-3">
          <span className="text-ink-muted font-mono-meta">TIMECODE:</span>
          <span className="font-bold text-ink">{(progress * 180).toFixed(1)}s</span>
          <span className="text-ink-muted">|</span>
          <span className="text-ink-muted font-mono-meta">DRIFT:</span>
          <span className="text-signal">&lt; 0.016 FRAME</span>
          <span className="text-ink-muted">|</span>
          <span className="text-ink-muted font-mono-meta">FPS:</span>
          <span className="text-ink font-bold">60.0</span>
        </div>
      </div>
    </section>
  );
};
