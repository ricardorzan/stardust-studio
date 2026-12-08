'use client';

import React, { useState, useRef, Suspense } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { SegmentedControl, SegmentedControlItem } from '@ui-sdk/react/segmented-control';
import { AppTopBar } from '@/components/AppTopBar';
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '@ui-sdk/react/alert-dialog';
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@ui-sdk/react/dialog';
import { Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs';
import { LyricLine, VideoTheme, VideoProject } from '@/types/lyrics';
import { analyzeAudioBeats } from '@/lib/audioAnalyzer';
import { notify } from '@/lib/toaster';
import { StudioAgentBridge } from '@/components/StudioAgentBridge';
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
  FolderOpen,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';

const VideoPreviewPlayer = dynamicImport(
  () => import('@/components/VideoPreviewPlayer').then((mod) => mod.VideoPreviewPlayer),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-80 bg-ground border border-hairline flex items-center justify-center text-ink-secondary text-xs font-mono">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-signal" />
          <span>INICIALIZANDO MONITOR REMOTION...</span>
        </div>
      </div>
    ),
  }
);

const INITIAL_THEME: VideoTheme = {
  aspectRatio: '16:9',
  fps: 30,
  backgroundType: 'gradient',
  gradientPreset: 'stardust-nocturnal',
  accentColor: '#F3D37A',
  highlightColor: '#F3D37A',
  textColor: '#F2F6F7',
  fontSize: 56,
  secondaryFontSize: 38,
  showOriginal: true,
  showTranslation: true,
  enableBeatEffect: true,
  enableEdgePulse: true,
  edgePulseColor: '#09191E',
  enableCymbalShimmer: true,
  beatSensitivity: 0.5,
  fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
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
  fontPreset: 'stardust-editorial',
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
  const [projectPendingDelete, setProjectPendingDelete] = useState<{
    fileName: string;
    title: string;
  } | null>(null);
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
      notify.success(`Audio decodificado: ${analysis.beats.length} transientes detectados.`);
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

    notify.success('Audio vinculado y reproductor activado.');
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

    notify.success(`"${data.title || 'Canción'}" cargada en el workspace.`);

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
    notify.info(
      `Desfase de ${offsetSeconds > 0 ? `+${offsetSeconds}` : offsetSeconds}s aplicado a ${lyrics.length} versos.`
    );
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
      notify.error('No hay versos para renderizar el video.');
      return;
    }

    setIsRendering(true);
    setActiveJobId(null);
    notify.info('Iniciando pipeline de render Remotion...');

    try {
      const exportTitle = songInfo.title || 'Canción';
      const exportFps = theme.fps === 60 ? 60 : 30;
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
          title: exportTitle,
          songTitle: exportTitle,
          artist: songInfo.artist || 'Artista',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Error al iniciar el renderizado del video.');
      }

      if (data.jobId) {
        setActiveJobId(data.jobId);
        notify.info(`Render iniciado en background a ${exportFps} FPS.`);
      }
    } catch (err: unknown) {
      const error = err as Error;
      console.error(error);
      notify.error(`Error: ${error.message}`);
      setIsRendering(false);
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
    notify.info('Nuevo proyecto iniciado.');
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

      notify.success(`Proyecto "${songInfo.title || 'Canción'}" guardado.`);
    } catch (err: unknown) {
      const error = err as Error;
      notify.error(`Error al guardar: ${error.message}`);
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

    notify.success(`Proyecto "${parsed.title || defaultName}" cargado.`);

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
      notify.error(`Error cargando proyecto: ${error.message}`);
    }
  };

  const handleRequestDeleteProject = (fileName: string, projectTitle: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setProjectPendingDelete({ fileName, title: projectTitle });
  };

  const handleConfirmDeleteProject = async () => {
    if (!projectPendingDelete) return;
    const { fileName, title: projectTitle } = projectPendingDelete;
    setProjectPendingDelete(null);

    try {
      const res = await fetch('/api/project/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileName }),
      });
      if (res.ok) {
        setSavedProjectsList((prev) => prev.filter((p) => p.fileName !== fileName));
        notify.success(`Proyecto "${projectTitle}" eliminado.`);
      } else {
        throw new Error('No se pudo eliminar el proyecto.');
      }
    } catch (err: unknown) {
      const error = err as Error;
      notify.error(`Error eliminando: ${error.message}`);
    }
  };

  return (
    <Tabs
      value={String(currentStep)}
      onValueChange={(next) => {
        if (next === '1' || next === '2' || next === '3') {
          const target = Number(next) as 1 | 2 | 3;
          if (target !== 1 && lyrics.length === 0) return;
          goToStep(target);
        }
      }}
      className="min-h-screen flex flex-col bg-ground text-ink selection:bg-ink selection:text-ground"
    >
      <StudioAgentBridge />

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
      <AppTopBar
        surface="STUDIO"
        centerSlot={
          <TabsList
            aria-label="Fases de Stardust Studio"
            className="flex items-center gap-1 bg-ground-dimmer/70 p-1 rounded-full border border-hairline/60"
          >
            <TabsTab
              value="1"
              className="h-7 px-3 rounded-full text-xs font-mono transition-all cursor-pointer text-ink-secondary hover:text-ink data-[selected]:bg-signal data-[selected]:text-ground data-[selected]:font-bold data-[selected]:shadow-sm"
            >
              01 INGESTA
            </TabsTab>
            <span className="text-ink-muted text-xs" aria-hidden="true">/</span>
            <TabsTab
              value="2"
              disabled={lyrics.length === 0}
              className="h-7 px-3 rounded-full text-xs font-mono transition-all disabled:opacity-40 cursor-pointer text-ink-secondary hover:text-ink data-[selected]:bg-signal data-[selected]:text-ground data-[selected]:font-bold data-[selected]:shadow-sm"
            >
              02 SINCRONIZACIÓN
            </TabsTab>
            <span className="text-ink-muted text-xs" aria-hidden="true">/</span>
            <TabsTab
              value="3"
              disabled={lyrics.length === 0}
              className="h-7 px-3 rounded-full text-xs font-mono transition-all disabled:opacity-40 cursor-pointer text-ink-secondary hover:text-ink data-[selected]:bg-signal data-[selected]:text-ground data-[selected]:font-bold data-[selected]:shadow-sm"
            >
              03 COMPOSICIÓN
            </TabsTab>
          </TabsList>
        }
        rightSlot={
          <div className="flex items-center gap-2">
            {songInfo.title && (
              <div className="hidden xl:flex items-center gap-1.5 font-mono text-xs text-ink-secondary pr-2 border-r border-hairline/60">
                <span className="w-1.5 h-1.5 rounded-full bg-signal" />
                <span className="font-bold text-ink truncate max-w-[160px]">{songInfo.title}</span>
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
        }
      />

      {/* ========================================================================= */}
      {/* PASO 1: INGESTA UNIFICADA                                                */}
      {/* ========================================================================= */}
      <TabsPanel value="1" className="flex-1 flex flex-col">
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
                  Continuar sesión con &ldquo;{songInfo.title || 'Proyecto'}&rdquo;
                </button>
              </div>
            )}
          </div>

          <StudioUnifiedIngest
            onImportSuccess={handleImportSuccess}
            onStatusChange={(msg) => {
              if (msg) notify.info(msg);
            }}
          />
        </main>
      </TabsPanel>

      {/* ========================================================================= */}
      {/* PASO 2: ALIGNMENT & SYNC LAB                                             */}
      {/* ========================================================================= */}
      <TabsPanel value="2" className="flex-1 flex flex-col">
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
      </TabsPanel>

      {/* ========================================================================= */}
      {/* PASO 3: MASTER COMPOSITOR SPLIT-VIEW (REMOTION + DOCKED INSPECTOR)       */}
      {/* ========================================================================= */}
      <TabsPanel value="3" className="flex-1 flex flex-col">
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

            <div className="flex items-center gap-2.5">
              <SegmentedControl
                aria-label="Cuadros por segundo"
                value={String(theme.fps === 60 ? 60 : 30)}
                onValueChange={(next) => {
                  const nextFps = next === '60' ? 60 : 30;
                  setTheme((prev) => ({ ...prev, fps: nextFps }));
                }}
                className="flex items-center gap-1 bg-ground-dimmer/70 p-1 rounded-full border border-hairline/60 font-mono text-[11px]"
              >
                <SegmentedControlItem
                  value="30"
                  className="h-7 px-2.5 rounded-full transition-all cursor-pointer text-ink-secondary hover:text-ink data-[checked]:bg-signal data-[checked]:text-ground data-[checked]:font-bold"
                >
                  30 FPS
                </SegmentedControlItem>
                <SegmentedControlItem
                  value="60"
                  className="h-7 px-2.5 rounded-full transition-all cursor-pointer text-ink-secondary hover:text-ink data-[checked]:bg-signal data-[checked]:text-ground data-[checked]:font-bold"
                >
                  60 FPS
                </SegmentedControlItem>
              </SegmentedControl>

              <button
                type="button"
                data-agent-confirm={`Iniciar el renderizado MP4 de Remotion a ${theme.fps === 60 ? 60 : 30} FPS para este proyecto.`}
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
      </TabsPanel>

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
            notify.success('Render completado exitosamente.');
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
      <Dialog open={showImportModal} onOpenChange={setShowImportModal}>
        <DialogBackdrop className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm transition-opacity duration-150 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0" />
        <DialogContent className="fixed inset-0 z-50 m-auto h-fit max-h-[calc(100dvh-2rem)] w-[min(32rem,calc(100%-2rem))] overflow-y-auto overscroll-contain bg-ground text-ink rounded-2xl border border-hairline/80 p-5 sm:p-6 space-y-4 shadow-2xl outline-none">
          <div className="flex items-center justify-between border-b border-hairline/60 pb-3">
            <div>
              <DialogTitle className="font-display text-sm font-bold flex items-center gap-2">
                <FolderOpen className="w-4 h-4 text-signal" aria-hidden="true" />
                <span>PROYECTOS</span>
              </DialogTitle>
              <DialogDescription className="sr-only">
                Lista de sesiones guardadas en disco para abrir o eliminar.
              </DialogDescription>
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
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Nuevo</span>
              </button>
              <DialogClose className="text-xs text-ink-muted hover:text-ink font-mono px-2 py-1 rounded-md hover:bg-ground-dimmer cursor-pointer">
                ✕ Cerrar
              </DialogClose>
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
                      data-agent-confirm={`Eliminar permanentemente el proyecto "${p.title}".`}
                      onClick={(e) => handleRequestDeleteProject(p.fileName, p.title, e)}
                      className="text-ink-muted hover:text-red-500 p-1.5 rounded-lg hover:bg-red-500/10 cursor-pointer transition-colors"
                      title="Eliminar proyecto"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Confirmación accesible de eliminación de proyecto */}
      <AlertDialog
        open={Boolean(projectPendingDelete)}
        onOpenChange={(open) => {
          if (!open) setProjectPendingDelete(null);
        }}
      >
        <AlertDialogBackdrop className="fixed inset-0 z-[110] bg-black/75 backdrop-blur-sm transition-opacity data-[starting-style]:opacity-0 data-[ending-style]:opacity-0" />
        <AlertDialogContent className="fixed inset-0 z-[110] m-auto h-fit max-h-[calc(100dvh-2rem)] w-[min(26rem,calc(100%-2rem))] overflow-y-auto overscroll-contain bg-ground text-ink border border-hairline p-5 sm:p-6 space-y-4 font-mono shadow-2xl outline-none">
          <div className="space-y-1.5 border-b border-hairline pb-3">
            <AlertDialogTitle className="font-display text-sm font-bold text-ink">
              ¿Eliminar proyecto &ldquo;{projectPendingDelete?.title}&rdquo;?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-ink-secondary leading-relaxed">
              Esta acción borrará el archivo JSON guardado en el disco local y no se puede deshacer.
            </AlertDialogDescription>
          </div>
          <div className="flex items-center justify-end gap-2">
            <AlertDialogClose className="pill-button pill-secondary h-8 px-3 text-xs cursor-pointer">
              Cancelar
            </AlertDialogClose>
            <AlertDialogClose
              value="confirm"
              onClick={() => void handleConfirmDeleteProject()}
              className="pill-button h-8 px-4 text-xs cursor-pointer bg-danger text-ground border border-danger font-bold hover:opacity-90"
            >
              Eliminar
            </AlertDialogClose>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </Tabs>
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
