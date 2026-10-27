'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Loader2,
  Music,
  ArrowRight,
  Disc3,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Link2,
  Upload,
  Clock,
} from 'lucide-react';
import { LyricLine } from '@/types/lyrics';
import { GeniusTrackItem } from '@/lib/geniusClient';

interface QuickSongSearchProps {
  onImportSuccess: (data: {
    audioUrl?: string;
    lyrics: LyricLine[];
    title: string;
    artist: string;
    coverUrl?: string;
  }) => void;
  onStatusChange: (status: string | null) => void;
}

interface ProcessState {
  track: GeniusTrackItem | null;
  isOpen: boolean;
  isProcessing: boolean;
  lyricsStatus: 'loading' | 'success' | 'warning' | 'error';
  lyricsMessage: string;
  translationStatus: 'pending' | 'loading' | 'success' | 'warning' | 'error';
  translationMessage: string;
  audioStatus: 'pending' | 'loading' | 'success' | 'warning' | 'error';
  audioMessage: string;
  recoveredLyrics: LyricLine[];
  recoveredTitle: string;
  recoveredArtist: string;
  recoveredCover: string;
  downloadedAudioUrl: string;
  needsAudioFallback: boolean;
  fallbackUrl: string;
  isDownloadingFallback: boolean;
  fallbackError: string | null;
}

