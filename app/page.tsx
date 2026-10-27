'use client';

import React from 'react';
import { Navigation } from '@/components/landing/Navigation';
import { HeroSection } from '@/components/landing/HeroSection';
import { InvertedProofSection } from '@/components/landing/InvertedProofSection';
import { PinnedCounterTravelStage } from '@/components/landing/PinnedCounterTravelStage';
import { TechnicalDiagramSection } from '@/components/landing/TechnicalDiagramSection';
import { FieldSwapAndSpecSection } from '@/components/landing/FieldSwapAndSpecSection';
import { CloseSection } from '@/components/landing/CloseSection';
import { useScrollChoreography } from '@/components/landing/useScrollChoreography';

export default function Home() {
  // Single IntersectionObserver choreography for scroll reveals
  useScrollChoreography();

  return (
    <main className="w-full min-h-screen flex flex-col bg-ground text-ink">
      {/* Section 1: Navigation (links directly to /studio via Next.js router) */}
      <Navigation />

      {/* Section 2: Hero Section & Signature Occlusion Weave */}
      <HeroSection subjectImageSrc="/turntable_tonearm_subject.png" />

      {/* Section 3: Inverted Proof Section (JS Summed-Sine Telemetry Traces) */}
      <InvertedProofSection />

      {/* Section 4: 320vh Pinned Counter-Travel Stage */}
      <PinnedCounterTravelStage />

      {/* Section 5: Scale Technical Diagram Section */}
      <TechnicalDiagramSection />

      {/* Section 6: Runtime Field-Swap Picker & 12-Row Spec Table */}
      <FieldSwapAndSpecSection />

      {/* Section 7: Close Section & Bookending Wordmark */}
      <CloseSection />
    </main>
  );
}
