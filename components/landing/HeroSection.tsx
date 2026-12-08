'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ProductSubject } from './ProductSubject';

interface HeroSectionProps {
  onOpenStudio?: () => void;
  subjectImageSrc?: string;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onOpenStudio,
  subjectImageSrc,
}) => {
  const heroRef = useRef<HTMLElement | null>(null);
  const wordBackRef = useRef<HTMLDivElement | null>(null);
  const wordFrontRef = useRef<HTMLDivElement | null>(null);
  const subjectRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  // The letters of the brand wordmark
  const letters = ['S', 'T', 'A', 'R', 'D', 'U', 'S', 'T'];
  // The signature overlapping letter in the front layer (e.g. 'U' index 5)
  const frontOverlapIndex = 5;

  useEffect(() => {
    // Reveal hero elements on requestAnimationFrame (not IntersectionObserver)
    const rafId = requestAnimationFrame(() => {
      contentRef.current?.classList.add('in');
      wordBackRef.current?.classList.add('in');
      wordFrontRef.current?.classList.add('in');
      subjectRef.current?.classList.add('in');
    });

    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (!heroRef.current) return;
          const rect = heroRef.current.getBoundingClientRect();
          const scrollDistance = Math.max(0, -rect.top);
          const ratio = Math.min(1, scrollDistance / window.innerHeight);

          const wordShiftY = -ratio * 38;
          const subjectShiftY = ratio * 42;

          if (wordBackRef.current) {
            wordBackRef.current.style.transform = `translateY(calc(0.10em + ${wordShiftY}px))`;
          }
          if (wordFrontRef.current) {
            wordFrontRef.current.style.transform = `translateY(calc(0.10em + ${wordShiftY}px))`;
          }
          if (subjectRef.current) {
            subjectRef.current.style.transform = `translateY(${subjectShiftY}px)`;
          }

          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <section
      ref={heroRef}
      className="relative w-full min-h-[calc(100vh-64px)] mt-16 bg-ground stardust-sky overflow-clip isolate flex flex-col justify-between"
    >
      {/* Top Left Metadata Tag */}
      <div className="absolute top-6 left-6 sm:left-10 z-10 font-mono-meta text-ink-muted">
        [SYS_REF // NOCTURNAL_ARCHIVE.01]
      </div>

      {/* ANCHORED LEFT COLUMN CONTENT */}
      <div
        ref={contentRef}
        className="hero-reveal-init z-10 pt-16 sm:pt-20 pb-8 px-6 sm:px-10 max-w-[680px] flex flex-col gap-6"
      >
        {/* Eyebrow */}
        <div className="font-mono-meta text-ink-secondary flex items-center gap-2">
          <span className="w-1.5 h-1.5 bg-signal" />
          <span>NOCTURNAL ARCHIVE · LYRIC &amp; COGNITIVE LANGUAGE ENGINE</span>
        </div>

        {/* Display Headline */}
        <h1
          className="font-display text-ink uppercase tracking-[-0.045em] font-extrabold"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(34px, 5.1vw, 74px)',
            lineHeight: 0.94,
            letterSpacing: '-0.045em',
            fontWeight: 800,
          }}
        >
          POSTER SCALE LYRICS WITH COGNITIVE{' '}
          <span className="text-signal">AI.</span>
        </h1>

        {/* 38ch Lede */}
        <p
          className="text-ink-secondary text-[15px] sm:text-[16px] leading-[1.55] font-mono"
          style={{ maxWidth: '42ch', fontFamily: 'var(--font-mono)' }}
        >
          Automatización de traducción lírica asistida por IA y sincronización de milisegundo a 60 FPS. Diseñado para creadores de video en Studio y aprendizaje de inglés en Learn.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-4 pt-2">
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
            className="pill-button pill-secondary flex items-center gap-2"
          >
            <span>APRENDER INGLÉS (LEARN)</span>
          </Link>
        </div>

        {/* Hairline-topped block of three mono spec lines */}
        <div className="hairline-t pt-4 mt-2 flex flex-col gap-1.5 font-mono-meta text-ink-muted">
          <div className="flex justify-between max-w-[340px]">
            <span>TIMECODE SYNC LOCK</span>
            <span className="text-signal font-mono-data">&lt; 16.6 ms (1 FRAME)</span>
          </div>
          <div className="flex justify-between max-w-[340px]">
            <span>TRANSLATION CORE</span>
            <span className="text-ink font-mono-data">GEMINI AI POETIC</span>
          </div>
          <div className="flex justify-between max-w-[340px]">
            <span>COMPOSITOR ENGINE</span>
            <span className="text-ink font-mono-data">60FPS REMOTION V4</span>
          </div>
        </div>
      </div>

      {/* DUAL-LAYER TYPE AND SUBJECT OCCLUSION WEAVE */}
      {/* BACK LAYER (z-index: 1) */}
      <div
        ref={wordBackRef}
        aria-hidden="true"
        className="hero-wordmark-init absolute bottom-0 left-[-2.5%] w-[105%] pointer-events-none select-none z-[1] flex justify-between font-display-poster text-ink/90"
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(88px, 20.5vw, 304px)',
          fontWeight: 800,
          lineHeight: 0.74,
          letterSpacing: '-0.055em',
          transform: 'translateY(0.10em)',
        }}
      >
        {letters.map((char, idx) => (
          <span
            key={idx}
            style={{
              visibility: idx === frontOverlapIndex ? 'hidden' : 'visible',
            }}
          >
            {char}
          </span>
        ))}
      </div>

      {/* SUBJECT (z-index: 2) */}
      <div
        ref={subjectRef}
        className="hero-reveal-init absolute bottom-0 right-[-4vw] z-[2] pointer-events-none"
        style={{
          width: 'min(58vw, 940px)',
        }}
      >
        <ProductSubject imageSrc={subjectImageSrc} />
      </div>

      {/* FRONT LAYER (z-index: 3) */}
      <div
        ref={wordFrontRef}
        aria-hidden="true"
        className="hero-wordmark-init absolute bottom-0 left-[-2.5%] w-[105%] pointer-events-none select-none z-[3] flex justify-between font-display-poster text-ink/90"
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(88px, 20.5vw, 304px)',
          fontWeight: 800,
          lineHeight: 0.74,
          letterSpacing: '-0.055em',
          transform: 'translateY(0.10em)',
        }}
      >
        {letters.map((char, idx) => (
          <span
            key={idx}
            style={{
              visibility: idx === frontOverlapIndex ? 'visible' : 'hidden',
            }}
          >
            {char}
          </span>
        ))}
      </div>
    </section>
  );
};
