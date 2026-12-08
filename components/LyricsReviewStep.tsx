'use client';

import React, { useState, useMemo, useRef } from 'react';
import { Checkbox, CheckboxIndicator } from '@ui-sdk/react/checkbox';
import { SegmentedControl, SegmentedControlItem } from '@ui-sdk/react/segmented-control';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@ui-sdk/react/select';
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
} from '@ui-sdk/react/slider';
import { Toggle } from '@ui-sdk/react/toggle';
import { notify } from '@/lib/toaster';
import { LyricLine } from '@/types/lyrics';
import {
  Play,
  Pause,
  Sparkles,
  Search,
  Replace,
  Plus,
  Trash2,
  Music,
  ArrowRight,
  ChevronLeft,
  ChevronDown,
  Clock,
  MoveHorizontal,
  Pencil,
  Check,
  Upload,
  Link2,
  Loader2,
  Save,
  Wand2,
  Volume2,
} from 'lucide-react';

interface LyricsReviewStepProps {
  lyrics: LyricLine[];
  onUpdateLyrics: (newLyrics: LyricLine[]) => void;
  songInfo: { title: string; artist: string; coverUrl?: string };
  audioUrl: string;
  audioDuration: number;
  currentTime: number;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onSeek: (seconds: number) => void;
  onProceedToEditor: () => void;
  onBackToSearch: () => void;
  onAudioUpload?: (file: File) => void;
  onAudioUrlAttached?: (audioUrl: string) => void;
  onSaveProject?: () => void;
  onOpenAudioModal?: () => void;
}

