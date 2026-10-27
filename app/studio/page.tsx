'use client';

import React, { useState, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { LyricLine, VideoTheme, VideoProject } from '@/types/lyrics';
import { analyzeAudioBeats } from '@/lib/audioAnalyzer';
import { StudioUnifiedIngest } from '@/components/StudioUnifiedIngest';
import { LyricsReviewStep } from '@/components/LyricsReviewStep';
import { StudioLyricsMonitor } from '@/components/StudioLyricsMonitor';
import { ThemeCustomizer } from '@/components/ThemeCustomizer';
import { RenderProgressModal } from '@/components/RenderProgressModal';
import { AudioSourceModal } from '@/components/AudioSourceModal';
import type { VideoPlayerController } from '@/components/VideoPreviewPlayer';
import dynamicImport from 'next/dynamic';
import {
  Download,
  Loader2,
  ChevronRight,
  ChevronLeft,
  FolderOpen,
  Plus,
  Save,
  Trash2,
  ArrowLeft,
  Radio,
  Sliders,
  Music,
} from 'lucide-react';

const VideoPreviewPlayer = dynamicImport(
  () => import('@/components/VideoPreviewPlayer').then((mod) => mod.VideoPreviewPlayer),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-80 bg-ground border border-hairline flex items-center justify-center text-ink-secondary text-xs font-mono">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-signal" />
          <span>INICIALIZANDO MONITOR REMOTION 60 FPS...</span>
        </div>
      </div>
    ),
  }
);

const INITIAL_THEME: VideoTheme = {
  aspectRatio: '16:9',
  backgroundType: 'gradient',
  gradientPreset: 'spotify-moss',
  accentColor: '#2F5BFF',
  highlightColor: '#ffffff',
  textColor: '#ffffff',
  fontSize: 56,
  secondaryFontSize: 38,
  showOriginal: true,
  showTranslation: true,
  enableBeatEffect: true,
  enableEdgePulse: true,
  edgePulseColor: '#000000',
  enableCymbalShimmer: true,
  beatSensitivity: 0.5,
  fontFamily: "'Archivo', -apple-system, BlinkMacSystemFont, sans-serif",
  textAlign: 'left',
  primaryText: 'translated',
  languageOrder: 'spanish-top',
  backgroundDim: 40,
  backgroundBlur: 0,
  imageScale: 100,
  imagePositionX: 50,
  imagePositionY: 50,
  imageMirror: false,
  primaryFontWeight: 'bold',
  secondaryFontWeight: 'medium',
  textShadowStyle: 'subtle',
  fontPreset: 'spotify-sans',
  verseSpacing: 32,
  beatOffsetMs: 0,
  beatDecaySpeed: 'punchy',
  enableVocalGlow: true,
  enableParticles: true,
  bassScaleIntensity: 1.0,
};

function StudioPageContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const stepParam = searchParams.get('step');
  const initialStep: 1 | 2 | 3 = stepParam === '2' ? 2 : stepParam === '3' ? 3 : 1;
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(initialStep);

  // Sincronizar estado local si la URL cambia
  React.useEffect(() => {
    const s = searchParams.get('step');
    const targetStep = s === '2' ? 2 : s === '3' ? 3 : 1;
    setCurrentStep(targetStep);
  }, [searchParams]);

  const [lyrics, setLyrics] = useState<LyricLine[]>([]);
  const [theme, setTheme] = useState<VideoTheme>(INITIAL_THEME);
  const [audioUrl, setAudioUrl] = useState<string>('');
  const [audioDuration, setAudioDuration] = useState<number>(0);
  const [beats, setBeats] = useState<number[]>([]);
  const [cymbals, setCymbals] = useState<number[]>([]);

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [notification, setNotification] = useState<string | null>(null);
  const [isRendering, setIsRendering] = useState<boolean>(false);
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const videoControllerRef = useRef<VideoPlayerController | null>(null);

  // Pausar audio HTML nativo en el paso 3 para evitar eco o reproducciones duplicadas con Remotion
  React.useEffect(() => {
    if (currentStep === 3 && audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
    }
  }, [currentStep]);

  const [showImportModal, setShowImportModal] = useState<boolean>(false);
  const [showAudioModal, setShowAudioModal] = useState<boolean>(false);
  const [savedProjectsList, setSavedProjectsList] = useState<Array<{
    fileName: string;
    title: string;
    artist: string;
    modifiedAt: string;
    sizeBytes: number;
    filePath: string;
    lyricsCount?: number;
  }>>([]);
  const [isLoadingProjects, setIsLoadingProjects] = useState<boolean>(false);

  const [songInfo, setSongInfo] = useState<{ title: string; artist: string; coverUrl?: string }>({
    title: '',
    artist: '',
    coverUrl: '',
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasActiveProject = lyrics.length > 0 || !!audioUrl || !!songInfo.title;

  const handleAudioFileSelect = async (file: File) => {
    const url = URL.createObjectURL(file);
    setAudioUrl(url);
    if (!songInfo.title) {
      setSongInfo((prev) => ({
        ...prev,
        title: file.name.replace(/\.[^/.]+$/, ''),
      }));
    }

    try {
      const arrayBuffer = await file.arrayBuffer();
      const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const decodedBuffer = await audioCtx.decodeAudioData(arrayBuffer);
      setAudioDuration(decodedBuffer.duration);

      const analysis = await analyzeAudioBeats(file);
      if (analysis.beats && analysis.beats.length > 0) {
        setBeats(analysis.beats);
      }
      if (analysis.cymbals && analysis.cymbals.length > 0) {
        setCymbals(analysis.cymbals);
      }
      setNotification(`Audio decodificado: ${analysis.beats.length} transientes detectados.`);
      setTimeout(() => setNotification(null), 3500);
    } catch (err) {
      console.warn('Error decodificando audio para beats:', err);
    }
  };

  const handleAudioUrlAttached = (newAudioUrl: string) => {
    setAudioUrl(newAudioUrl);
    const audioEl = new Audio(newAudioUrl);
    audioEl.onloadedmetadata = () => {
      if (audioEl.duration && !isNaN(audioEl.duration)) {
        setAudioDuration(audioEl.duration);
      }
    };

    analyzeAudioBeats(newAudioUrl)
      .then((analysis) => {
        if (analysis.beats && analysis.beats.length > 0) {
          setBeats(analysis.beats);
        }
        if (analysis.cymbals && analysis.cymbals.length > 0) {
          setCymbals(analysis.cymbals);
        }
      })
      .catch((e) => console.warn('Error analizando beats:', e));

    setNotification('Audio vinculado y reproductor activado.');
    setTimeout(() => setNotification(null), 3500);
  };

  const handleImportSuccess = (data: {
    audioUrl?: string;
    lyrics: LyricLine[];
    title: string;
    artist: string;
    coverUrl?: string;
  }) => {
    if (data.audioUrl) {
      setAudioUrl(data.audioUrl);
      const audioEl = new Audio(data.audioUrl);
      audioEl.onloadedmetadata = () => {
        if (audioEl.duration && !isNaN(audioEl.duration)) {
          setAudioDuration(audioEl.duration);
        }
      };

      analyzeAudioBeats(data.audioUrl)
        .then((analysis) => {
          if (analysis.beats && analysis.beats.length > 0) {
            setBeats(analysis.beats);
          }
          if (analysis.cymbals && analysis.cymbals.length > 0) {
            setCymbals(analysis.cymbals);
          }
        })
        .catch((e) => console.warn('Error analizando beats:', e));
    }

    if (data.lyrics && data.lyrics.length > 0) {
      setLyrics(data.lyrics);
    }

    setSongInfo({
      title: data.title || 'Canción',
      artist: data.artist || 'Artista',
      coverUrl: data.coverUrl,
    });

    if (data.coverUrl) {
      setTheme((prev) => ({
        ...prev,
        backgroundType: 'image',
        backgroundUrl: data.coverUrl,
      }));
    }

    setNotification(`"${data.title || 'Canción'}" cargada en el workspace.`);
    setTimeout(() => setNotification(null), 3500);

    goToStep(2);
  };

  const goToStep = (step: 1 | 2 | 3) => {
    if (isPlaying) {
      if (videoControllerRef.current) {
        videoControllerRef.current.pause();
      }
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setIsPlaying(false);
    }
    setCurrentStep(step);
    router.push(`${pathname}?step=${step}`, { scroll: false });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateLyrics = (updated: LyricLine[]) => {
    setLyrics(updated);
  };

  const handleApplyGlobalOffset = (offsetSeconds: number) => {
    if (offsetSeconds === 0 || lyrics.length === 0) return;
    const updated = lyrics.map((line) => ({
      ...line,
      startTime: Math.max(0, Number((line.startTime + offsetSeconds).toFixed(2))),
      endTime: Math.max(0.1, Number((line.endTime + offsetSeconds).toFixed(2))),
    }));
    setLyrics(updated);
    setNotification(
      `Desfase de ${offsetSeconds > 0 ? `+${offsetSeconds}` : offsetSeconds}s aplicado a ${lyrics.length} versos.`
    );
    setTimeout(() => setNotification(null), 3500);
  };

  const togglePlayAudio = () => {
    if (currentStep === 3 && videoControllerRef.current) {
      videoControllerRef.current.toggle();
      return;
    }

    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleSeek = (seconds: number) => {
    if (currentStep === 3 && videoControllerRef.current) {
      videoControllerRef.current.seekTo(seconds);
      setCurrentTime(seconds);
      return;
    }

    if (!audioRef.current) return;
    audioRef.current.currentTime = seconds;
    setCurrentTime(seconds);
  };

  const handleExportVideo = async () => {
    if (!lyrics || lyrics.length === 0) {
      setNotification('No hay versos para renderizar el video.');
      setTimeout(() => setNotification(null), 3500);
      return;
    }

    setIsRendering(true);
    setActiveJobId(null);
    setNotification('Iniciando pipeline de render Remotion...');

    try {
      const res = await fetch('/api/render', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lyrics,
          theme,
          audioUrl,
          audioDuration,
          beats,
          cymbals,
          songTitle: songInfo.title || 'Canción',
          artist: songInfo.artist || 'Artista',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error al iniciar el renderizado del video.');
      }

      if (data.jobId) {
        setActiveJobId(data.jobId);
        setNotification('Render iniciado en background a 60 FPS.');
      }
    } catch (err: unknown) {
      const error = err as Error;
      console.error(error);
      setNotification(`Error: ${error.message}`);
      setIsRendering(false);
      setTimeout(() => setNotification(null), 4000);
    }
  };

  const handleStartNewProject = () => {
    if (videoControllerRef.current) {
      videoControllerRef.current.pause();
    }
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
    setLyrics([]);
    setAudioUrl('');
    setAudioDuration(0);
    setBeats([]);
    setCymbals([]);
    setCurrentTime(0);
    setSongInfo({ title: '', artist: '', coverUrl: '' });
    setTheme(INITIAL_THEME);
    goToStep(1);
    setNotification('Nuevo proyecto iniciado.');
    setTimeout(() => setNotification(null), 2500);
  };

  const handleExportProject = async () => {
    const projectData: VideoProject = {
      version: 2,
      title: songInfo.title || 'Proyecto sin título',
      artist: songInfo.artist || 'Artista desconocido',
      audioUrl: audioUrl && !audioUrl.startsWith('blob:') ? audioUrl : '',
      audioDuration,
      beats,
      cymbals,
      lyrics,
      theme,
    };

    const cleanTitle = (songInfo.title || 'proyecto').replace(/[^a-zA-Z0-9_-]/g, '_');
    const cleanArtist = (songInfo.artist || '').replace(/[^a-zA-Z0-9_-]/g, '_');
    const fileName = cleanArtist ? `${cleanArtist}-${cleanTitle}.json` : `${cleanTitle}.json`;

    try {
      const res = await fetch('/api/project/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectData, fileName }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Error al guardar el archivo en el servidor.');
      }

      setNotification(`Proyecto "${songInfo.title || 'Canción'}" guardado.`);
      setTimeout(() => setNotification(null), 3500);
    } catch (err: unknown) {
      const error = err as Error;
      setNotification(`Error al guardar: ${error.message}`);
      setTimeout(() => setNotification(null), 4000);
    }
  };

  const applyProjectData = (parsed: Partial<VideoProject>, defaultName: string) => {
    if (!parsed.lyrics || !Array.isArray(parsed.lyrics)) {
      throw new Error('El archivo no contiene versos válidos.');
    }

    setLyrics(parsed.lyrics);

    if (parsed.theme) {
      setTheme((prev) => ({ ...prev, ...parsed.theme }));
    }

    if (parsed.title || parsed.artist) {
      setSongInfo({
        title: parsed.title || 'Canción',
        artist: parsed.artist || '',
      });
    }

    if (parsed.audioDuration && !isNaN(parsed.audioDuration)) {
      setAudioDuration(parsed.audioDuration);
    }

    if (parsed.beats && Array.isArray(parsed.beats)) {
      setBeats(parsed.beats);
    }

    if (parsed.cymbals && Array.isArray(parsed.cymbals)) {
      setCymbals(parsed.cymbals);
    }

    if (parsed.audioUrl && typeof parsed.audioUrl === 'string' && !parsed.audioUrl.startsWith('blob:')) {
      setAudioUrl(parsed.audioUrl);
    }

    setNotification(`Proyecto "${parsed.title || defaultName}" cargado.`);
    setTimeout(() => setNotification(null), 3500);

    goToStep(2);
  };

  const handleOpenImportModal = async () => {
    setIsLoadingProjects(true);
    setShowImportModal(true);
    try {
      const res = await fetch('/api/project/list');
      const data = await res.json();
      if (data.projects && Array.isArray(data.projects)) {
        setSavedProjectsList(data.projects);
      }
    } catch (e) {
      console.warn('Error cargando lista de proyectos:', e);
    } finally {
      setIsLoadingProjects(false);
    }
  };

  const handleLoadSavedProject = async (filePath: string) => {
    try {
      const res = await fetch(filePath);
      if (!res.ok) throw new Error('No se pudo leer el archivo de proyecto.');
      const parsed = await res.json();
      applyProjectData(parsed, filePath.split('/').pop() || 'proyecto.json');
      setShowImportModal(false);
    } catch (err: unknown) {
      const error = err as Error;
      setNotification(`Error cargando proyecto: ${error.message}`);
      setTimeout(() => setNotification(null), 4000);
    }
  };

  const handleDeleteProject = async (fileName: string, projectTitle: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm(`¿Eliminar proyecto "${projectTitle}"?`)) return;

    try {
      const res = await fetch('/api/project/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileName }),
      });
      if (res.ok) {
        setSavedProjectsList((prev) => prev.filter((p) => p.fileName !== fileName));
        setNotification(`Proyecto "${projectTitle}" eliminado.`);
      }
    } catch (err: unknown) {
      const error = err as Error;
      setNotification(`Error eliminando: ${error.message}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-ground text-ink selection:bg-ink selection:text-ground">
      {/* Audio Element Global */}
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onEnded={() => setIsPlaying(false)}
        />
      )}

      {/* 1. STUDIO MASTER NAVIGATION BAR */}
      <header className="sticky top-0 z-50 px-4 sm:px-8 h-14 bg-ground/95 backdrop-blur-md border-b border-hairline/70 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="group flex items-center gap-2 hover:opacity-85 transition-opacity"
            title="Volver al Showcase"
          >
            <div className="w-7 h-7 rounded-full bg-ground-dimmer border border-hairline/80 flex items-center justify-center text-ink-secondary group-hover:text-ink group-hover:border-signal transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" />
            </div>
            <div className="flex items-baseline">
              <span className="font-display text-sm tracking-tight font-black text-ink">
                STARDUST
              </span>
              <span className="text-signal text-sm leading-none font-bold">.STUDIO</span>
            </div>
          </Link>

          {/* Stepper de Fases */}
          <div className="hidden md:flex items-center gap-1 bg-ground-dimmer/70 p-1 rounded-full border border-hairline/60 ml-2">
            <button
              type="button"
              onClick={() => goToStep(1)}
              className={`h-7 px-3 rounded-full text-xs font-mono transition-all cursor-pointer ${
                currentStep === 1 ? 'bg-ink text-ground font-bold shadow-sm' : 'text-ink-secondary hover:text-ink'
              }`}
            >
              01 INGESTA
            </button>
            <span className="text-ink-muted text-xs">/</span>
            <button
              type="button"
              onClick={() => {
                if (lyrics.length > 0) goToStep(2);
              }}
              disabled={lyrics.length === 0}
              className={`h-7 px-3 rounded-full text-xs font-mono transition-all disabled:opacity-40 cursor-pointer ${
                currentStep === 2 ? 'bg-ink text-ground font-bold shadow-sm' : 'text-ink-secondary hover:text-ink'
              }`}
            >
              02 SINCRONIZACIÓN
            </button>
            <span className="text-ink-muted text-xs">/</span>
            <button
              type="button"
              onClick={() => {
                if (lyrics.length > 0) goToStep(3);
              }}
              disabled={lyrics.length === 0}
              className={`h-7 px-3 rounded-full text-xs font-mono transition-all disabled:opacity-40 cursor-pointer ${
                currentStep === 3 ? 'bg-ink text-ground font-bold shadow-sm' : 'text-ink-secondary hover:text-ink'
              }`}
            >
              03 COMPOSICIÓN
            </button>
          </div>
        </div>

        {/* Acciones de Sesión Globales */}
        <div className="flex items-center gap-2.5">
          {songInfo.title && (
            <div className="hidden lg:flex items-center gap-1.5 font-mono text-xs text-ink-secondary pr-2 border-r border-hairline/60">
              <span className="w-1.5 h-1.5 rounded-full bg-signal" />
              <span className="font-bold text-ink truncate max-w-[200px]">{songInfo.title}</span>
            </div>
          )}

          {hasActiveProject && (
            <button
              type="button"
              onClick={handleExportProject}
              className="pill-button pill-secondary h-8 px-3 text-xs flex items-center gap-1.5 cursor-pointer font-medium"
              title="Guardar sesión actual en disco"
            >
              <Save className="w-3.5 h-3.5 text-signal" />
              <span className="hidden sm:inline">Guardar</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleOpenImportModal}
            className="pill-button pill-secondary h-8 px-3 text-xs flex items-center gap-1.5 cursor-pointer font-medium"
            title="Explorar o gestionar proyectos"
          >
            <FolderOpen className="w-3.5 h-3.5 text-signal" />
            <span className="hidden sm:inline">Proyectos</span>
          </button>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* PASO 1: INGESTA UNIFICADA                                                */}
      {/* ========================================================================= */}
      {currentStep === 1 && (
        <main className="flex-1 py-12 px-4 sm:px-8 max-w-4xl mx-auto w-full space-y-6">
          <div className="text-center space-y-3 pb-6 border-b border-hairline">
            <div className="font-mono-meta text-signal flex items-center justify-center gap-2">
              <span className="w-1.5 h-1.5 bg-signal" />
              <span>PASO 01 // ESTACIÓN DE INGESTA AUDIO-LÍRICA</span>
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-black text-ink tracking-tight uppercase">
              SELECCIONA O IMPORTA TU PISTA
            </h1>
            <p className="font-mono text-xs text-ink-secondary max-w-lg mx-auto leading-relaxed">
              Ingresa el título para consultar el catálogo sincronizado o carga tu archivo master local.
            </p>

            {hasActiveProject && (
              <div className="pt-2 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className="pill-button pill-primary h-8 px-4 text-xs font-mono"
                >
                  Continuar sesión con "{songInfo.title || 'Proyecto'}"
                </button>
              </div>
            )}
          </div>

          <StudioUnifiedIngest
            onImportSuccess={handleImportSuccess}
            onStatusChange={setNotification}
          />
        </main>
      )}

      {/* ========================================================================= */}
      {/* PASO 2: ALIGNMENT & SYNC LAB                                             */}
      {/* ========================================================================= */}
      {currentStep === 2 && (
        <main className="flex-1 py-6 px-3 sm:px-6 max-w-[1560px] mx-auto w-full">
          <LyricsReviewStep
            lyrics={lyrics}
            onUpdateLyrics={handleUpdateLyrics}
            songInfo={songInfo}
            audioUrl={audioUrl}
            audioDuration={audioDuration}
            currentTime={currentTime}
            isPlaying={isPlaying}
            onTogglePlay={togglePlayAudio}
            onSeek={handleSeek}
            onProceedToEditor={() => goToStep(3)}
            onBackToSearch={() => goToStep(1)}
            onAudioUpload={handleAudioFileSelect}
            onAudioUrlAttached={handleAudioUrlAttached}
            onSaveProject={handleExportProject}
            onOpenAudioModal={() => setShowAudioModal(true)}
          />
        </main>
      )}

      {/* ========================================================================= */}
      {/* PASO 3: MASTER COMPOSITOR SPLIT-VIEW (REMOTION + DOCKED INSPECTOR)       */}
      {/* ========================================================================= */}
      {currentStep === 3 && (
        <main className="flex-1 py-4 px-3 sm:px-6 max-w-[1560px] mx-auto w-full space-y-4">
          {/* Subheader Operacional de Renderizado */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-hairline/60 pb-3">
            <div className="flex items-center gap-3">
              <h1 className="font-display text-lg font-bold text-ink">
                {songInfo.title || 'Composición Final'}
              </h1>
              {songInfo.artist && (
                <span className="text-xs text-ink-secondary">
                  · {songInfo.artist}
                </span>
              )}
              <span className="font-mono text-xs text-ink-muted bg-ground-dimmer px-2.5 py-0.5 rounded-full">
                {audioDuration > 0 ? `${audioDuration.toFixed(1)}s` : '0s'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExportVideo}
                disabled={isRendering}
                className="pill-button pill-primary h-9 px-4 text-xs font-bold flex items-center gap-2 cursor-pointer shadow-sm hover:opacity-95"
              >
                {isRendering ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Exportando...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" />
                    <span>Exportar Video MP4</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* NIVEL 1: MONITOR DE VIDEO Y TELEPROMPTER EN VIVO (GRID 2 COLUMNAS EQUILIBRADAS) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* Monitor Remotion Master (6/12) */}
            <div className="lg:col-span-6 flex flex-col">
              <VideoPreviewPlayer
                lyrics={lyrics}
                theme={theme}
                audioUrl={audioUrl}
                audioDuration={audioDuration}
                beats={beats}
                cymbals={cymbals}
                onChangeAspectRatio={(ratio) =>
                  setTheme((prev) => ({
                    ...prev,
                    aspectRatio: ratio,
                  }))
                }
                onTimeUpdate={setCurrentTime}
                onPlayStateChange={setIsPlaying}
                controllerRef={videoControllerRef}
              />
            </div>

            {/* Teleprompter HUD en Vivo (6/12) */}
            <div className="lg:col-span-6 flex flex-col">
              <StudioLyricsMonitor
                lyrics={lyrics}
                onUpdateLyrics={handleUpdateLyrics}
                currentTime={currentTime}
                audioDuration={audioDuration}
                onSeek={handleSeek}
                onTogglePlay={togglePlayAudio}
                isPlaying={isPlaying}
              />
            </div>
          </div>

          {/* NIVEL 2: BENTO GRID DE PERSONALIZACIÓN Y AUDIO FX */}
          <div className="pt-2">
            <ThemeCustomizer
              theme={theme}
              onChangeTheme={(updated) => setTheme((prev) => ({ ...prev, ...updated }))}
            />
          </div>
        </main>
      )}

      {/* Floating Status Notification */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 pointer-events-none flex items-center gap-2 px-3.5 py-2 bg-ink text-ground text-xs font-mono shadow-xl animate-in fade-in">
          <span className="w-1.5 h-1.5 bg-signal shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Modal de Renderizado Remotion */}
      {isRendering && activeJobId && (
        <RenderProgressModal
          jobId={activeJobId}
          songTitle={songInfo.title || 'Canción'}
          artist={songInfo.artist || 'Artista'}
          aspectRatio={theme.aspectRatio}
          onClose={() => {
            setIsRendering(false);
            setActiveJobId(null);
          }}
          onSuccess={() => {
            setNotification('Render completado exitosamente.');
            setTimeout(() => setNotification(null), 4000);
          }}
        />
      )}

      {/* Modal de Gestión y Reemplazo de Pista de Audio */}
      <AudioSourceModal
        isOpen={showAudioModal}
        onClose={() => setShowAudioModal(false)}
        songInfo={songInfo}
        currentAudioUrl={audioUrl}
        currentDuration={audioDuration}
        onAudioFileSelect={handleAudioFileSelect}
        onAudioUrlAttached={handleAudioUrlAttached}
        onApplyGlobalOffset={handleApplyGlobalOffset}
        hasLyrics={lyrics.length > 0}
      />

      {/* Modal de Abrir o Gestionar Proyectos */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 bg-ink/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-ground text-ink rounded-2xl border border-hairline/80 max-w-lg w-full p-5 sm:p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-hairline/60 pb-3">
              <div className="font-display text-sm font-bold flex items-center gap-2">
                <FolderOpen className="w-4 h-4 text-signal" />
                <span>PROYECTOS</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowImportModal(false);
                    handleStartNewProject();
                  }}
                  className="pill-button pill-primary h-7 px-3 text-xs flex items-center gap-1.5 cursor-pointer font-semibold"
                  title="Crear un nuevo proyecto desde cero"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Nuevo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowImportModal(false)}
                  className="text-xs text-ink-muted hover:text-ink font-mono px-2 py-1 rounded-md hover:bg-ground-dimmer cursor-pointer"
                >
                  ✕ Cerrar
                </button>
              </div>
            </div>

            {isLoadingProjects ? (
              <div className="py-8 flex flex-col items-center justify-center gap-2 text-xs text-ink-muted font-mono">
                <Loader2 className="w-5 h-5 animate-spin text-signal" />
                <span>Consultando almacenamiento local...</span>
              </div>
            ) : savedProjectsList.length === 0 ? (
              <div className="py-8 text-center text-xs text-ink-muted">
                No hay proyectos guardados en el disco aún. ¡Crea uno nuevo!
              </div>
            ) : (
              <div className="space-y-1 max-h-72 overflow-y-auto pr-1">
                {savedProjectsList.map((p) => (
                  <div
                    key={p.fileName}
                    onClick={() => handleLoadSavedProject(p.filePath)}
                    className="p-3 rounded-xl hover:bg-ground-dimmer transition cursor-pointer flex items-center justify-between gap-3 text-xs border border-transparent hover:border-hairline/60"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-ink truncate text-sm">{p.title}</div>
                      <div className="text-xs text-ink-secondary truncate">
                        {p.artist || 'Artista no especificado'} · {p.lyricsCount ?? 0} versos
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => handleDeleteProject(p.fileName, p.title, e)}
                        className="text-ink-muted hover:text-red-500 p-1.5 rounded-lg hover:bg-red-500/10 cursor-pointer transition-colors"
                        title="Eliminar proyecto"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function StudioPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-ground flex items-center justify-center font-mono text-xs text-ink-muted">
          CARGANDO STARDUST STUDIO // REMOTION ENGINE...
        </div>
      }
    >
      <StudioPageContent />
    </Suspense>
  );
}
