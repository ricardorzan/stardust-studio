'use client';

import React, { useState, useRef } from 'react';
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
} from '@ui-sdk/react/autocomplete';
import { Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs';
import {
  Search,
  Loader2,
  Music,
  Link2,
  Upload,
  ArrowRight,
  Sparkles,
  AlertCircle,
  FileAudio,
  Radio,
  FileText,
} from 'lucide-react';
import { LyricLine } from '@/types/lyrics';
import { GeniusTrackItem } from '@/lib/geniusClient';

interface StudioUnifiedIngestProps {
  onImportSuccess: (data: {
    audioUrl?: string;
    lyrics: LyricLine[];
    title: string;
    artist: string;
    coverUrl?: string;
  }) => void;
  onStatusChange: (status: string | null) => void;
}

type IngestMode = 'catalog' | 'url' | 'file';

export const StudioUnifiedIngest: React.FC<StudioUnifiedIngestProps> = ({
  onImportSuccess,
  onStatusChange,
}) => {
  const [activeMode, setActiveMode] = useState<IngestMode>('catalog');

  // Modo Catálogo (Genius / LRCLIB)
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeniusTrackItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Modo URL
  const [urlInput, setUrlInput] = useState('');

  // Modo Archivo Local
  const [localFile, setLocalFile] = useState<File | null>(null);
  const [localSongTitle, setLocalSongTitle] = useState('');
  const [localArtist, setLocalArtist] = useState('');
  const [localRawLyrics, setLocalRawLyrics] = useState('');

  // Estado de procesamiento inline
  const [isProcessing, setIsProcessing] = useState(false);
  const [processStage, setProcessStage] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Fallback de audio si no se descargó en catálogo
  const [missingAudioTrack, setMissingAudioTrack] = useState<{
    track: GeniusTrackItem;
    lyrics: LyricLine[];
    coverUrl?: string;
  } | null>(null);
  const [fallbackAudioUrl, setFallbackAudioUrl] = useState('');

  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Búsqueda en catálogo con debounce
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
        } else {
          setResults([]);
          setIsDropdownOpen(false);
        }
      } catch (err) {
        console.warn('Error en búsqueda:', err);
        setResults([]);
        setIsDropdownOpen(false);
      } finally {
        setIsSearching(false);
      }
    }, 320);
  };

  // 1. Ingesta desde Catálogo
  const handleSelectCatalogTrack = async (track: GeniusTrackItem) => {
    setIsDropdownOpen(false);
    setErrorMsg(null);
    setIsProcessing(true);
    setProcessStage(`Localizando marcas sincronizadas para "${track.title}"...`);
    onStatusChange(`Iniciando ingesta de "${track.title}"...`);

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
        throw new Error(data.error || 'No se pudo completar la ingesta de la pista.');
      }

      setProcessStage('Traduciendo versos y sincronizando buffers...');
      const hasAudio = Boolean(data.audioUrl && data.audioUrl.trim().length > 0);

      if (hasAudio) {
        onStatusChange(`"${track.title}" importada con éxito.`);
        setTimeout(() => {
          onImportSuccess({
            audioUrl: data.audioUrl,
            lyrics: data.lyrics || [],
            title: data.title || track.title,
            artist: data.artist || track.artist,
            coverUrl: data.coverUrl || track.thumbnailUrl,
          });
          setIsProcessing(false);
          setQuery('');
        }, 600);
      } else {
        // Falta el audio pero tenemos la letra: permitir ingresar link de youtube o subirlo
        setIsProcessing(false);
        setMissingAudioTrack({
          track,
          lyrics: data.lyrics || [],
          coverUrl: data.coverUrl || track.thumbnailUrl,
        });
        onStatusChange('Letras recuperadas. Proporciona el archivo de audio para continuar.');
      }
    } catch (err: unknown) {
      const error = err as Error;
      console.error(error);
      setIsProcessing(false);
      setErrorMsg(error.message || 'Error durante la ingesta del tema.');
    }
  };

  // Vincular audio fallback al track de catálogo si faltaba
  const handleAttachFallbackAudio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!missingAudioTrack || !fallbackAudioUrl.trim()) return;

    setIsProcessing(true);
    setProcessStage('Descargando audio vinculado...');

    try {
      const res = await fetch('/api/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'download_audio_only',
          url: fallbackAudioUrl.trim(),
          title: missingAudioTrack.track.title,
          artist: missingAudioTrack.track.artist,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo descargar el audio del enlace.');

      onImportSuccess({
        audioUrl: data.audioUrl,
        lyrics: missingAudioTrack.lyrics,
        title: missingAudioTrack.track.title,
        artist: missingAudioTrack.track.artist,
        coverUrl: missingAudioTrack.coverUrl,
      });
      setMissingAudioTrack(null);
    } catch (err: unknown) {
      const error = err as Error;
      setErrorMsg(error.message || 'Fallo al vincular audio.');
    } finally {
      setIsProcessing(false);
    }
  };

  // 2. Ingesta Directa por URL
  const handleImportByUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;

    setIsProcessing(true);
    setErrorMsg(null);
    setProcessStage('Descargando audio y extrayendo metadatos del enlace...');
    onStatusChange('Procesando enlace externo...');

    try {
      const res = await fetch('/api/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlInput.trim() }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al procesar el enlace.');

      setProcessStage('Finalizando preparación de pistas...');
      onImportSuccess({
        audioUrl: data.audioUrl,
        lyrics: data.lyrics || [],
        title: data.title || 'Pista de Audio',
        artist: data.artist || 'Artista',
        coverUrl: data.coverUrl,
      });
      setUrlInput('');
    } catch (err: unknown) {
      const error = err as Error;
      console.error(error);
      setErrorMsg(error.message || 'Error al importar desde la URL.');
    } finally {
      setIsProcessing(false);
    }
  };

  // 3. Ingesta por Archivo Master Local
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLocalFile(file);
    const cleanName = file.name.replace(/\.[^/.]+$/, '');
    if (!localSongTitle) {
      setLocalSongTitle(cleanName);
    }
  };

  const handleProcessLocalMaster = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!localFile && !localRawLyrics.trim()) {
      setErrorMsg('Debes seleccionar un archivo de audio o ingresar la letra.');
      return;
    }

    setIsProcessing(true);
    setErrorMsg(null);
    setProcessStage('Decodificando buffer local y analizando letra...');
    onStatusChange('Procesando archivos locales...');

    try {
      let audioBlobUrl = '';
      if (localFile) {
        audioBlobUrl = URL.createObjectURL(localFile);
      }

      let parsedLyrics: LyricLine[] = [];

      if (localRawLyrics.trim()) {
        setProcessStage('Traduciendo letra con IA...');
        try {
          const transRes = await fetch('/api/ai/translate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              lyrics: localRawLyrics
                .split('\n')
                .map((l) => l.trim())
                .filter(Boolean),
              generateTimings: true,
              audioDuration: 180,
            }),
          });
          const transData = await transRes.json();
          if (transRes.ok && transData.lines) {
            parsedLyrics = transData.lines.map((item: { original: string; translated: string; startTime: number; endTime: number }, idx: number) => ({
              id: `line-${idx + 1}-${Date.now()}`,
              original: item.original || '',
              translated: item.translated || '',
              startTime: item.startTime || idx * 4,
              endTime: item.endTime || idx * 4 + 3.8,
            }));
          }
        } catch (e) {
          console.warn('Error traduciendo letra local:', e);
        }
      }

      if (parsedLyrics.length === 0 && localRawLyrics.trim()) {
        const rawLines = localRawLyrics
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean);
        parsedLyrics = rawLines.map((text, idx) => ({
          id: `line-${idx + 1}-${Date.now()}`,
          original: text,
          translated: text,
          startTime: idx * 4,
          endTime: idx * 4 + 3.8,
        }));
      }

      onImportSuccess({
        audioUrl: audioBlobUrl,
        lyrics: parsedLyrics,
        title: localSongTitle || localFile?.name.replace(/\.[^/.]+$/, '') || 'Master Local',
        artist: localArtist || 'Sesión Local',
      });
    } catch (err: unknown) {
      const error = err as Error;
      setErrorMsg(error.message || 'Error procesando archivo local.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Tabs
      value={activeMode}
      onValueChange={(next) => {
        if (next === 'catalog' || next === 'url' || next === 'file') {
          setActiveMode(next);
          setErrorMsg(null);
        }
      }}
      className="w-full max-w-3xl mx-auto space-y-6"
    >
      {/* Selector de Modo de Ingesta (Tabs UI SDK) */}
      <div className="flex items-center justify-between border-b border-hairline pb-3">
        <TabsList
          aria-label="Modo de ingesta"
          className="flex items-center gap-1 bg-ground-dimmer p-1 border border-hairline"
        >
          <TabsTab
            value="catalog"
            className="pill-button h-8 px-4 text-xs font-mono transition-all flex items-center gap-2 text-ink-secondary hover:text-ink border border-transparent data-[selected]:bg-signal data-[selected]:text-ground data-[selected]:border-signal data-[selected]:font-semibold"
          >
            <Radio className="w-3.5 h-3.5" aria-hidden="true" />
            <span>CATÁLOGO GLOBAL</span>
          </TabsTab>

          <TabsTab
            value="url"
            className="pill-button h-8 px-4 text-xs font-mono transition-all flex items-center gap-2 text-ink-secondary hover:text-ink border border-transparent data-[selected]:bg-signal data-[selected]:text-ground data-[selected]:border-signal data-[selected]:font-semibold"
          >
            <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>ENLACE DIRECTO</span>
          </TabsTab>

          <TabsTab
            value="file"
            className="pill-button h-8 px-4 text-xs font-mono transition-all flex items-center gap-2 text-ink-secondary hover:text-ink border border-transparent data-[selected]:bg-signal data-[selected]:text-ground data-[selected]:border-signal data-[selected]:font-semibold"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>MASTER LOCAL</span>
          </TabsTab>
        </TabsList>

        <span className="font-mono-meta text-ink-muted text-[10px] hidden sm:inline">
          INGEST_DECK // V2.0
        </span>
      </div>

      {/* MODAL / PANTALLA INLINE DE AUDIOCONTROL SI FALTA AUDIO EN CATÁLOGO */}
      {missingAudioTrack && (
        <div className="p-4 bg-ground border border-signal/40 space-y-3 font-mono animate-in fade-in">
          <div className="flex items-center justify-between pb-2 border-b border-hairline">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-signal" />
              <span className="font-display text-sm font-bold text-ink">
                VINCULAR AUDIO PARA "{missingAudioTrack.track.title.toUpperCase()}"
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMissingAudioTrack(null)}
              className="text-xs text-ink-muted hover:text-ink"
            >
              [CANCELAR]
            </button>
          </div>
          <p className="text-xs text-ink-secondary leading-relaxed">
            Las letras y marcas de tiempo oficiales están listas ({missingAudioTrack.lyrics.length} versos).
            Pega una URL de YouTube/Spotify para descargar el audio o continúa subiendo tu archivo local:
          </p>
          <form onSubmit={handleAttachFallbackAudio} className="flex gap-2">
            <input
              type="text"
              placeholder="https://www.youtube.com/watch?v=..."
              value={fallbackAudioUrl}
              onChange={(e) => setFallbackAudioUrl(e.target.value)}
              disabled={isProcessing}
              className="flex-1 bg-ground-dimmer border border-hairline px-3 py-2 text-xs text-ink focus:outline-none focus:border-signal"
            />
            <button
              type="submit"
              disabled={isProcessing || !fallbackAudioUrl.trim()}
              className="pill-button pill-primary h-9 px-4 text-xs flex items-center gap-2"
            >
              {isProcessing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ArrowRight className="w-3.5 h-3.5" />}
              <span>Vincular</span>
            </button>
          </form>
        </div>
      )}

      {/* FEEDBACK DE PROCESAMIENTO TÉCNICO INLINE */}
      {isProcessing && (
        <div className="p-4 bg-ground border border-signal flex items-center justify-between text-xs font-mono shadow-sm animate-in fade-in">
          <div className="flex items-center gap-3">
            <Loader2 className="w-4 h-4 text-signal animate-spin shrink-0" />
            <div className="space-y-0.5">
              <span className="text-signal font-bold uppercase tracking-wider text-[10px]">
                PROCESANDO INGESTA AUTOMÁTICA
              </span>
              <p className="text-ink text-xs">{processStage || 'Conectando con el pipeline...'}</p>
            </div>
          </div>
          <span className="font-mono-meta text-[10px] text-ink-muted hidden md:inline">
            REMOTION_STARDUST_SYNC
          </span>
        </div>
      )}

      {/* ERROR FEEDBACK */}
      {errorMsg && (
        <div className="p-3 bg-red-500/10 border border-red-500/30 flex items-center gap-3 text-xs font-mono text-red-600">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* MODO 1: BÚSQUEDA EN CATÁLOGO */}
      <TabsPanel value="catalog">
        {!missingAudioTrack && (
          <div className="relative space-y-4">
            <Autocomplete
              filter={false}
              autoHighlight
              value={query}
              open={isDropdownOpen && results.length > 0 && !isProcessing}
              status={isSearching ? 'loading' : 'idle'}
              disabled={isProcessing}
              onOpenChange={(next) => {
                if (!next) setIsDropdownOpen(false);
                else if (results.length > 0) setIsDropdownOpen(true);
              }}
              onValueChange={(next, details) => {
                if (details.reason === 'item-press' && details.item) {
                  const chosen = results.find(
                    (t, idx) => String(t.id ?? idx) === details.item?.value
                  );
                  if (chosen) {
                    handleSelectCatalogTrack(chosen);
                    return;
                  }
                }
                handleQueryChange(next);
              }}
            >
              <div className="flex items-center bg-ground-dimmer border border-hairline focus-within:border-ink focus-within:bg-ground transition-colors px-4 py-3.5">
                <span className="font-mono text-signal text-sm mr-3 font-bold select-none">&gt;</span>
                <AutocompleteInput
                  aria-label="Buscar canción o artista en catálogo"
                  placeholder="Escribe el nombre de la canción o artista (ej: Bohemian Rhapsody, Billie Eilish)..."
                  className="w-full bg-transparent text-ink placeholder:text-ink-muted text-sm font-mono focus:outline-none"
                />
                {isSearching ? (
                  <Loader2 className="w-4 h-4 text-signal animate-spin shrink-0" />
                ) : (
                  <Search className="w-4 h-4 text-ink-muted shrink-0" />
                )}
              </div>

              <AutocompleteContent
                side="bottom"
                align="start"
                sideOffset={4}
                className="w-(--anchor-width) z-50 bg-ground border border-hairline shadow-2xl max-h-96 overflow-y-auto outline-none"
              >
                <div className="px-3 py-1.5 bg-ground-dimmer font-mono-meta text-[10px] text-ink-muted flex items-center justify-between border-b border-hairline">
                  <span>RESULTADOS LRCLIB // GENIUS ({results.length})</span>
                  <span>[ENTER PARA SELECCIONAR]</span>
                </div>
                <AutocompleteEmpty className="px-4 py-3 text-xs font-mono text-ink-muted">
                  Sin coincidencias en catálogo.
                </AutocompleteEmpty>
                <AutocompleteList className="divide-y divide-hairline">
                  {results.map((track, idx) => (
                    <AutocompleteItem
                      key={`${track.id}-${idx}`}
                      value={String(track.id ?? idx)}
                      label={`${track.title} — ${track.artist}`}
                      className="w-full text-left px-4 py-3 flex items-center justify-between gap-4 transition-colors font-mono cursor-pointer hover:bg-ground-dimmer/60 data-[highlighted]:bg-ground-dimmer outline-none"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {track.thumbnailUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={track.thumbnailUrl}
                            alt="cover"
                            className="w-9 h-9 object-cover border border-hairline shrink-0"
                          />
                        ) : (
                          <div className="w-9 h-9 bg-ground-dimmer border border-hairline flex items-center justify-center shrink-0">
                            <Music className="w-4 h-4 text-ink-muted" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-ink truncate">{track.title}</div>
                          <div className="text-[11px] text-ink-secondary truncate">{track.artist}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono-meta text-[9px] text-signal bg-signal/10 px-2 py-0.5 border border-signal/20">
                          AUTO-SYNC
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-ink-muted" />
                      </div>
                    </AutocompleteItem>
                  ))}
                </AutocompleteList>
              </AutocompleteContent>
            </Autocomplete>

            <div className="flex flex-wrap items-center gap-2 pt-1 font-mono-meta text-[10px] text-ink-muted">
              <span>SUGERENCIAS:</span>
              {['Starboy', 'Blinding Lights', 'Coldplay Fix You', 'Adele Hello'].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleQueryChange(s)}
                  className="underline hover:text-signal cursor-pointer"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
      </TabsPanel>

      {/* MODO 2: ENLACE DIRECTO */}
      <TabsPanel value="url">
        <form onSubmit={handleImportByUrl} className="space-y-4">
          <div className="space-y-2">
            <label className="font-mono-meta text-[11px] text-ink-secondary block">
              URL DE ORIGEN (YOUTUBE, SPOTIFY O ENLACE PÚBLICO)
            </label>
            <div className="flex items-center bg-ground-dimmer border border-hairline focus-within:border-ink focus-within:bg-ground transition-colors px-4 py-3">
              <Link2 className="w-4 h-4 text-signal mr-3 shrink-0" />
              <input
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                disabled={isProcessing}
                placeholder="https://www.youtube.com/watch?v=... o https://open.spotify.com/track/..."
                className="w-full bg-transparent text-ink placeholder:text-ink-muted text-xs font-mono focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isProcessing || !urlInput.trim()}
              className="pill-button pill-primary h-9 px-5 text-xs flex items-center gap-2"
            >
              {isProcessing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>Importar y Procesar Enlace</span>
            </button>
          </div>
        </form>
      </TabsPanel>

      {/* MODO 3: MASTER LOCAL */}
      <TabsPanel value="file">
        <form onSubmit={handleProcessLocalMaster} className="space-y-4 font-mono">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-mono-meta text-[10px] text-ink-secondary block mb-1">
                TÍTULO DE LA CANCIÓN
              </label>
              <input
                type="text"
                value={localSongTitle}
                onChange={(e) => setLocalSongTitle(e.target.value)}
                placeholder="Nombre del tema..."
                className="w-full bg-ground-dimmer border border-hairline px-3 py-2 text-xs text-ink focus:outline-none focus:border-signal"
              />
            </div>
            <div>
              <label className="font-mono-meta text-[10px] text-ink-secondary block mb-1">
                ARTISTA O BANDA
              </label>
              <input
                type="text"
                value={localArtist}
                onChange={(e) => setLocalArtist(e.target.value)}
                placeholder="Nombre del artista..."
                className="w-full bg-ground-dimmer border border-hairline px-3 py-2 text-xs text-ink focus:outline-none focus:border-signal"
              />
            </div>
          </div>

          {/* DROPZONE DE ARCHIVO DE AUDIO */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-hairline hover:border-signal bg-ground-dimmer/50 hover:bg-ground-dimmer p-6 text-center cursor-pointer transition-colors space-y-2"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <FileAudio className="w-6 h-6 text-signal mx-auto" />
            <div className="text-xs font-bold text-ink">
              {localFile ? localFile.name : 'Selecciona o arrastra tu archivo de audio (MP3, WAV, FLAC)'}
            </div>
            <div className="text-[10px] text-ink-muted">
              {localFile ? `${(localFile.size / (1024 * 1024)).toFixed(2)} MB cargado` : 'Decodificación en browser local'}
            </div>
          </div>

          {/* ÁREA OPCIONAL DE LETRAS */}
          <div className="space-y-1">
            <label className="font-mono-meta text-[10px] text-ink-secondary flex items-center justify-between">
              <span>LETRA EN TEXTO PLANO (OPCIONAL - ESTIMACIÓN DE TIEMPOS AUTOMÁTICA)</span>
              <FileText className="w-3 h-3 text-ink-muted" />
            </label>
            <textarea
              rows={4}
              value={localRawLyrics}
              onChange={(e) => setLocalRawLyrics(e.target.value)}
              placeholder="Pega aquí los versos en inglés o idioma original..."
              className="w-full bg-ground-dimmer border border-hairline p-3 text-xs text-ink font-mono focus:outline-none focus:border-signal"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isProcessing || (!localFile && !localRawLyrics.trim())}
              className="pill-button pill-primary h-9 px-5 text-xs flex items-center gap-2"
            >
              {isProcessing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              <span>Cargar en Studio Workspace</span>
            </button>
          </div>
        </form>
      </TabsPanel>
    </Tabs>
  );
};