export const QuickSongSearch: React.FC<QuickSongSearchProps> = ({
  onImportSuccess,
  onStatusChange,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeniusTrackItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [source, setSource] = useState<'genius' | 'lrclib'>('genius');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const [processState, setProcessState] = useState<ProcessState>({
    track: null,
    isOpen: false,
    isProcessing: false,
    lyricsStatus: 'loading',
    lyricsMessage: 'Consultando bases de datos de LRCLIB y Genius...',
    translationStatus: 'pending',
    translationMessage: 'En cola para traducción con Gemini IA...',
    audioStatus: 'pending',
    audioMessage: 'En cola para descarga de audio oficial con yt-dlp...',
    recoveredLyrics: [],
    recoveredTitle: '',
    recoveredArtist: '',
    recoveredCover: '',
    downloadedAudioUrl: '',
    needsAudioFallback: false,
    fallbackUrl: '',
    isDownloadingFallback: false,
    fallbackError: null,
  });

  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const fallbackFileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleQueryChange = (val: string) => {
    setQuery(val);
    setErrorMsg(null);

    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

    if (!val.trim() || val.trim().length < 2) {
      setResults([]);
      setIsDropdownOpen(false);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    searchTimeoutRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/genius/search?q=${encodeURIComponent(val)}`);
        const data = await res.json();
        if (data.results && Array.isArray(data.results)) {
          setResults(data.results);
          setIsDropdownOpen(data.results.length > 0);
          setSource(data.source || 'genius');
        } else {
          setResults([]);
          setIsDropdownOpen(false);
        }
      } catch (err) {
        console.warn('Error buscando canción:', err);
        setResults([]);
        setIsDropdownOpen(false);
      } finally {
        setIsSearching(false);
      }
    }, 380);
  };

  const handleSelectTrack = async (track: GeniusTrackItem) => {
    setIsDropdownOpen(false);
    setErrorMsg(null);

    setProcessState({
      track,
      isOpen: true,
      isProcessing: true,
      lyricsStatus: 'loading',
      lyricsMessage: `Conectando con LRCLIB y Genius para "${track.title}"...`,
      translationStatus: 'pending',
      translationMessage: 'En cola para traducción con Gemini IA...',
      audioStatus: 'pending',
      audioMessage: 'En cola para descarga de audio con yt-dlp...',
      recoveredLyrics: [],
      recoveredTitle: track.title,
      recoveredArtist: track.artist,
      recoveredCover: track.thumbnailUrl,
      downloadedAudioUrl: '',
      needsAudioFallback: false,
      fallbackUrl: '',
      isDownloadingFallback: false,
      fallbackError: null,
    });

    onStatusChange(`Iniciando importación para "${track.title}"...`);

    try {
      const res = await fetch('/api/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: track.title,
          artist: track.artist,
          geniusUrl: track.url,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'No se pudo procesar la canción seleccionada.');
      }

      const lyricsCount = (data.lyrics || []).length;
      const lyricsSourceLabel =
        data.lyricsSource === 'lrclib-synced'
          ? 'LRCLIB (Marcas de tiempo oficiales)'
          : data.lyricsSource === 'lrclib-plain'
          ? 'LRCLIB (Texto plano)'
          : data.lyricsSource === 'genius-plain'
          ? 'Genius (Texto plano)'
          : 'Fuente alternativa';

      const hasAudio = Boolean(data.audioUrl && data.audioUrl.trim().length > 0);

      setProcessState((prev) => ({
        ...prev,
        isProcessing: false,
        recoveredLyrics: data.lyrics || [],
        recoveredTitle: data.title || track.title,
        recoveredArtist: data.artist || track.artist,
        recoveredCover: data.coverUrl || track.thumbnailUrl,
        downloadedAudioUrl: data.audioUrl || '',
        lyricsStatus: lyricsCount > 0 ? 'success' : 'warning',
        lyricsMessage:
          lyricsCount > 0
            ? `${lyricsCount} versos recuperados con éxito desde ${lyricsSourceLabel}.`
            : 'No se encontraron versos para este tema.',
        translationStatus: data.isTranslated && lyricsCount > 0 ? 'success' : 'warning',
        translationMessage:
          data.isTranslated && lyricsCount > 0
            ? `${lyricsCount} versos traducidos al español con Gemini IA.`
            : 'Traducción omitida o no requerida.',
        audioStatus: hasAudio ? 'success' : 'warning',
        audioMessage: hasAudio
          ? `Audio oficial descargado: "${data.downloadedTrackName || track.title}".`
          : 'No se pudo descargar el audio automáticamente.',
        needsAudioFallback: !hasAudio,
      }));

      if (hasAudio) {
        onStatusChange(`"${track.title}" lista con audio y versos sincronizados.`);
        setTimeout(() => {
          onImportSuccess({
            audioUrl: data.audioUrl,
            lyrics: data.lyrics || [],
            title: data.title || track.title,
            artist: data.artist || track.artist,
            coverUrl: data.coverUrl || track.thumbnailUrl,
          });
          setProcessState((prev) => ({ ...prev, isOpen: false }));
          setQuery('');
          setResults([]);
        }, 1200);
      } else {
        onStatusChange(`Letra recuperada para "${track.title}".`);
      }
    } catch (err: unknown) {
      const error = err as Error;
      console.error(error);
      setProcessState((prev) => ({
        ...prev,
        isProcessing: false,
        lyricsStatus: 'error',
        lyricsMessage: 'Error al contactar con el servicio de importación.',
        audioStatus: 'error',
        audioMessage: error.message || 'Error desconocido.',
      }));
      setErrorMsg(error.message || 'Error en la importación 1-Click.');
    }
  };

  const handleDownloadFallbackAudio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!processState.fallbackUrl.trim()) return;

    setProcessState((prev) => ({
      ...prev,
      isDownloadingFallback: true,
      fallbackError: null,
      audioStatus: 'loading',
      audioMessage: 'Descargando audio desde el enlace proporcionado...',
    }));

    try {
      const res = await fetch('/api/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'download_audio_only',
          url: processState.fallbackUrl.trim(),
          title: processState.recoveredTitle,
          artist: processState.recoveredArtist,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.audioUrl) {
        throw new Error(data.error || 'No se pudo extraer el audio de la URL.');
      }

      setProcessState((prev) => ({
        ...prev,
        isDownloadingFallback: false,
        downloadedAudioUrl: data.audioUrl,
        audioStatus: 'success',
        audioMessage: `Audio descargado con éxito: "${data.downloadedTrackName || processState.recoveredTitle}".`,
        needsAudioFallback: false,
      }));

      setTimeout(() => {
        onImportSuccess({
          audioUrl: data.audioUrl,
          lyrics: processState.recoveredLyrics,
          title: processState.recoveredTitle,
          artist: processState.recoveredArtist,
          coverUrl: processState.recoveredCover,
        });
        setProcessState((prev) => ({ ...prev, isOpen: false }));
        setQuery('');
        setResults([]);
      }, 1000);
    } catch (err: unknown) {
      const error = err as Error;
      setProcessState((prev) => ({
        ...prev,
        isDownloadingFallback: false,
        fallbackError: error.message || 'Fallo al descargar el audio.',
        audioStatus: 'warning',
        audioMessage: 'No se pudo obtener el audio de ese enlace.',
      }));
    }
  };

  const handleLocalFileFallback = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const audioUrl = URL.createObjectURL(file);

    onImportSuccess({
      audioUrl,
      lyrics: processState.recoveredLyrics,
      title: processState.recoveredTitle,
      artist: processState.recoveredArtist,
      coverUrl: processState.recoveredCover,
    });

    setProcessState((prev) => ({
      ...prev,
      downloadedAudioUrl: audioUrl,
      audioStatus: 'success',
      audioMessage: `Archivo local cargado: "${file.name}".`,
      needsAudioFallback: false,
      isOpen: false,
    }));

    setQuery('');
    setResults([]);
  };

  const handleContinueWithoutAudio = () => {
    onImportSuccess({
      audioUrl: '',
      lyrics: processState.recoveredLyrics,
      title: processState.recoveredTitle,
      artist: processState.recoveredArtist,
      coverUrl: processState.recoveredCover,
    });

    setProcessState((prev) => ({ ...prev, isOpen: false }));
    setQuery('');
    setResults([]);
  };

  return (
    <div
      ref={wrapperRef}
      className="bg-ground text-ink border border-hairline p-6 space-y-4"
    >
      {/* Header del Buscador */}
      <div className="flex items-center justify-between pb-3 hairline-b">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-ground-dimmer border border-hairline text-ink flex items-center justify-center flex-shrink-0">
            <Disc3 className="w-4 h-4 text-signal" />
          </div>
          <div>
            <h3 className="font-display text-sm tracking-tight text-ink flex items-center gap-1.5">
              BUSCADOR 1-CLICK // INDEX_SEARCH
            </h3>
            <span className="font-mono text-[11px] text-ink-muted">
              Consulta el catálogo oficial para vincular versos, traducciones y stream de audio.
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {source === 'genius' ? (
            <span className="font-mono-meta text-[10px] text-signal border border-signal px-2 py-0.5">
              GENIUS DIRECT
            </span>
          ) : (
            <span className="font-mono-meta text-[10px] text-signal border border-signal px-2 py-0.5">
              LRCLIB SYNCED
            </span>
          )}
        </div>
      </div>

      {/* Input de Búsqueda */}
      <div className="relative">
        <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          placeholder="Escribe título o artista (ej: The Weeknd Blinding Lights, Arctic Monkeys...)"
          className="w-full bg-ground-dimmer border border-hairline text-ink placeholder:text-ink-muted font-mono text-xs py-3 pl-10 pr-10 focus:outline-none focus:border-signal transition-all"
        />
        {isSearching && (
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
            <Loader2 className="w-4 h-4 animate-spin text-signal" />
          </div>
        )}
      </div>

      {/* Desplegable de Resultados */}
      {isDropdownOpen && results.length > 0 && (
        <div className="bg-ground border border-hairline max-h-72 overflow-y-auto divide-y divide-hairline">
          {results.map((track) => (
            <button
              key={track.id}
              type="button"
              onClick={() => handleSelectTrack(track)}
              className="w-full flex items-center justify-between p-3.5 hover:bg-ground-dimmer text-left transition cursor-pointer group"
            >
              <div className="flex items-center gap-3 min-w-0">
                {track.thumbnailUrl ? (
                  <img
                    src={track.thumbnailUrl}
                    alt={track.title}
                    className="w-10 h-10 object-cover border border-hairline flex-shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 bg-ground-dimmer flex items-center justify-center flex-shrink-0 text-ink-muted">
                    <Music className="w-4 h-4" />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="font-display text-xs text-ink group-hover:text-signal truncate transition-colors">
                    {track.title}
                  </div>
                  <div className="font-mono text-[11px] text-ink-secondary truncate">{track.artist}</div>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                <span className="pill-button pill-signal h-7 px-3 text-[10px]">
                  <span>VINCULAR</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Error inline */}
      {errorMsg && (
        <div className="text-xs text-ink bg-ground-dimmer border border-signal p-3 flex items-center gap-2 font-mono">
          <AlertCircle className="w-4 h-4 text-signal flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* MODAL / PANEL DE PROCESO EN TIEMPO REAL */}
      {processState.isOpen && (
        <div className="fixed inset-0 z-50 bg-ink/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-ground text-ink border border-hairline max-w-lg w-full p-6 space-y-5">
            {/* Cabecera del Proceso */}
            <div className="flex items-start justify-between gap-3 hairline-b pb-4">
              <div className="flex items-center gap-3 min-w-0">
                {processState.track?.thumbnailUrl ? (
                  <img
                    src={processState.track.thumbnailUrl}
                    alt="Cover"
                    className="w-12 h-12 object-cover border border-hairline flex-shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 bg-ground-dimmer border border-hairline text-signal flex items-center justify-center flex-shrink-0">
                    <Music className="w-5 h-5" />
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="font-display text-sm text-ink truncate">
                    {processState.recoveredTitle || processState.track?.title}
                  </h3>
                  <p className="font-mono text-xs text-ink-secondary truncate">
                    {processState.recoveredArtist || processState.track?.artist}
                  </p>
                </div>
              </div>

              {!processState.isProcessing && (
                <button
                  type="button"
                  onClick={() => setProcessState((prev) => ({ ...prev, isOpen: false }))}
                  className="font-mono text-xs text-ink-muted hover:text-ink p-1"
                >
                  [ESC // CERRAR]
                </button>
              )}
            </div>

            {/* Los 3 Pasos con Estado Real */}
            <div className="space-y-3 font-mono">
              {/* Paso 1: Letras */}
              <div className="flex items-start gap-3 p-3 bg-ground-dimmer border border-hairline">
                <div className="mt-0.5">
                  {processState.lyricsStatus === 'loading' && <Loader2 className="w-4 h-4 animate-spin text-signal" />}
                  {processState.lyricsStatus === 'success' && <CheckCircle2 className="w-4 h-4 text-signal" />}
                  {processState.lyricsStatus === 'warning' && <AlertTriangle className="w-4 h-4 text-ink-secondary" />}
                  {processState.lyricsStatus === 'error' && <AlertCircle className="w-4 h-4 text-ink" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-ink">1. EXTRACCIÓN DE LETRAS</span>
                    <span className="text-[10px] text-ink-muted">LRCLIB / GENIUS</span>
                  </div>
                  <p className="text-[11px] text-ink-secondary mt-0.5">{processState.lyricsMessage}</p>
                </div>
              </div>

              {/* Paso 2: Traducción */}
              <div className="flex items-start gap-3 p-3 bg-ground-dimmer border border-hairline">
                <div className="mt-0.5">
                  {processState.translationStatus === 'pending' && <Clock className="w-4 h-4 text-ink-muted" />}
                  {processState.translationStatus === 'loading' && <Loader2 className="w-4 h-4 animate-spin text-signal" />}
                  {processState.translationStatus === 'success' && <CheckCircle2 className="w-4 h-4 text-signal" />}
                  {processState.translationStatus === 'warning' && <AlertTriangle className="w-4 h-4 text-ink-secondary" />}
                  {processState.translationStatus === 'error' && <AlertCircle className="w-4 h-4 text-ink" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-ink">2. TRADUCCIÓN LÍRICA CONCURRENTE</span>
                    <span className="text-[10px] text-ink-muted">GEMINI AI</span>
                  </div>
                  <p className="text-[11px] text-ink-secondary mt-0.5">{processState.translationMessage}</p>
                </div>
              </div>

              {/* Paso 3: Descarga de Audio */}
              <div className="flex items-start gap-3 p-3 bg-ground-dimmer border border-hairline">
                <div className="mt-0.5">
                  {processState.audioStatus === 'pending' && <Clock className="w-4 h-4 text-ink-muted" />}
                  {processState.audioStatus === 'loading' && <Loader2 className="w-4 h-4 animate-spin text-signal" />}
                  {processState.audioStatus === 'success' && <CheckCircle2 className="w-4 h-4 text-signal" />}
                  {processState.audioStatus === 'warning' && <AlertTriangle className="w-4 h-4 text-ink-secondary" />}
                  {processState.audioStatus === 'error' && <AlertCircle className="w-4 h-4 text-ink" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-ink">3. DESCARGA DE MASTER AUDIO</span>
                    <span className="text-[10px] text-ink-muted">YT-DLP PCM</span>
                  </div>
                  <p className="text-[11px] text-ink-secondary mt-0.5">{processState.audioMessage}</p>
                </div>
              </div>
            </div>

            {/* SECCIÓN DE FALLBACK CUANDO FALTA AUDIO */}
            {processState.needsAudioFallback && (
              <div className="p-4 bg-ground-dimmer border border-hairline space-y-3 font-mono">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-signal flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-ink">
                      Audio no recuperado automáticamente
                    </h4>
                    <p className="text-[11px] text-ink-secondary mt-0.5 leading-relaxed">
                      Inserta un enlace alternativo de YouTube/Spotify o sube un archivo de audio local:
                    </p>
                  </div>
                </div>

                <form onSubmit={handleDownloadFallbackAudio} className="space-y-2">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Link2 className="w-3.5 h-3.5 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={processState.fallbackUrl}
                        onChange={(e) =>
                          setProcessState((prev) => ({ ...prev, fallbackUrl: e.target.value }))
                        }
                        placeholder="https://youtube.com/watch?v=..."
                        disabled={processState.isDownloadingFallback}
                        className="w-full bg-ground border border-hairline text-ink placeholder:text-ink-muted text-xs py-2 pl-9 pr-3 focus:outline-none focus:border-signal"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={processState.isDownloadingFallback || !processState.fallbackUrl.trim()}
                      className="pill-button pill-primary h-9 px-4 text-[10px]"
                    >
                      {processState.isDownloadingFallback ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Descargando...</span>
                        </>
                      ) : (
                        <span>Vincular Audio</span>
                      )}
                    </button>
                  </div>

                  {processState.fallbackError && (
                    <div className="text-[11px] text-signal flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>{processState.fallbackError}</span>
                    </div>
                  )}
                </form>

                <div className="pt-2 hairline-t flex flex-wrap items-center justify-between gap-2">
                  <input
                    ref={fallbackFileInputRef}
                    type="file"
                    accept="audio/*"
                    onChange={handleLocalFileFallback}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fallbackFileInputRef.current?.click()}
                    className="pill-button pill-secondary h-8 px-3 text-[10px]"
                  >
                    <Upload className="w-3.5 h-3.5 text-signal" />
                    <span>Subir archivo MP3 local</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleContinueWithoutAudio}
                    className="text-[11px] text-ink-muted hover:text-ink underline cursor-pointer"
                  >
                    Continuar al editor de letra sin audio por ahora
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