function normalizeKey(str: string): string {
  return str
    .toLowerCase()
    .replace(/[.,/#!$%^&*;:{}=\-_`~()?"'’]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '00:00.0';
  const mins = Math.floor(seconds / 60);
  const secs = (seconds % 60).toFixed(1);
  return `${mins.toString().padStart(2, '0')}:${parseFloat(secs) < 10 ? '0' : ''}${secs}`;
}

export const LyricsReviewStep: React.FC<LyricsReviewStepProps> = ({
  lyrics,
  onUpdateLyrics,
  songInfo,
  audioUrl,
  audioDuration,
  currentTime,
  isPlaying,
  onTogglePlay,
  onSeek,
  onProceedToEditor,
  onBackToSearch,
  onAudioUpload,
  onAudioUrlAttached,
  onSaveProject,
  onOpenAudioModal,
}) => {
  const [filterText, setFilterText] = useState('');
  const [activeTabTool, setActiveTabTool] = useState<'none' | 'replace' | 'offset'>('none');
  const [searchTerm, setSearchTerm] = useState('');
  const [replaceTerm, setReplaceTerm] = useState('');
  const [searchTarget, setSearchTarget] = useState<'translated' | 'original'>('translated');
  const [offsetInput, setOffsetInput] = useState('');
  const [autoSyncCoros, setAutoSyncCoros] = useState(true);
  const [translatingLineId, setTranslatingLineId] = useState<string | null>(null);
  const [isTranslatingAll, setIsTranslatingAll] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [activeChorusFilterKey, setActiveChorusFilterKey] = useState<string | null>(null);
  const [editingTimeLineId, setEditingTimeLineId] = useState<string | null>(null);

  // Fallback de audio inline si no está cargado
  const [fallbackUrlInput, setFallbackUrlInput] = useState('');
  const [isDownloadingAudio, setIsDownloadingAudio] = useState(false);
  const [audioAttachError, setAudioAttachError] = useState<string | null>(null);

  const audioUploadInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = (msg: string) => {
    notify.info(msg);
  };

  // Mapeo de coros o frases repetidas
  const repetitionsMap = useMemo(() => {
    const map = new Map<string, { count: number; indices: number[] }>();
    lyrics.forEach((line, index) => {
      const key = normalizeKey(line.original);
      if (!key) return;
      const current = map.get(key) || { count: 0, indices: [] };
      current.count += 1;
      current.indices.push(index);
      map.set(key, current);
    });
    return map;
  }, [lyrics]);

  // Verso activo en reproducción actual
  const activeLineIndex = useMemo(() => {
    if (!audioUrl || lyrics.length === 0) return -1;
    const exact = lyrics.findIndex((l) => currentTime >= l.startTime && currentTime <= l.endTime);
    if (exact !== -1) return exact;
    for (let i = 0; i < lyrics.length; i++) {
      const cur = lyrics[i];
      const next = lyrics[i + 1];
      if (currentTime >= cur.startTime && (!next || currentTime < next.startTime)) {
        return i;
      }
    }
    return -1;
  }, [lyrics, currentTime, audioUrl]);

  const activeLine = activeLineIndex !== -1 ? lyrics[activeLineIndex] : null;

  // Unir transiciones continuas (cerrar pausas < 3.5s)
  const handleSnapAllContinuousTransitions = () => {
    let fixedCount = 0;
    const updated = lyrics.map((line, idx) => {
      const next = lyrics[idx + 1];
      if (!next || line.isInstrumental) return line;
      const gap = next.startTime - line.endTime;
      if (gap > 0.05 && gap <= 3.5) {
        fixedCount++;
        return {
          ...line,
          endTime: parseFloat(next.startTime.toFixed(2)),
        };
      }
      return line;
    });

    if (fixedCount > 0) {
      onUpdateLyrics(updated);
      showToast(`Unidos ${fixedCount} versos para transiciones fluidas.`);
    } else {
      showToast('Los versos ya cuentan con transiciones óptimas.');
    }
  };

  // Desplazar versos con offset global
  const handleApplyOffset = (offsetSeconds: number) => {
    if (lyrics.length === 0 || isNaN(offsetSeconds) || offsetSeconds === 0) return;

    const updated = lyrics.map((line) => {
      const newStart = Math.max(0, parseFloat((line.startTime + offsetSeconds).toFixed(2)));
      const duration = Math.max(0.5, line.endTime - line.startTime);
      const newEnd = parseFloat((newStart + duration).toFixed(2));
      return { ...line, startTime: newStart, endTime: newEnd };
    });

    onUpdateLyrics(updated);
    showToast(`Offset de ${offsetSeconds > 0 ? '+' : ''}${offsetSeconds}s aplicado.`);
  };

  const handleAlignToCurrentPlayback = () => {
    if (lyrics.length === 0 || currentTime <= 0) return;
    const firstLine = lyrics[0];
    const delta = parseFloat((currentTime - firstLine.startTime).toFixed(2));
    if (Math.abs(delta) < 0.05) {
      showToast('Los versos ya están alineados con el audio.');
      return;
    }
    handleApplyOffset(delta);
    showToast(`Alineados al segundo ${currentTime.toFixed(2)}s.`);
  };

  // Edición de campos de verso
  const handleUpdateLine = (id: string, field: 'original' | 'translated', value: string) => {
    const targetLine = lyrics.find((l) => l.id === id);
    if (!targetLine) return;

    if (field === 'translated' && autoSyncCoros) {
      const key = normalizeKey(targetLine.original);
      const rep = repetitionsMap.get(key);
      if (rep && rep.count > 1) {
        const updated = lyrics.map((l) => {
          if (normalizeKey(l.original) === key) {
            return { ...l, translated: value };
          }
          return l;
        });
        onUpdateLyrics(updated);
        return;
      }
    }

    const updated = lyrics.map((l) => (l.id === id ? { ...l, [field]: value } : l));
    onUpdateLyrics(updated);
  };

  // Propagación manual de coro
  const handleSyncChorusOccurrences = (line: LyricLine) => {
    const key = normalizeKey(line.original);
    const rep = repetitionsMap.get(key);
    if (!rep || rep.count <= 1) return;

    const newLyrics = lyrics.map((l) => {
      if (normalizeKey(l.original) === key) {
        return { ...l, translated: line.translated };
      }
      return l;
    });

    onUpdateLyrics(newLyrics);
    showToast(`Sincronizado en ${rep.count} coros idénticos.`);
  };

  // Buscar y Reemplazar masivo
  const handleExecuteReplace = () => {
    if (!searchTerm.trim()) return;

    let matchCount = 0;
    const newLyrics = lyrics.map((line) => {
      const text = line[searchTarget];
      if (text.includes(searchTerm)) {
        matchCount++;
        const replaced = text.split(searchTerm).join(replaceTerm);
        return { ...line, [searchTarget]: replaced };
      }
      return line;
    });

    if (matchCount > 0) {
      onUpdateLyrics(newLyrics);
      showToast(`Reemplazadas ${matchCount} ocurrencias.`);
      setSearchTerm('');
      setReplaceTerm('');
      setActiveTabTool('none');
    } else {
      showToast('No se encontraron coincidencias.');
    }
  };

  // Re-traducción con IA
  const handleTranslateSingleLine = async (line: LyricLine) => {
    if (!line.original.trim()) return;
    setTranslatingLineId(line.id);

    try {
      const res = await fetch('/api/ai/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawLyrics: line.original }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error traduciendo verso');

      const translatedLine = data.lyrics?.[0]?.translated || data.lines?.[0]?.translated;
      if (translatedLine) {
        handleUpdateLine(line.id, 'translated', translatedLine);
        showToast('Verso re-traducido con éxito.');
      }
    } catch (err: unknown) {
      const error = err as Error;
      showToast(`Error: ${error.message}`);
    } finally {
      setTranslatingLineId(null);
    }
  };

  const handleTranslateAll = async () => {
    if (lyrics.length === 0) return;
    setIsTranslatingAll(true);
    showToast('Re-traduciendo guión completo con IA...');

    try {
      const rawText = lyrics.map((l) => l.original).join('\n');
      const res = await fetch('/api/ai/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawLyrics: rawText }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error traduciendo letra.');

      const items: { original: string; translated: string }[] = data.lyrics || data.lines || [];
      if (items.length > 0) {
        const updated = lyrics.map((line, idx) => ({
          ...line,
          translated: items[idx]?.translated || line.translated,
        }));
        onUpdateLyrics(updated);
        showToast('Traducción global actualizada.');
      }
    } catch (err: unknown) {
      const error = err as Error;
      showToast(`Fallo: ${error.message}`);
    } finally {
      setIsTranslatingAll(false);
    }
  };

  // Modificar tiempos por verso
  const handleUpdateLineTimes = (id: string, newStart: number, newEnd: number) => {
    const updated = lyrics.map((l) => {
      if (l.id === id) {
        const validStart = Math.max(0, parseFloat(newStart.toFixed(2)));
        const validEnd = parseFloat(Math.max(validStart + 0.2, newEnd).toFixed(2));
        return {
          ...l,
          startTime: validStart,
          endTime: validEnd,
        };
      }
      return l;
    });
    onUpdateLyrics(updated);
  };

  const handleAdjustDuration = (id: string, delta: number) => {
    const line = lyrics.find((l) => l.id === id);
    if (!line) return;
    const newEnd = Math.max(line.startTime + 0.3, parseFloat((line.endTime + delta).toFixed(2)));
    handleUpdateLineTimes(id, line.startTime, newEnd);
  };

  // Añadir verso e interludio
  const handleAddLine = (afterIndex: number) => {
    const prev = lyrics[afterIndex];
    const newStart = prev ? parseFloat((prev.endTime + 0.1).toFixed(2)) : 0;
    const isAtEnd = afterIndex === lyrics.length - 1 || (afterIndex === -1 && lyrics.length === 0);
    const newEnd = isAtEnd && audioDuration > 0 && audioDuration > newStart
      ? parseFloat(audioDuration.toFixed(2))
      : parseFloat((newStart + 3.5).toFixed(2));

    const newLine: LyricLine = {
      id: `line-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      original: '',
      translated: '',
      startTime: newStart,
      endTime: newEnd,
    };

    const newLyrics = [...lyrics];
    newLyrics.splice(afterIndex + 1, 0, newLine);
    onUpdateLyrics(newLyrics);
  };

  const handleInsertInstrumental = (afterIndex?: number) => {
    const targetIdx = afterIndex !== undefined ? afterIndex : lyrics.length - 1;
    const prevLine = lyrics[targetIdx];
    const startTime = prevLine ? (prevLine.endTime || prevLine.startTime + 3) : currentTime;
    const nextLine = lyrics[targetIdx + 1];

    let endTime: number;
    if (nextLine) {
      endTime = nextLine.startTime;
    } else if (audioDuration > 0 && audioDuration > startTime) {
      endTime = audioDuration;
    } else {
      endTime = startTime + 4;
    }

    const instrumentalLine: LyricLine = {
      id: `inst-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      original: '♪ Instrumental ♪',
      translated: '♪ Instrumental ♪',
      startTime: parseFloat(startTime.toFixed(2)),
      endTime: parseFloat(endTime.toFixed(2)),
      isInstrumental: true,
    };

    const insertPosition = targetIdx >= 0 ? targetIdx + 1 : 0;
    const newLyrics = [...lyrics];
    newLyrics.splice(insertPosition, 0, instrumentalLine);
    onUpdateLyrics(newLyrics);
    showToast('Interludio instrumental añadido.');
  };

  const handleDeleteLine = (id: string) => {
    onUpdateLyrics(lyrics.filter((l) => l.id !== id));
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    const audioEl = document.querySelector('audio');
    if (audioEl) audioEl.playbackRate = speed;
  };

  // Descarga inline de audio si falta
  const handleDownloadMissingAudio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fallbackUrlInput.trim()) return;

    setIsDownloadingAudio(true);
    setAudioAttachError(null);

    try {
      const res = await fetch('/api/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'download_audio_only',
          url: fallbackUrlInput.trim(),
          title: songInfo.title,
          artist: songInfo.artist,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo descargar el audio del enlace.');

      onAudioUrlAttached?.(data.audioUrl);
      setFallbackUrlInput('');
      showToast('Audio vinculado y activado.');
    } catch (err: unknown) {
      const error = err as Error;
      setAudioAttachError(error.message || 'Error descargando audio.');
    } finally {
      setIsDownloadingAudio(false);
    }
  };

  const filteredLyrics = useMemo(() => {
    return lyrics.filter((line) => {
      if (activeChorusFilterKey && normalizeKey(line.original) !== activeChorusFilterKey) {
        return false;
      }
      if (!filterText.trim()) return true;
      const q = filterText.toLowerCase();
      return line.original.toLowerCase().includes(q) || line.translated.toLowerCase().includes(q);
    });
  }, [lyrics, filterText, activeChorusFilterKey]);

  return (
    <div className="w-full space-y-4 font-mono text-ink">
      {/* 1. MASTER SCRUB DECK (CONSOLA DE AUDIO HARDWARE) */}
      <section className="bg-ground border border-hairline p-4 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Metadata de Pista */}
          <div className="flex items-center gap-3 min-w-0">
            {songInfo.coverUrl ? (
              <img
                src={songInfo.coverUrl}
                alt="Carátula"
                className="w-11 h-11 object-cover border border-hairline shrink-0"
              />
            ) : (
              <div className="w-11 h-11 bg-ground-dimmer border border-hairline flex items-center justify-center shrink-0">
                <Music className="w-5 h-5 text-signal" />
              </div>
            )}
            <div className="min-w-0">
              <div className="font-display text-sm font-extrabold text-ink truncate">
                {songInfo.title || 'Pista de Estudio'}
              </div>
              <div className="text-[11px] text-ink-secondary truncate">
                {songInfo.artist || 'Artista'} · {lyrics.length} versos cargados
              </div>
            </div>
          </div>

          {/* Scrubber & Controles de Transporte Centrados */}
          <div className="flex-1 max-w-xl flex flex-col items-center gap-1.5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onSeek(Math.max(0, currentTime - 5))}
                disabled={!audioUrl}
                className="pill-button pill-secondary h-7 px-2.5 text-[10px]"
                title="Retroceder 5 segundos"
              >
                -5s
              </button>

              <button
                type="button"
                onClick={onTogglePlay}
                disabled={!audioUrl}
                className={`pill-button h-8 px-4 text-xs font-bold flex items-center gap-1.5 ${
                  isPlaying ? 'pill-primary' : 'pill-secondary'
                }`}
                title={isPlaying ? 'Pausar reproducción' : 'Iniciar reproducción'}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? 'PAUSA' : 'PLAY'}</span>
              </button>

              <button
                type="button"
                onClick={() => onSeek(Math.min(audioDuration, currentTime + 5))}
                disabled={!audioUrl}
                className="pill-button pill-secondary h-7 px-2.5 text-[10px]"
                title="Adelantar 5 segundos"
              >
                +5s
              </button>
            </div>

            {/* Línea de Scrubbing */}
            <div className="w-full flex items-center gap-3">
              <span className="font-mono-data text-[11px] text-ink-secondary min-w-[50px] text-right">
                {formatTime(currentTime)}
              </span>
              <Slider
                min={0}
                max={audioDuration || 60}
                step={0.05}
                value={currentTime}
                disabled={!audioUrl}
                onValueChange={(next) => onSeek(typeof next === 'number' ? next : next[0])}
                className="w-full"
              >
                <SliderControl className="relative flex items-center h-4 w-full cursor-pointer data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed">
                  <SliderTrack className="relative w-full h-1 bg-ground-dimmer border border-hairline">
                    <SliderIndicator className="h-full bg-signal" />
                    <SliderThumb
                      aria-label="Posición de reproducción"
                      className="w-3 h-3 bg-signal border border-ground has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-signal"
                    />
                  </SliderTrack>
                </SliderControl>
              </Slider>
              <span className="font-mono-data text-[11px] text-ink-muted min-w-[50px]">
                {formatTime(audioDuration)}
              </span>
            </div>
          </div>

          {/* Velocidad & Subida de Audio Auxiliar */}
          <div className="flex items-center justify-end gap-2 shrink-0">
            <SegmentedControl
              aria-label="Velocidad de reproducción"
              value={String(playbackSpeed)}
              onValueChange={(next) => {
                if (next) handleSpeedChange(Number(next));
              }}
              className="flex items-center bg-ground-dimmer border border-hairline p-0.5 text-[10px]"
            >
              {[0.75, 1, 1.25].map((s) => (
                <SegmentedControlItem
                  key={s}
                  value={String(s)}
                  className="px-2 py-0.5 font-bold transition-colors cursor-pointer text-ink-muted hover:text-ink data-[checked]:bg-ground data-[checked]:text-signal data-[checked]:shadow-xs"
                >
                  {s}x
                </SegmentedControlItem>
              ))}
            </SegmentedControl>

            {onOpenAudioModal ? (
              <button
                type="button"
                onClick={onOpenAudioModal}
                className="pill-button pill-secondary h-7 px-2.5 text-[10px] flex items-center gap-1.5"
                title="Cambiar pista de audio o sincronizar versión de estudio"
              >
                <Music className="w-3 h-3 text-signal" />
                <span>{audioUrl ? 'Cambiar Audio' : 'Vincular Audio'}</span>
              </button>
            ) : onAudioUpload && (
              <>
                <input
                  ref={audioUploadInputRef}
                  type="file"
                  accept="audio/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onAudioUpload(f);
                  }}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => audioUploadInputRef.current?.click()}
                  className="pill-button pill-secondary h-7 px-2.5 text-[10px] flex items-center gap-1.5"
                  title="Cambiar o subir archivo de audio"
                >
                  <Upload className="w-3 h-3 text-signal" />
                  <span className="hidden xl:inline">{audioUrl ? 'Cambiar Audio' : 'Subir MP3'}</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* FEEDBACK INLINE DEL VERSO ACTIVO */}
        {activeLine && (
          <div className="pt-2 border-t border-hairline flex items-center justify-between text-xs text-ink-secondary bg-ground-dimmer/50 px-3 py-1.5">
            <div className="flex items-center gap-2 truncate">
              <span className="w-1.5 h-1.5 bg-signal shrink-0" />
              <span className="font-mono-meta text-signal text-[10px] font-bold">
                EN VIVO #{activeLineIndex + 1}
              </span>
              <span className="text-ink font-semibold truncate">"{activeLine.original}"</span>
              {activeLine.translated && (
                <span className="text-ink-muted truncate hidden sm:inline">
                  — {activeLine.translated}
                </span>
              )}
            </div>
            <span className="font-mono-data text-[10px] text-ink-muted shrink-0">
              {activeLine.startTime.toFixed(2)}s → {activeLine.endTime.toFixed(2)}s
            </span>
          </div>
        )}

        {/* ALERTA DE AUDIO AUSENTE */}
        {!audioUrl && (
          <div className="p-3 bg-ground-dimmer border border-signal/30 text-xs space-y-2">
            <span className="text-signal font-bold text-[11px] block">
              AUDIO NO VINCULADO // MODO DE PRECISIÓN SILENCIOSO
            </span>
            <form onSubmit={handleDownloadMissingAudio} className="flex gap-2">
              <input
                type="text"
                placeholder="Pega enlace de YouTube/Spotify..."
                value={fallbackUrlInput}
                onChange={(e) => setFallbackUrlInput(e.target.value)}
                disabled={isDownloadingAudio}
                className="flex-1 bg-ground border border-hairline px-3 py-1.5 text-xs text-ink focus:outline-none focus:border-signal"
              />
              <button
                type="submit"
                disabled={isDownloadingAudio || !fallbackUrlInput.trim()}
                className="pill-button pill-primary h-7 px-3 text-[10px] flex items-center gap-1.5"
              >
                {isDownloadingAudio ? <Loader2 className="w-3 h-3 animate-spin" /> : <Link2 className="w-3 h-3" />}
                <span>Descargar Audio</span>
              </button>
            </form>
            {audioAttachError && <div className="text-[10px] text-red-500">{audioAttachError}</div>}
          </div>
        )}
      </section>

      {/* 2. SMART ACTION BAR */}
      <section className="bg-ground border border-hairline p-3 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Búsqueda rápida de versos */}
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-3.5 h-3.5 text-ink-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filtrar versos..."
              className="w-full bg-ground-dimmer border border-hairline py-1.5 pl-8 pr-3 text-xs text-ink placeholder:text-ink-muted focus:outline-none focus:border-signal"
            />
          </div>

          {/* Herramientas de Precisión */}
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-1.5 text-[11px] text-ink-secondary bg-ground-dimmer border border-hairline px-2.5 py-1 cursor-pointer select-none">
              <Checkbox
                checked={autoSyncCoros}
                onCheckedChange={(next) => setAutoSyncCoros(next === true)}
                className="w-3.5 h-3.5 border border-hairline bg-ground flex items-center justify-center data-[checked]:bg-signal data-[checked]:border-signal data-[checked]:text-ground"
              >
                <CheckboxIndicator>
                  <Check className="w-2.5 h-2.5" aria-hidden="true" />
                </CheckboxIndicator>
              </Checkbox>
              <span>Auto-sincronizar coros</span>
            </label>

            <Toggle
              pressed={activeTabTool === 'replace'}
              onPressedChange={(pressed) => setActiveTabTool(pressed ? 'replace' : 'none')}
              className="pill-button h-7 px-2.5 text-[10px] flex items-center gap-1.5 bg-transparent text-ink border border-hairline hover:border-signal hover:text-signal data-[pressed]:bg-signal data-[pressed]:text-ground data-[pressed]:border-signal data-[pressed]:font-semibold"
            >
              <Replace className="w-3 h-3" aria-hidden="true" />
              <span>Reemplazar</span>
            </Toggle>

            <Toggle
              pressed={activeTabTool === 'offset'}
              onPressedChange={(pressed) => setActiveTabTool(pressed ? 'offset' : 'none')}
              className="pill-button h-7 px-2.5 text-[10px] flex items-center gap-1.5 bg-transparent text-ink border border-hairline hover:border-signal hover:text-signal data-[pressed]:bg-signal data-[pressed]:text-ground data-[pressed]:border-signal data-[pressed]:font-semibold"
            >
              <MoveHorizontal className="w-3 h-3" aria-hidden="true" />
              <span>Offset</span>
            </Toggle>

            <button
              type="button"
              onClick={handleSnapAllContinuousTransitions}
              className="pill-button pill-secondary h-7 px-2.5 text-[10px] flex items-center gap-1.5"
              title="Cierra las pausas breves entre versos"
            >
              <Clock className="w-3 h-3" />
              <span>Unir Pausas</span>
            </button>

            <button
              type="button"
              onClick={handleTranslateAll}
              disabled={isTranslatingAll || lyrics.length === 0}
              className="pill-button pill-secondary h-7 px-2.5 text-[10px] flex items-center gap-1.5"
            >
              {isTranslatingAll ? <Loader2 className="w-3 h-3 animate-spin text-signal" /> : <Sparkles className="w-3 h-3 text-signal" />}
              <span>Re-traducir IA</span>
            </button>

            <button
              type="button"
              onClick={() => handleAddLine(-1)}
              className="pill-button pill-secondary h-7 px-2.5 text-[10px] flex items-center gap-1.5"
            >
              <Plus className="w-3 h-3 text-signal" />
              <span>+ Verso</span>
            </button>

            <button
              type="button"
              onClick={() => handleInsertInstrumental(lyrics.length - 1)}
              className="pill-button pill-secondary h-7 px-2.5 text-[10px] flex items-center gap-1.5"
            >
              <Music className="w-3 h-3 text-signal" />
              <span>+ Interludio</span>
            </button>

            <button
              type="button"
              onClick={onProceedToEditor}
              disabled={lyrics.length === 0}
              className="pill-button pill-primary h-7 px-3.5 text-[10px] flex items-center gap-1.5 ml-2"
            >
              <span>Ir al Monitor Remotion</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* DRAWER: BUSCAR Y REEMPLAZAR */}
        {activeTabTool === 'replace' && (
          <div className="pt-2 border-t border-hairline flex flex-wrap items-center gap-2 text-xs">
            <Select
              items={[
                { value: 'translated', label: 'Traducción (Español)' },
                { value: 'original', label: 'Original (Inglés)' },
              ]}
              value={searchTarget}
              onValueChange={(next) => {
                if (next === 'translated' || next === 'original') setSearchTarget(next);
              }}
            >
              <SelectTrigger
                aria-label="Campo objetivo para reemplazar"
                className="bg-ground-dimmer border border-hairline px-2.5 py-1 text-xs text-ink flex items-center gap-2 cursor-pointer focus:outline-none focus:border-signal"
              >
                <SelectValue />
                <ChevronDown className="w-3 h-3 text-ink-muted" aria-hidden="true" />
              </SelectTrigger>
              <SelectContent className="min-w-(--anchor-width) z-50 bg-ground border border-hairline shadow-xl p-1 font-mono text-xs">
                <SelectItem
                  value="translated"
                  className="px-2.5 py-1.5 cursor-pointer text-ink data-[highlighted]:bg-ground-dimmer data-[selected]:text-signal"
                >
                  Traducción (Español)
                </SelectItem>
                <SelectItem
                  value="original"
                  className="px-2.5 py-1.5 cursor-pointer text-ink data-[highlighted]:bg-ground-dimmer data-[selected]:text-signal"
                >
                  Original (Inglés)
                </SelectItem>
              </SelectContent>
            </Select>
            <input
              type="text"
              placeholder="Buscar texto..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-ground-dimmer border border-hairline px-2.5 py-1 text-xs text-ink focus:outline-none flex-1 min-w-[140px]"
            />
            <input
              type="text"
              placeholder="Reemplazar por..."
              value={replaceTerm}
              onChange={(e) => setReplaceTerm(e.target.value)}
              className="bg-ground-dimmer border border-hairline px-2.5 py-1 text-xs text-ink focus:outline-none flex-1 min-w-[140px]"
            />
            <button
              type="button"
              onClick={handleExecuteReplace}
              disabled={!searchTerm.trim()}
              className="pill-button pill-primary h-7 px-3 text-[10px]"
            >
              Aplicar Reemplazo
            </button>
          </div>
        )}

        {/* DRAWER: OFFSET GLOBAL */}
        {activeTabTool === 'offset' && (
          <div className="pt-2 border-t border-hairline flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-mono-meta text-[10px] text-ink-secondary">DESPLAZAR TODOS:</span>
              <input
                type="number"
                step="0.1"
                placeholder="+1.0 o -0.5"
                value={offsetInput}
                onChange={(e) => setOffsetInput(e.target.value)}
                className="w-20 bg-ground-dimmer border border-hairline px-2 py-1 text-xs text-ink text-center focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  const val = parseFloat(offsetInput);
                  if (!isNaN(val) && val !== 0) {
                    handleApplyOffset(val);
                    setOffsetInput('');
                  }
                }}
                disabled={!offsetInput || isNaN(parseFloat(offsetInput))}
                className="pill-button pill-primary h-7 px-2.5 text-[10px]"
              >
                Aplicar
              </button>
            </div>

            <div className="flex items-center gap-1 font-mono-data text-[10px]">
              {[-2, -1, -0.5, 0.5, 1, 2].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleApplyOffset(s)}
                  className="bg-ground-dimmer border border-hairline px-2 py-0.5 hover:bg-ground hover:text-signal"
                >
                  {s > 0 ? `+${s}s` : `${s}s`}
                </button>
              ))}
              {currentTime > 0 && (
                <button
                  type="button"
                  onClick={handleAlignToCurrentPlayback}
                  className="pill-button pill-secondary h-6 px-2 text-[10px] text-signal ml-1"
                >
                  Alinear al cabezal ({currentTime.toFixed(1)}s)
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* 3. DUAL-COLUMN LYRIC SYNC STAGE */}
      <section className="bg-ground border border-hairline overflow-hidden">
        {/* Encabezado de Columnas */}
        <div className="grid grid-cols-12 gap-3 px-4 py-2.5 bg-ground-dimmer border-b border-hairline font-mono-meta text-[10px] text-ink-muted">
          <div className="col-span-2"># / RANGO (DUR)</div>
          <div className="col-span-4">LETRA ORIGINAL (FUENTE)</div>
          <div className="col-span-5 text-signal">TRADUCCIÓN EDITABLE (ESPAÑOL)</div>
          <div className="col-span-1 text-right">ACCIONES</div>
        </div>

        {/* Lista de Versos */}
        <div className="divide-y divide-hairline max-h-[580px] overflow-y-auto">
          {filteredLyrics.length === 0 ? (
            <div className="py-12 text-center text-xs text-ink-muted">
              No hay versos que coincidan con la búsqueda.
            </div>
          ) : (
            filteredLyrics.map((line) => {
              const originalIndex = lyrics.findIndex((l) => l.id === line.id);
              const key = normalizeKey(line.original);
              const rep = repetitionsMap.get(key);
              const isRepeated = rep && rep.count > 1;
              const isCurrentActive = activeLineIndex === originalIndex;
              const duration = parseFloat((line.endTime - line.startTime).toFixed(2));
              const nextLine = lyrics[originalIndex + 1];
              const gapBeforeNext = nextLine && !line.isInstrumental
                ? parseFloat((nextLine.startTime - line.endTime).toFixed(2))
                : 0;

              return (
                <div
                  key={line.id}
                  className={`grid grid-cols-12 gap-3 px-4 py-2.5 items-center transition-colors ${
                    isCurrentActive
                      ? 'bg-signal/5 border-l-2 border-l-signal'
                      : 'hover:bg-ground-dimmer/40'
                  }`}
                >
                  {/* Columna 1: Tiempos y Edición */}
                  <div className="col-span-2 flex flex-col gap-1">
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[11px] font-bold ${isCurrentActive ? 'text-signal' : 'text-ink-muted'}`}>
                        #{originalIndex + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => setEditingTimeLineId(editingTimeLineId === line.id ? null : line.id)}
                        className="text-ink-muted hover:text-signal p-0.5 cursor-pointer"
                        title="Ajustar tiempos numéricos"
                      >
                        <Pencil className="w-2.5 h-2.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onSeek(line.startTime)}
                        className="text-ink-muted hover:text-signal p-0.5 cursor-pointer"
                        title="Reproducir desde aquí"
                      >
                        <Play className="w-2.5 h-2.5" />
                      </button>
                    </div>

                    <div className="font-mono-data text-[10px] text-ink-secondary">
                      {line.startTime.toFixed(2)}s → {line.endTime.toFixed(2)}s
                    </div>

                    {/* Botón interactivo para unir el verso con el inicio del siguiente si hay un corte/pausa previa */}
                    {gapBeforeNext > 0.05 && nextLine && (
                      <button
                        type="button"
                        onClick={() => handleUpdateLineTimes(line.id, line.startTime, nextLine.startTime)}
                        className="font-mono text-[9px] text-amber-500 hover:text-amber-400 bg-amber-500/10 border border-amber-500/25 px-1.5 py-0.5 flex items-center justify-between gap-1 w-full mt-0.5 cursor-pointer transition-colors"
                        title={`Extender este verso hasta el inicio del siguiente (${nextLine.startTime.toFixed(2)}s) para eliminar el silencio de ${gapBeforeNext.toFixed(1)}s`}
                      >
                        <span>Pausa {gapBeforeNext.toFixed(1)}s</span>
                        <span className="font-bold underline">Unir</span>
                      </button>
                    )}

                    {editingTimeLineId === line.id && (
                      <div className="p-1.5 bg-ground border border-signal space-y-1 text-[10px] mt-1">
                        <div className="flex items-center justify-between gap-1">
                          <input
                            type="number"
                            step="0.1"
                            value={line.startTime}
                            onChange={(e) => {
                              const v = parseFloat(e.target.value);
                              if (!isNaN(v)) handleUpdateLineTimes(line.id, v, line.endTime);
                            }}
                            className="w-12 bg-ground-dimmer border border-hairline text-center text-[10px]"
                          />
                          <span>→</span>
                          <input
                            type="number"
                            step="0.1"
                            value={line.endTime}
                            onChange={(e) => {
                              const v = parseFloat(e.target.value);
                              if (!isNaN(v)) handleUpdateLineTimes(line.id, line.startTime, v);
                            }}
                            className="w-12 bg-ground-dimmer border border-hairline text-center text-[10px]"
                          />
                        </div>
                        <div className="flex justify-between items-center pt-0.5">
                          <button
                            type="button"
                            onClick={() => handleAdjustDuration(line.id, -0.5)}
                            className="px-1 bg-ground-dimmer border border-hairline text-[9px]"
                          >
                            -0.5s
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAdjustDuration(line.id, 0.5)}
                            className="px-1 bg-ground-dimmer border border-hairline text-[9px]"
                          >
                            +0.5s
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Columna 2: Original */}
                  <div className="col-span-4">
                    <input
                      type="text"
                      value={line.original}
                      onChange={(e) => handleUpdateLine(line.id, 'original', e.target.value)}
                      placeholder="Letra original..."
                      className="w-full bg-transparent border-b border-transparent hover:border-hairline focus:border-signal text-xs text-ink py-1 focus:outline-none"
                    />
                    {isRepeated && (
                      <span className="font-mono-meta text-[9px] text-ink-muted">
                        CORO ({rep.count}X)
                      </span>
                    )}
                  </div>

                  {/* Columna 3: Traducción */}
                  <div className="col-span-5 flex items-center gap-2">
                    <input
                      type="text"
                      value={line.translated}
                      onChange={(e) => handleUpdateLine(line.id, 'translated', e.target.value)}
                      placeholder="Traducción en español..."
                      className="w-full bg-transparent border-b border-transparent hover:border-hairline focus:border-signal text-xs text-signal font-semibold py-1 focus:outline-none"
                    />
                    {isRepeated && (
                      <button
                        type="button"
                        onClick={() => handleSyncChorusOccurrences(line)}
                        className="font-mono-meta text-[9px] text-ink-muted hover:text-signal border border-hairline px-1.5 py-0.5 shrink-0"
                        title="Copiar traducción a todas las repeticiones"
                      >
                        SYNC COROS
                      </button>
                    )}
                  </div>

                  {/* Columna 4: Acciones */}
                  <div className="col-span-1 flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleTranslateSingleLine(line)}
                      disabled={translatingLineId === line.id}
                      className="text-ink-muted hover:text-signal p-1"
                      title="Re-traducir con IA"
                    >
                      {translatingLineId === line.id ? (
                        <Loader2 className="w-3 h-3 animate-spin text-signal" />
                      ) : (
                        <Sparkles className="w-3 h-3" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteLine(line.id)}
                      className="text-ink-muted hover:text-red-500 p-1"
                      title="Eliminar verso"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
};
