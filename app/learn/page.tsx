'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Loader2, Sparkles, Disc3 } from 'lucide-react';
import { GrammarCategory, SongLearnAnalysis, TokenAnnotation } from '@/types/learn';
import { GeniusTrackItem } from '@/lib/geniusClient';
import { LearnPromptBar } from '@/components/learn/LearnPromptBar';
import { GrammarFilterBar } from '@/components/learn/GrammarFilterBar';
import { LyricStudyCanvas } from '@/components/learn/LyricStudyCanvas';
import { GrammarInspectorPanel } from '@/components/learn/GrammarInspectorPanel';
import { AudioControlBar } from '@/components/learn/AudioControlBar';

const ALL_CATEGORIES: GrammarCategory[] = [
  'verb_past',
  'verb_irregular',
  'verb_to_be',
  'phrasal_verb',
  'conditional',
  'modal',
  'slang_contraction',
  'idiom',
];

function LearnContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const urlArtist = searchParams.get('artist');
  const urlTitle = searchParams.get('title');
  const urlCover = searchParams.get('coverUrl') || undefined;
  const urlGenius = searchParams.get('geniusUrl') || undefined;

  const [analysis, setAnalysis] = useState<SongLearnAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [activeCategories, setActiveCategories] = useState<Set<GrammarCategory>>(
    new Set(ALL_CATEGORIES)
  );
  const [showTranslation, setShowTranslation] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [seekTime, setSeekTime] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedToken, setSelectedToken] = useState<TokenAnnotation | null>(null);

  // Stable time updater to prevent re-triggering audio seeks
  const handleTimeUpdate = useCallback((t: number) => {
    setCurrentTime(t);
  }, []);

  const handleSeekConsumed = useCallback(() => {
    setSeekTime(null);
  }, []);

  // Analyze song with local deterministic NLP engine (or load from disk cache)
  const executeAnalysis = useCallback(
    async (title: string, artist: string, geniusUrl?: string, coverUrl?: string) => {
      setIsLoading(true);
      setStatusMessage(`Recuperando letra oficial de "${title}"...`);

      try {
        setStatusMessage('Analizando estructuras morfosintácticas con NLP...');
        const res = await fetch('/api/learn/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title,
            artist,
            geniusUrl,
            coverUrl,
          }),
        });

        const data = await res.json();
        if (!res.ok || !data.analysis) {
          throw new Error(data.error || 'No se pudo procesar el análisis lingüístico de la pista.');
        }

        setAnalysis(data.analysis);
        setCurrentTime(0);
        setSelectedToken(null);
        setIsPlaying(false);
      } catch (err: unknown) {
        console.error('Error al analizar canción:', err);
        const e = err as Error;
        alert(e.message || 'Error al conectar con el servicio lingüístico.');
        // Revert URL to clean prompt on error
        router.push('/learn');
      } finally {
        setIsLoading(false);
        setStatusMessage('');
      }
    },
    [router]
  );

  // Sync state with URL parameters (enables browser Back/Forward navigation)
  useEffect(() => {
    if (urlTitle && urlArtist) {
      // If we don't have analysis or it's a different track, fetch/load
      if (!analysis || analysis.title.toLowerCase() !== urlTitle.toLowerCase() || analysis.artist.toLowerCase() !== urlArtist.toLowerCase()) {
        executeAnalysis(urlTitle, urlArtist, urlGenius, urlCover);
      }
    } else {
      // User pressed browser Back to /learn -> Reset to prompt search view
      if (analysis) {
        setAnalysis(null);
        setSelectedToken(null);
        setCurrentTime(0);
        setIsPlaying(false);
      }
    }
  }, [urlTitle, urlArtist, urlGenius, urlCover, analysis, executeAnalysis]);

  const handleSelectTrack = (track: GeniusTrackItem) => {
    const params = new URLSearchParams();
    params.set('artist', track.artist);
    params.set('title', track.title);
    if (track.thumbnailUrl) params.set('coverUrl', track.thumbnailUrl);
    if (track.url) params.set('geniusUrl', track.url);

    // Push new route so browser Back button returns to the Prompt bar
    router.push(`/learn?${params.toString()}`);
  };

  const handleToggleCategory = (cat: GrammarCategory) => {
    setActiveCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) {
        next.delete(cat);
      } else {
        next.add(cat);
      }
      return next;
    });
  };

  const handleResetToSearch = () => {
    setAnalysis(null);
    setSelectedToken(null);
    setCurrentTime(0);
    setIsPlaying(false);
    router.push('/learn');
  };

  return (
    <main className="w-full min-h-screen bg-ground text-ink flex flex-col font-mono selection:bg-ink selection:text-ground relative">
      {/* 1. Full-screen Blocking Loading Overlay (prevents user interaction during Gemini analysis) */}
      {isLoading && (
        <div className="fixed inset-0 z-50 bg-ground/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center select-none animate-fadeIn">
          <div className="max-w-md w-full bg-ground border border-hairline p-8 shadow-2xl relative overflow-hidden">
            {/* Top telemetry bar */}
            <div className="font-mono-meta text-signal text-[10px] flex items-center justify-between pb-3 hairline-b mb-6 uppercase tracking-wider">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 bg-signal animate-ping" />
                <span>[ANÁLISIS_MORFOSINTÁCTICO]</span>
              </span>
              <span className="font-mono-data">NLP_ENGINE</span>
            </div>

            {/* Center animated spinner */}
            <div className="my-6 flex flex-col items-center justify-center">
              <div className="relative w-16 h-16 flex items-center justify-center mb-5">
                <div className="absolute inset-0 border-2 border-signal/20 rounded-full animate-ping opacity-40" />
                <Loader2 className="w-10 h-10 text-signal animate-spin" />
              </div>
              <h3 className="font-display font-extrabold text-2xl tracking-tight text-ink mb-2">
                Analizando Estructuras
              </h3>
              <p className="font-mono text-xs text-ink-secondary leading-relaxed max-w-xs mx-auto">
                {statusMessage || 'Procesando la lírica, gramática y fonética en local...'}
              </p>
            </div>

            {/* Progress steps indication */}
            <div className="pt-4 hairline-t space-y-2 text-left font-mono text-[10px]">
              <div className="flex items-center gap-2 text-ink font-medium">
                <span className="w-1.5 h-1.5 bg-signal shrink-0" />
                <span>Recuperando letra sincronizada oficial</span>
              </div>
              <div className="flex items-center gap-2 text-ink-secondary">
                <span className="w-1.5 h-1.5 bg-signal/60 animate-pulse shrink-0" />
                <span>Identificando verbos irregulares, modales y slang</span>
              </div>
              <div className="flex items-center gap-2 text-ink-muted">
                <span className="w-1.5 h-1.5 bg-hairline shrink-0" />
                <span>Generando traducción y lemas pedagógicos</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Top Header Navigation (No Studio button, clean Landing link and back button) */}
      <header className="sticky top-0 z-40 bg-ground/90 backdrop-blur-md hairline-b h-16 px-4 sm:px-10 flex items-center justify-between transition-colors">
        <div className="flex items-center gap-4 sm:gap-6">
          <Link
            href="/"
            className="font-display text-[16px] font-extrabold tracking-[-0.04em] text-ink flex items-baseline hover:opacity-80 transition-opacity"
            title="Volver a la página principal"
          >
            <span>STARDUST</span>
            <span className="text-signal text-[18px] leading-none ml-[1px]">.</span>
          </Link>

          <div className="hidden sm:flex items-center gap-2 border-l border-hairline pl-4 text-xs">
            <span className="pill-button px-2.5 py-0.5 bg-ground-dimmer text-ink border border-hairline flex items-center gap-1.5 font-mono text-[10px] tracking-wider uppercase">
              <span className="w-1.5 h-1.5 bg-signal" />
              <span>STARDUST.LEARN</span>
            </span>
            <span className="font-mono-meta text-ink-muted text-[10px]">
              [ESTUDIO LINGÜÍSTICO]
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 text-xs font-mono">
          {analysis && (
            <button
              type="button"
              onClick={handleResetToSearch}
              className="pill-button px-3 py-1.5 bg-ground hover:bg-ground-dimmer border border-hairline text-ink flex items-center gap-1.5 transition-colors font-mono text-[11px] cursor-pointer"
              title="Buscar otra canción para estudiar"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">BUSCAR OTRA CANCIÓN</span>
              <span className="sm:hidden">BUSCAR</span>
            </button>
          )}

          <Link
            href="/"
            className="pill-button px-3.5 py-1.5 bg-ground hover:bg-ground-dimmer border border-hairline text-ink flex items-center gap-1.5 transition-colors font-mono text-[11px]"
            title="Regresar a la página de inicio"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>INICIO</span>
          </Link>
        </div>
      </header>

      {/* 3. Main Experience: Prompt State or Lyric Study Canvas */}
      <div className="flex-1 flex flex-col relative">
        {/* Initial Prompt State */}
        {!analysis && (
          <div className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-16 sm:py-24 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]">
            <div className="w-full max-w-3xl mx-auto text-center">
              {/* Telemetry Counterweight */}
              <div className="font-mono-meta text-ink-muted mb-6 flex items-center justify-center gap-2">
                <span className="w-1.5 h-1.5 bg-signal" />
                <span>[SYS.01 // RECEPTOR_DE_LENGUAJE_NATURAL]</span>
              </div>

              {/* Poster-scale Headline */}
              <h1
                className="font-display font-extrabold text-ink tracking-[-0.045em] mb-8 select-none"
                style={{ fontSize: 'clamp(28px, 5vw, 60px)', lineHeight: 0.94 }}
              >
                ¿CON QUÉ CANCIÓN QUIERES APRENDER INGLÉS HOY?
              </h1>

              {/* Minimal Prompt Input (keyboard-first autocomplete) */}
              <div className="transition-all duration-500">
                <LearnPromptBar
                  onSelectTrack={handleSelectTrack}
                  isLoading={isLoading}
                  statusMessage={statusMessage}
                  isVisible={true}
                />
              </div>
            </div>

            {/* Subtle Perimeter Telemetry */}
            <div className="fixed bottom-6 left-6 hidden md:block">
              <span className="font-mono-meta text-ink-muted text-[10px]">
                [MOTOR: COMPROMISE_NLP]
              </span>
            </div>
            <div className="fixed bottom-6 right-6 hidden md:block">
              <span className="font-mono-meta text-ink-muted text-[10px]">
                [BASE_DE_DATOS: GENIUS_OFICIAL]
              </span>
            </div>
          </div>
        )}

        {/* Study Canvas State */}
        {analysis && (
          <div className="flex-1 flex flex-col animate-in fade-in duration-500">
            {/* Sticky Grammar Filter Bar (Single slim scrollable row) */}
            <div className="sticky top-16 z-30">
              <GrammarFilterBar
                activeCategories={activeCategories}
                onToggleCategory={handleToggleCategory}
                categoryCounts={analysis.categoryCounts}
                showTranslation={showTranslation}
                onToggleTranslation={() => setShowTranslation(!showTranslation)}
                cefrLevel={analysis.cefrLevel}
              />
            </div>

            {/* Split Screen Stage (Genius-style Annotation Split on Desktop, Bottom Sheet on Mobile) */}
            <div className="flex-1 w-full max-w-7xl mx-auto flex flex-col lg:flex-row">
              {/* Left Column: Lyric Study Canvas */}
              <div className="flex-1 min-w-0 lg:max-w-[62%]">
                <LyricStudyCanvas
                  title={analysis.title}
                  artist={analysis.artist}
                  coverUrl={analysis.coverUrl}
                  lines={analysis.lines}
                  activeCategories={activeCategories}
                  showTranslation={showTranslation}
                  currentTime={currentTime}
                  isPlaying={isPlaying}
                  onSelectToken={(token) => setSelectedToken(token)}
                  selectedToken={selectedToken}
                  onSeekTime={(t) => setSeekTime(t)}
                  onTogglePlay={() => setIsPlaying(!isPlaying)}
                />
              </div>

              {/* Right Column: Pinned Desktop Inspector Panel */}
              <aside className="hidden lg:block lg:w-[38%] hairline-l sticky top-28 self-start max-h-[calc(100vh-7rem)] overflow-y-auto">
                <GrammarInspectorPanel
                  token={selectedToken}
                  onClose={() => setSelectedToken(null)}
                  isMobileDrawer={false}
                />
              </aside>

              {/* Mobile Bottom Sheet Drawer (< lg) */}
              <div className="lg:hidden">
                <GrammarInspectorPanel
                  token={selectedToken}
                  onClose={() => setSelectedToken(null)}
                  isMobileDrawer={true}
                />
              </div>
            </div>

            {/* Bottom Audio Control Bar with Hardware Sync */}
            <AudioControlBar
              audioUrl={analysis.audioUrl}
              artist={analysis.artist}
              title={analysis.title}
              seekTime={seekTime}
              onSeekConsumed={handleSeekConsumed}
              isPlaying={isPlaying}
              onPlayStateChange={setIsPlaying}
              onTimeUpdate={handleTimeUpdate}
              onAudioResolved={(url) => {
                setAnalysis((prev) => (prev ? { ...prev, audioUrl: url } : null));
              }}
            />
          </div>
        )}
      </div>
    </main>
  );
}

export default function LearnPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full min-h-screen bg-ground text-ink flex items-center justify-center font-mono">
          <div className="flex items-center gap-3 text-xs">
            <Loader2 className="w-4 h-4 text-signal animate-spin" />
            <span>CARGANDO STARDUST.LEARN...</span>
          </div>
        </div>
      }
    >
      <LearnContent />
    </Suspense>
  );
}
