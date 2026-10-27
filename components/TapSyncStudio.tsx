'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { LyricLine } from '@/types/lyrics';
import { RotateCcw, Pencil, Check, Eraser } from 'lucide-react';

interface TapSyncStudioProps {
  lyrics: LyricLine[];
  onUpdateLyrics: (newLyrics: LyricLine[]) => void;
  audioDuration: number;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  currentTime: number;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onSeek: (seconds: number) => void;
}

export const TapSyncStudio: React.FC<TapSyncStudioProps> = ({
  lyrics,
  onUpdateLyrics,
  audioDuration,
  currentTime,
  onSeek,
}) => {
  const [currentSyncIndex, setCurrentSyncIndex] = useState<number>(0);
  const [isSpaceActive, setIsSpaceActive] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);

  const handleTapSync = useCallback(() => {
    if (lyrics.length === 0) return;

    const time = parseFloat(currentTime.toFixed(2));
    const newLyrics = [...lyrics];

    // Asignar el startTime al verso actual
    if (currentSyncIndex < newLyrics.length) {
      newLyrics[currentSyncIndex] = {
        ...newLyrics[currentSyncIndex],
        startTime: time,
      };

      // Si había un verso anterior, fijar su endTime justo en este timestamp
      if (currentSyncIndex > 0) {
        newLyrics[currentSyncIndex - 1] = {
          ...newLyrics[currentSyncIndex - 1],
          endTime: Math.max(0, time - 0.05),
        };
      }

      // Si es el último verso, ponerle endTime al final de la canción
      if (currentSyncIndex === newLyrics.length - 1) {
        newLyrics[currentSyncIndex].endTime = audioDuration > 0 ? audioDuration : time + 4;
      }

      onUpdateLyrics(newLyrics);

      // Avanzar al siguiente verso
      if (currentSyncIndex < newLyrics.length - 1) {
        setCurrentSyncIndex((prev) => prev + 1);
      }
    }
  }, [lyrics, currentTime, currentSyncIndex, audioDuration, onUpdateLyrics]);

  // Escuchar la barra espaciadora para sincronizar
  // El atajo de barra espaciadora para tap-sync fue deshabilitado para evitar alterar marcas de tiempo por accidente

  const handleFineTune = (index: number, delta: number) => {
    const newLyrics = [...lyrics];
    const item = newLyrics[index];
    const newStart = Math.max(0, parseFloat((item.startTime + delta).toFixed(2)));
    newLyrics[index] = { ...item, startTime: newStart };

    if (index > 0 && newLyrics[index - 1].endTime > newStart) {
      newLyrics[index - 1].endTime = newStart;
    }

    onUpdateLyrics(newLyrics);
  };

  const handleUpdateLineText = (
    index: number,
    field: 'original' | 'translated',
    value: string
  ) => {
    const newLyrics = [...lyrics];
    newLyrics[index] = {
      ...newLyrics[index],
      [field]: value,
    };
    onUpdateLyrics(newLyrics);
  };

  const handleRemoveAllTrailingPeriods = () => {
    const cleaned = lyrics.map((line) => ({
      ...line,
      original: line.original.replace(/\.+$/, '').trim(),
      translated: line.translated.replace(/\.+$/, '').trim(),
    }));
    onUpdateLyrics(cleaned);
  };

  const handleResetSync = () => {
    setCurrentSyncIndex(0);
    onSeek(0);
  };

  const handleAutoDistribute = () => {
    if (lyrics.length === 0 || audioDuration <= 0) return;
    const interval = audioDuration / lyrics.length;
    const distributed = lyrics.map((line, i) => ({
      ...line,
      startTime: parseFloat((i * interval).toFixed(2)),
      endTime: parseFloat(((i + 1) * interval).toFixed(2)),
    }));
    onUpdateLyrics(distributed);
  };

  const currentLine = lyrics[currentSyncIndex];
  const nextLine = lyrics[currentSyncIndex + 1];

  return (
    <div className="dp-card p-5 flex flex-col gap-4 text-ink">
      {/* Cabecera del Tap Studio */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
        <div>
          <h3 className="text-base font-bold flex items-center gap-2 text-ink font-display">
            <span className="w-2.5 h-2.5 rounded-full bg-signal animate-pulse" />
            Tap-to-Sync Studio
          </h3>
          <p className="text-[13px] text-ink-secondary mt-0.5">
            Presiona la <strong className="text-signal font-semibold">Barra Espaciadora</strong> o el botón
            cada vez que comience un verso en la canción.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRemoveAllTrailingPeriods}
            className="dp-btn-secondary text-xs px-2.5 py-1.5 flex items-center gap-1.5"
            title="Eliminar cualquier punto final en versos y traducciones"
          >
            <Eraser className="w-3.5 h-3.5 text-signal" />
            <span>Quitar puntos finales</span>
          </button>
          <button
            type="button"
            onClick={handleAutoDistribute}
            className="dp-btn-secondary text-xs px-3 py-1.5"
            title="Repartir tiempos equitativamente"
          >
            Auto-Repartir
          </button>
          <button
            type="button"
            onClick={handleResetSync}
            className="dp-btn-secondary text-xs p-2"
            title="Reiniciar sincronización"
          >
            <RotateCcw className="w-4 h-4 text-ink-secondary" />
          </button>
        </div>
      </div>

      {/* Tarjeta de Verso Activo por Sincronizar / Editar */}
      {currentLine ? (
        <div
          className={`p-4 rounded-none border transition-all duration-150 ${
            isSpaceActive
              ? 'bg-signal/10 border-signal ring-2 ring-signal/20'
              : 'bg-ground border-hairline'
          }`}
        >
          <div className="flex items-center justify-between text-xs text-ink-secondary mb-2">
            <span className="font-semibold text-signal uppercase tracking-wider text-[11px]">
              Verso {currentSyncIndex + 1} de {lyrics.length}
            </span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs">Tiempo: {currentTime.toFixed(2)}s</span>
              <button
                type="button"
                onClick={() => setIsEditing(!isEditing)}
                className={`text-xs px-2.5 py-1 rounded-none border font-medium flex items-center gap-1.5 transition ${
                  isEditing
                    ? 'bg-signal text-white border-signal shadow-sm'
                    : 'bg-ground-dimmer text-ink border-hairline hover:bg-ground-dimmer'
                }`}
                title={isEditing ? 'Guardar y cerrar edición' : 'Editar texto original o traducción de este verso'}
              >
                {isEditing ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Listo</span>
                  </>
                ) : (
                  <>
                    <Pencil className="w-3.5 h-3.5 text-signal" />
                    <span>Editar texto</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Modo Edición Directa de Verso */}
          {isEditing ? (
            <div className="space-y-3 my-2.5 bg-ground-dimmer p-3.5 rounded-none border border-hairline shadow-sm">
              <div>
                <label className="block text-[11px] font-bold text-ink uppercase tracking-wider mb-1">
                  Verso Original (Inglés):
                </label>
                <input
                  type="text"
                  value={currentLine.original}
                  onChange={(e) => handleUpdateLineText(currentSyncIndex, 'original', e.target.value)}
                  className="dp-input w-full p-2.5 text-xs font-mono rounded-none"
                  placeholder="Escribe el verso en inglés..."
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-bold text-ink uppercase tracking-wider">
                    Traducción (Español):
                  </label>
                  {currentLine.translated.endsWith('.') && (
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateLineText(
                          currentSyncIndex,
                          'translated',
                          currentLine.translated.replace(/\.+$/, '').trim()
                        )
                      }
                      className="text-[11px] text-signal hover:underline flex items-center gap-1 font-medium"
                    >
                      <Eraser className="w-3 h-3" /> Quitar punto final
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={currentLine.translated}
                  onChange={(e) => handleUpdateLineText(currentSyncIndex, 'translated', e.target.value)}
                  className="dp-input w-full p-2.5 text-xs font-mono rounded-none"
                  placeholder="Escribe la traducción en español..."
                />
              </div>
            </div>
          ) : (
            <div className="space-y-0.5 my-2">
              <p className="text-[12px] text-ink-secondary font-normal">
                {currentLine.original}
              </p>
              <p className="text-lg font-bold font-display text-ink tracking-tight">
                {currentLine.translated || currentLine.original}
              </p>
            </div>
          )}

          {nextLine && !isEditing && (
            <div className="mt-3 pt-2.5 border-t border-hairline text-[12px] text-ink-secondary flex items-center gap-2">
              <span className="text-ink-muted font-semibold text-[11px] uppercase tracking-wider">SIGUIENTE:</span>
              <span className="truncate">{nextLine.original} ({nextLine.translated})</span>
            </div>
          )}
        </div>
      ) : (
        <div className="p-6 text-center text-ink-secondary bg-ground rounded-none border border-hairline text-xs">
          No hay versos para sincronizar. Pega la letra primero.
        </div>
      )}

      {/* Botón Gigante Tap-to-Sync */}
      <button
        type="button"
        onClick={handleTapSync}
        className={`dp-btn-primary w-full py-3.5 px-6 text-sm font-semibold tracking-wide shadow-md ${
          isSpaceActive ? 'scale-98 brightness-95' : ''
        }`}
      >
        <span className="px-2 py-0.5 bg-ink/10 rounded text-[11px] font-mono font-bold tracking-wider">SPACE</span>
        <span>¡Marcar Verso Actual! (Tap)</span>
      </button>

      {/* Lista Rápida de Versos con Micro-Ajustes y Edición */}
      <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1 mt-1 text-xs">
        {lyrics.map((line, idx) => {
          const isSelected = idx === currentSyncIndex;
          return (
            <div
              key={line.id || idx}
              onClick={() => setCurrentSyncIndex(idx)}
              className={`p-2.5 rounded-none flex items-center justify-between gap-3 cursor-pointer transition border ${
                isSelected
                  ? 'bg-signal/10 border-signal text-ink'
                  : 'bg-ground-dimmer border-transparent text-ink-secondary hover:bg-ground'
              }`}
            >
              <div className="flex items-center gap-2.5 overflow-hidden">
                <span
                  className={`w-5 h-5 rounded flex items-center justify-center font-bold text-[10px] ${
                    isSelected ? 'bg-signal text-white' : 'bg-ink/10 text-ink-secondary'
                  }`}
                >
                  {idx + 1}
                </span>
                <div className="truncate">
                  <div className="font-semibold text-ink truncate text-[13px]">
                    {line.original}
                  </div>
                  <div className="text-[11px] text-ink-secondary truncate">{line.translated}</div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 flex-shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentSyncIndex(idx);
                    setIsEditing(true);
                  }}
                  className="dp-btn-secondary px-2 py-0.5 text-[11px] flex items-center gap-1"
                  title="Editar letra en inglés o traducción en español de este verso"
                >
                  <Pencil className="w-3 h-3 text-signal" />
                  <span className="hidden sm:inline">Editar</span>
                </button>
                <span className="font-mono text-[11px] text-ink-secondary bg-ground-dimmer px-2 py-0.5 rounded border border-hairline">
                  {line.startTime.toFixed(2)}s - {line.endTime.toFixed(2)}s
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleFineTune(idx, -0.1);
                  }}
                  className="dp-btn-secondary px-2 py-0.5 text-[11px] font-mono"
                  title="Restar 100ms"
                >
                  -0.1s
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleFineTune(idx, 0.1);
                  }}
                  className="dp-btn-secondary px-2 py-0.5 text-[11px] font-mono"
                  title="Sumar 100ms"
                >
                  +0.1s
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
