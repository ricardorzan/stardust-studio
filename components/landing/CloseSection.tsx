'use client';

import React from 'react';
import Link from 'next/link';

interface CloseSectionProps {
  onOpenStudio?: () => void;
}

export const CloseSection: React.FC<CloseSectionProps> = ({ onOpenStudio }) => {
  return (
    <section className="relative w-full bg-ground-dimmer stardust-sky text-ink pt-24 sm:pt-32 overflow-hidden isolate hairline-t">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-12 flex flex-col gap-16">
        {/* TOP: HEADLINE, FINE-PRINT & BUTTONS PUSHED TO OPPOSITE EDGE */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-16">
          <div className="flex flex-col gap-4 max-w-[720px]">
            <div className="font-mono-meta text-ink-secondary flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-signal" />
              <span>STARDUST AUDIO & LINGUISTIC PLATFORM</span>
            </div>

            <h2
              className="font-display text-ink"
              style={{ fontSize: 'clamp(32px, 4.4vw, 64px)', lineHeight: 0.94 }}
            >
              DIRECT SYNCHRONY. POETIC INTELLIGENCE.
            </h2>

            <div className="font-mono-meta text-ink-muted text-[11px] pt-1">
              [INTEGRATED SUITE // 60FPS STUDIO VIDEO COMPOSITOR & COGNITIVE LANGUAGE ENGINE]
            </div>
          </div>

          {/* Action buttons pushed to opposite edge */}
          <div className="flex items-center gap-4 flex-shrink-0">
            {onOpenStudio ? (
              <button
                type="button"
                onClick={onOpenStudio}
                className="pill-button pill-primary"
              >
                <span>LAUNCH STUDIO</span>
              </button>
            ) : (
              <Link
                href="/studio"
                className="pill-button pill-primary"
              >
                <span>LAUNCH STUDIO</span>
              </Link>
            )}

            <Link
              href="/learn"
              className="pill-button pill-secondary"
            >
              <span>APRENDER INGLÉS (LEARN)</span>
            </Link>
          </div>
        </div>

        {/* HAIRLINE-TOPPED FOOTER STRIP OF FOUR MONO ITEMS (LAST PUSHED RIGHT) */}
        <div className="hairline-t pt-4 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8 font-mono-meta text-ink-muted">
          <span>(C) 2026 STARDUST AUDIO-LINGUISTIC SYSTEMS</span>
          <span>SYNC SPEC: &lt; 16.6MS (1 FRAME @ 60FPS)</span>
          <span>POWERED BY GOOGLE GEMINI AI & REMOTION</span>
          <span className="sm:ml-auto text-signal">@STARDUSTLETRAS // STUDIO · LEARN · SHORTS</span>
        </div>
      </div>

      {/* BRAND WORD REPEATED FULL-WIDTH AT BOTTOM CROPPED BY EDGE */}
      <div
        aria-hidden="true"
        className="w-[105%] -ml-[2.5%] mt-12 select-none pointer-events-none flex justify-between font-display-poster text-ink tracking-[-0.055em] leading-[0.74]"
        style={{
          fontSize: 'clamp(84px, 19.5vw, 300px)',
          transform: 'translateY(0.19em)',
        }}
      >
        <span>S</span>
        <span>T</span>
        <span>A</span>
        <span>R</span>
        <span>D</span>
        <span>U</span>
        <span>S</span>
        <span>T</span>
      </div>
    </section>
  );
};
