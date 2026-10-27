'use client';

import React, { useState, useEffect, useRef } from 'react';
import { LyricLine } from '@/types/lyrics';
import { Play, Pause, AlertTriangle, Radio, Pencil, Check } from 'lucide-react';

interface StudioLyricsMonitorProps {
  lyrics: LyricLine[];
  onUpdateLyrics: (newLyrics: LyricLine[]) => void;
  currentTime: number;
  audioDuration: number;
  onSeek: (seconds: number) => void;
  onTogglePlay?: () => void;
  isPlaying?: boolean;
}

function formatTimestamp(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export const StudioLyricsMonitor: React.FC<StudioLyricsMonitorProps> = ({
  lyrics,
  onUpdateLyrics,
  currentTime,
  audioDuration,
  onSeek,
  onTogglePlay,
  isPlaying = false,
}) => {
  const [editingLineId, setEditingLineId] = useState<string | null>(null);
  const listContainerRef = useRef<HTMLDivElement | null>(null);
  const activeRowRef = useRef<HTMLDivElement | null>(null);

  const handleUpdateLineText = (id: string, field: 'original' | 'translated', value: string) => {
    const updated = lyrics.map((l) => {
      if (l.id === id) {
        return { ...l, [field]: value };
      }
      return l;
    });
    onUpdateLyrics(updated);
  };

  const handleSnapToNext = (idx: number) => {
    if (idx >= lyrics.length - 1) return;
    const nxt = lyrics[idx + 1];
    const updated = [...lyrics];
    updated[idx] = {
      ...updated[idx],
      endTime: parseFloat(nxt.startTime.toFixed(2)),
    };
    onUpdateLyrics(updated);
  };

  // Calcular índice del verso activo actual
  let currentActiveIndex = -1;
  for (let i = 0; i < lyrics.length; i++) {
    const line = lyrics[i];
    const lineEnd = line.endTime || (lyrics[i + 1] ? lyrics[i + 1].startTime : line.startTime + 4);
    if (currentTime >= line.startTime && currentTime <= lineEnd) {
      currentActiveIndex = i;
      break;
    }
    if (currentTime >= line.startTime) {
      currentActiveIndex = i;
    }
  }

  const activeLine = currentActiveIndex >= 0 ? lyrics[currentActiveIndex] : null;
  const nextLine = currentActiveIndex >= 0 && currentActiveIndex + 1 < lyrics.length ? lyrics[currentActiveIndex + 1] : null;

  // Auto-scroll al verso activo
  useEffect(() => {
    if (activeRowRef.current && listContainerRef.current) {
      const container = listContainerRef.current;
      const row = activeRowRef.current;
      const topOffset = row.offsetTop - container.offsetTop;
      container.scrollTo({
        top: Math.max(0, topOffset - 100),
        behavior: 'smooth',
      });
    }
  }, [currentActiveIndex]);

  const hasTimingOverlap = activeLine && nextLine && activeLine.endTime > nextLine.startTime + 0.05;

  return (
    <div className="bg-ground rounded-2xl border border-hairline/80 flex flex-col h-full text-ink shadow-sm overflow-hidden">
      {/* Header Limpio */}
      <div className="p-4 bg-ground-dimmer/40 border-b border-hairline/60 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Radio className="w-3.5 h-3.5 text-signal animate-pulse" />
          <h2 className="font-display text-sm font-bold tracking-tight text-ink">
            TELEPROMPTER & GUION
          </h2>
        </div>

        <div className="flex items-center gap-3">
          {onTogglePlay && (
            <button
              type="button"
              onClick={onTogglePlay}
              className="pill-button pill-secondary h-7 px-3 text-xs flex items-center gap-1.5 cursor-pointer font-medium"
            >
              {isPlaying ? <Pause className="w-3 h-3 text-signal" /> : <Play className="w-3 h-3 text-signal fill-signal" />}
              <span>{isPlaying ? 'Pausar' : 'Reproducir'}</span>
            </button>
          )}
          <span className="font-mono text-xs text-ink-muted">
            {formatTimestamp(currentTime)} / {audioDuration > 0 ? formatTimestamp(audioDuration) : '00:00'}
          </span>
        </div>
      </div>

      {/* Prompter Spotlight (Verso Activo en Pantalla) */}
      <div className="p-4 bg-ground border-b border-hairline/60 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono text-[11px] text-signal font-semibold flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-signal" />
            <span>EN PANTALLA {activeLine ? `#${currentActiveIndex + 1}` : '—'}</span>
          </span>
          {hasTimingOverlap && (
            <span className="text-[11px] text-amber-600 flex items-center gap-1 font-mono">
              <AlertTriangle className="w-3 h-3" />
              <span>Solapamiento leve</span>
            </span>
          )}
        </div>

        {activeLine ? (
          <div className="rounded-xl bg-ground-dimmer/50 p-3 sm:p-4 space-y-2">
            {editingLineId === activeLine.id ? (
              <div className="space-y-2 text-xs animate-in fade-in">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-signal">Editar verso #{currentActiveIndex + 1}</span>
                  <button
                    type="button"
                    onClick={() => setEditingLineId(null)}
                    className="pill-button pill-primary h-6 px-2.5 text-[10px] flex items-center gap-1 cursor-pointer"
                  >
                    <Check className="w-3 h-3" />
                    <span>Listo</span>
                  </button>
                </div>
                <div>
                  <label className="text-[10px] text-ink-secondary block font-medium mb-1">Traducción (Español):</label>
                  <input
                    type="text"
                    value={activeLine.translated || ''}
                    onChange={(e) => handleUpdateLineText(activeLine.id, 'translated', e.target.value)}
                    className="w-full bg-ground rounded-lg border border-hairline px-3 py-1.5 text-xs text-signal font-bold focus:outline-none focus:border-signal"
                    placeholder="Verso en español..."
                  />
                </div>
                <div>
                  <label className="text-[10px] text-ink-secondary block font-medium mb-1">Original (Inglés):</label>
                  <input
                    type="text"
                    value={activeLine.original || ''}
                    onChange={(e) => handleUpdateLineText(activeLine.id, 'original', e.target.value)}
                    className="w-full bg-ground rounded-lg border border-hairline px-3 py-1.5 text-xs text-ink focus:outline-none focus:border-signal"
                    placeholder="Original lyrics..."
                  />
                </div>
              </div>
            ) : (
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 flex-1">
                  <div className="font-display text-base sm:text-lg font-bold text-ink leading-snug">
                    {activeLine.translated || activeLine.original}
                  </div>
                  {activeLine.translated && (
                    <div className="text-xs text-ink-secondary italic">
                      {activeLine.original}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setEditingLineId(activeLine.id)}
                  className="pill-button pill-secondary h-7 px-2.5 text-xs flex items-center gap-1 shrink-0 opacity-80 hover:opacity-100 cursor-pointer"
                  title="Editar idioma o texto de este verso"
                >
                  <Pencil className="w-3 h-3" />
                  <span>Editar</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="py-6 text-center text-xs text-ink-muted">
            {currentTime <= 0 ? 'Inicia la reproducción para sincronizar el teleprompter' : 'Pausa musical o interludio'}
          </div>
        )}

        {nextLine && (
          <div className="pt-2 border-t border-hairline/40 flex items-baseline gap-2 text-xs text-ink-muted truncate">
            <span className="font-mono text-[10px] uppercase tracking-wider text-ink-secondary font-semibold shrink-0">
              Siguiente:
            </span>
            <span className="truncate">{nextLine.translated || nextLine.original}</span>
          </div>
        )}
      </div>

      {/* Guion interactivo completo */}
      <div className="p-2.5 bg-ground-dimmer/30 border-b border-hairline/60 text-xs text-ink-secondary flex items-center justify-between font-mono">
        <span className="font-medium">Versos del guion ({lyrics.length})</span>
        <span className="text-[11px] text-ink-muted hidden sm:inline">Clic en un verso para saltar</span>
      </div>

      <div
        ref={listContainerRef}
        className="flex-1 overflow-y-auto divide-y divide-hairline/50 max-h-[380px]"
      >
        {lyrics.map((line, idx) => {
          const isActive = idx === currentActiveIndex;
          const isEditing = editingLineId === line.id;
          const nxt = lyrics[idx + 1];
          const gapBeforeNext = nxt && !line.isInstrumental
            ? parseFloat((nxt.startTime - line.endTime).toFixed(2))
            : 0;

          return (
            <div
              key={line.id}
              ref={isActive ? activeRowRef : null}
              className={`px-3 py-2.5 transition-colors ${
                isActive
                  ? 'bg-signal/10 border-l-4 border-l-signal text-ink font-medium'
                  : 'hover:bg-ground-dimmer/50 text-ink-secondary'
              }`}
            >
              {isEditing ? (
                <div className="space-y-2 p-2.5 bg-ground rounded-xl border border-signal text-xs" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-signal font-mono">#{idx + 1} — Editar texto</span>
                    <button
                      type="button"
                      onClick={() => setEditingLineId(null)}
                      className="pill-button pill-primary h-5 px-2 text-[9px] flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-2.5 h-2.5" />
                      <span>Guardar</span>
                    </button>
                  </div>
                  <div>
                    <label className="text-[10px] text-ink-secondary block font-semibold mb-1">Traducción (Español):</label>
                    <input
                      type="text"
                      value={line.translated || ''}
                      onChange={(e) => handleUpdateLineText(line.id, 'translated', e.target.value)}
                      className="w-full bg-ground-dimmer rounded-md border border-hairline px-2 py-1 text-xs text-signal font-bold focus:outline-none focus:border-signal"
                      placeholder="Español..."
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-ink-secondary block font-semibold mb-1">Original (Inglés):</label>
                    <input
                      type="text"
                      value={line.original || ''}
                      onChange={(e) => handleUpdateLineText(line.id, 'original', e.target.value)}
                      className="w-full bg-ground-dimmer rounded-md border border-hairline px-2 py-1 text-xs text-ink focus:outline-none focus:border-signal"
                      placeholder="Original..."
                    />
                  </div>
                  {gapBeforeNext > 0.05 && nxt && (
                    <button
                      type="button"
                      onClick={() => handleSnapToNext(idx)}
                      className="text-[10px] text-amber-600 hover:text-amber-700 bg-amber-500/10 rounded border border-amber-500/25 px-2 py-1 flex items-center justify-between gap-1 w-full mt-1 cursor-pointer"
                      title={`Extender fin hasta ${nxt.startTime.toFixed(2)}s`}
                    >
                      <span>Pausa antes del verso #{idx + 2} ({gapBeforeNext.toFixed(1)}s)</span>
                      <span className="font-bold underline">Unir</span>
                    </button>
                  )}
                </div>
              ) : (
                <div
                  onClick={() => onSeek(line.startTime)}
                  className="flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={`font-mono text-xs w-6 shrink-0 ${isActive ? 'text-signal font-bold' : 'text-ink-muted'}`}>
                      #{idx + 1}
                    </span>
                    <div className="min-w-0 truncate">
                      <div className={`text-xs truncate ${isActive ? 'font-bold text-ink' : 'text-ink-secondary'}`}>
                        {line.translated || line.original}
                      </div>
                      {line.translated && (
                        <div className="text-[11px] text-ink-muted truncate">
                          {line.original}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                    {gapBeforeNext > 0.05 && nxt && (
                      <button
                        type="button"
                        onClick={() => handleSnapToNext(idx)}
                        className="text-[9px] text-amber-600 hover:text-amber-700 bg-amber-500/10 rounded border border-amber-500/25 px-1.5 py-0.5 flex items-center gap-1 cursor-pointer"
                        title={`Extender fin hasta ${nxt.startTime.toFixed(2)}s`}
                      >
                        <span>Unir</span>
                        <span className="opacity-75">({gapBeforeNext.toFixed(1)}s)</span>
                      </button>
                    )}

                    <span className="font-mono text-xs text-ink-muted">
                      {line.startTime.toFixed(1)}s
                    </span>

                    <button
                      type="button"
                      onClick={() => setEditingLineId(line.id)}
                      className="text-ink-muted hover:text-signal p-1 cursor-pointer"
                      title="Editar idioma o texto de este verso"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
