'use client';

import React, { useState, useRef } from 'react';
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@ui-sdk/react/dialog';
import { Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs';
import {
  Music,
  X,
  Upload,
  Link2,
  Sparkles,
  Loader2,
  Clock,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

interface AudioSourceModalProps {
  isOpen: boolean;
  onClose: () => void;
  songInfo: { title: string; artist: string };
  currentAudioUrl: string;
  currentDuration: number;
  onAudioFileSelect: (file: File) => Promise<void> | void;
  onAudioUrlAttached: (url: string) => void;
  onApplyGlobalOffset?: (offsetSeconds: number) => void;
  hasLyrics?: boolean;
}

type TabType = 'clean' | 'url' | 'file' | 'offset';

export const AudioSourceModal: React.FC<AudioSourceModalProps> = ({
  isOpen,
  onClose,
  songInfo,
  currentAudioUrl,
  currentDuration,
  onAudioFileSelect,
  onAudioUrlAttached,
  onApplyGlobalOffset,
  hasLyrics = false,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('clean');
  const [urlInput, setUrlInput] = useState('');
  const [customOffset, setCustomOffset] = useState<string>('0.0');
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // 1. Descarga inteligente de versión de estudio limpia ("Topic")
  const handleFetchCleanAudio = async () => {
    if (!songInfo.title) {
      setErrorMsg('No hay título de canción para realizar la búsqueda automática.');
      return;
    }

    setIsProcessing(true);
    setErrorMsg(null);
    setStatusMsg('Buscando versión limpia en canales de distribución oficial (Topic)...');

    try {
      const res = await fetch('/api/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'download_audio_only',
          title: songInfo.title,
          artist: songInfo.artist,
          searchClean: true,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al obtener versión de estudio.');

      onAudioUrlAttached(data.audioUrl);
      setStatusMsg('¡Versión de estudio vinculada correctamente!');
      setTimeout(() => {
        setStatusMsg(null);
        onClose();
      }, 1500);
    } catch (err: unknown) {
      const e = err as Error;
      setErrorMsg(e.message || 'No se pudo descargar la pista de audio limpia.');
    } finally {
      setIsProcessing(false);
    }
  };

  // 2. Descarga por enlace personalizado
  const handleImportByUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;

    setIsProcessing(true);
    setErrorMsg(null);
    setStatusMsg('Descargando audio del enlace especificado...');

    try {
      const res = await fetch('/api/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'download_audio_only',
          url: urlInput.trim(),
          title: songInfo.title,
          artist: songInfo.artist,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo descargar el audio del enlace.');

      onAudioUrlAttached(data.audioUrl);
      setStatusMsg('¡Pista externa vinculada con éxito!');
      setUrlInput('');
      setTimeout(() => {
        setStatusMsg(null);
        onClose();
      }, 1500);
    } catch (err: unknown) {
      const e = err as Error;
      setErrorMsg(e.message || 'Error descargando audio del enlace.');
    } finally {
      setIsProcessing(false);
    }
  };

  // 3. Selección de archivo local
  const handleLocalFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setErrorMsg(null);
    setStatusMsg(`Procesando archivo local: ${file.name}...`);

    try {
      await onAudioFileSelect(file);
      setStatusMsg('¡Audio local cargado en el reproductor!');
      setTimeout(() => {
        setStatusMsg(null);
        onClose();
      }, 1200);
    } catch (err: unknown) {
      const e = err as Error;
      setErrorMsg(e.message || 'Error cargando archivo local.');
    } finally {
      setIsProcessing(false);
    }
  };

  // 4. Aplicar Desfase Temporal Global
  const handleApplyOffset = (seconds: number) => {
    if (!onApplyGlobalOffset || seconds === 0) return;
    onApplyGlobalOffset(seconds);
    setStatusMsg(`Desfase de ${seconds > 0 ? `+${seconds}` : seconds}s aplicado.`);
    setTimeout(() => setStatusMsg(null), 2500);
  };

  const formatSecs = (sec: number) => {
    if (!sec || isNaN(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogBackdrop className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm transition-opacity duration-150 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0" />
      <DialogContent className="fixed inset-0 z-50 m-auto h-fit max-h-[calc(100dvh-2rem)] w-[min(36rem,calc(100%-1.5rem))] overflow-y-auto overscroll-contain bg-ground text-ink border border-hairline p-5 sm:p-6 space-y-4 font-mono shadow-2xl outline-none transition-[opacity,scale] duration-150 data-[starting-style]:opacity-0 data-[starting-style]:scale-95 data-[ending-style]:opacity-0 data-[ending-style]:scale-95">
        {/* ENCABEZADO */}
        <div className="flex items-start justify-between border-b border-hairline pb-3">
          <div className="space-y-1">
            <DialogTitle className="font-display text-sm font-bold flex items-center gap-2">
              <Music className="w-4 h-4 text-signal" aria-hidden="true" />
              <span>GESTOR DE PISTA DE AUDIO</span>
            </DialogTitle>
            <DialogDescription className="text-[11px] text-ink-secondary flex items-center gap-2">
              <span className="font-semibold text-ink truncate max-w-[240px]">
                {songInfo.title || 'Proyecto sin título'}
              </span>
              <span>·</span>
              <span>
                {currentAudioUrl
                  ? `Audio Activo (${formatSecs(currentDuration)})`
                  : 'Sin audio vinculado'}
              </span>
            </DialogDescription>
          </div>

          <DialogClose
            aria-label="Cerrar modal"
            className="pill-button pill-secondary h-7 w-7 !p-0 flex items-center justify-center text-ink-muted hover:text-ink"
            title="Cerrar modal"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </DialogClose>
        </div>

        {/* ALERTA DE PROPÓSITO */}
        <div className="p-2.5 bg-ground-dimmer border border-hairline text-[11px] text-ink-secondary flex items-start gap-2">
          <AlertTriangle className="w-3.5 h-3.5 text-signal shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-tight">
            ¿El video oficial contiene pausas, silencios o diálogos? Reemplaza el audio aquí. Tus
            letras, traducciones y estilos se conservarán intactos.
          </p>
        </div>

        {/* SELECTOR DE PESTAÑAS */}
        <Tabs
          value={activeTab}
          onValueChange={(next) => {
            if (next) {
              setActiveTab(next as TabType);
              setErrorMsg(null);
            }
          }}
        >
          <TabsList
            aria-label="Origen de pista de audio"
            className="flex border-b border-hairline gap-1 bg-ground-dimmer p-1"
          >
            <TabsTab
              value="clean"
              className="pill-button flex-1 h-7 text-[10px] font-mono transition-colors flex items-center justify-center gap-1 text-ink-secondary hover:text-ink border border-transparent data-[selected]:bg-signal data-[selected]:text-ground data-[selected]:border-signal data-[selected]:font-semibold"
            >
              <Sparkles className="w-3 h-3" aria-hidden="true" />
              <span>Versión Limpia</span>
            </TabsTab>

            <TabsTab
              value="url"
              className="pill-button flex-1 h-7 text-[10px] font-mono transition-colors flex items-center justify-center gap-1 text-ink-secondary hover:text-ink border border-transparent data-[selected]:bg-signal data-[selected]:text-ground data-[selected]:border-signal data-[selected]:font-semibold"
            >
              <Link2 className="w-3 h-3" aria-hidden="true" />
              <span>Por Enlace</span>
            </TabsTab>

            <TabsTab
              value="file"
              className="pill-button flex-1 h-7 text-[10px] font-mono transition-colors flex items-center justify-center gap-1 text-ink-secondary hover:text-ink border border-transparent data-[selected]:bg-signal data-[selected]:text-ground data-[selected]:border-signal data-[selected]:font-semibold"
            >
              <Upload className="w-3 h-3" aria-hidden="true" />
              <span>Archivo Local</span>
            </TabsTab>

            {hasLyrics && (
              <TabsTab
                value="offset"
                className="pill-button flex-1 h-7 text-[10px] font-mono transition-colors flex items-center justify-center gap-1 text-ink-secondary hover:text-ink border border-transparent data-[selected]:bg-signal data-[selected]:text-ground data-[selected]:border-signal data-[selected]:font-semibold"
              >
                <Clock className="w-3 h-3" aria-hidden="true" />
                <span>Desfase</span>
              </TabsTab>
            )}
          </TabsList>

          {/* CONTENIDO SEGÚN PESTAÑA */}
          <div className="min-h-[140px] flex flex-col justify-center pt-3">
            {/* TAB 1: VERSIÓN LIMPIA DE ESTUDIO (TOPIC) */}
            <TabsPanel value="clean" className="space-y-3 py-1">
              <div className="text-xs space-y-1">
                <span className="font-bold text-ink block">
                  Búsqueda Automática de Estudio (&ldquo;Topic Track&rdquo;)
                </span>
                <p className="text-[11px] text-ink-muted">
                  Descarga la versión pura de álbum sin los skits de videoclip, intros cinematográficas o silencios que desfasaron las letras.
                </p>
                <div className="p-2 bg-ground-dimmer border border-hairline font-mono text-[11px] text-ink-secondary mt-1">
                  Query objetivo: <span className="font-bold text-signal">{songInfo.artist ? `${songInfo.artist} - ` : ''}{songInfo.title || 'Canción'} [Topic]</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleFetchCleanAudio}
                disabled={isProcessing}
                className="pill-button pill-primary w-full h-9 text-xs font-bold flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Localizando y descargando versión de estudio...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>DESCARGAR Y APLICAR VERSIÓN LIMPIA</span>
                  </>
                )}
              </button>
            </TabsPanel>

            {/* TAB 2: ENLACE EXTERNO (YOUTUBE / SPOTIFY) */}
            <TabsPanel value="url">
              <form onSubmit={handleImportByUrl} className="space-y-3 py-1">
                <div className="text-xs space-y-1">
                  <span className="font-bold text-ink block">Vincular Enlace Alternativo</span>
                  <p className="text-[11px] text-ink-muted">
                    Pega un video de YouTube tipo &ldquo;Official Audio&rdquo;, &ldquo;Lyric Video&rdquo; o enlace de Spotify que no tenga cortes intermedios.
                  </p>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="https://www.youtube.com/watch?v=... o https://open.spotify.com/track/..."
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    disabled={isProcessing}
                    className="flex-1 bg-ground border border-hairline px-3 py-2 text-xs text-ink focus:outline-none focus:border-signal font-mono"
                  />
                  <button
                    type="submit"
                    disabled={isProcessing || !urlInput.trim()}
                    className="pill-button pill-primary h-9 px-4 text-xs font-bold flex items-center gap-1.5 shrink-0"
                  >
                    {isProcessing ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Link2 className="w-3.5 h-3.5" />
                    )}
                    <span>Vincular</span>
                  </button>
                </div>
              </form>
            </TabsPanel>

            {/* TAB 3: ARCHIVO LOCAL */}
            <TabsPanel value="file" className="space-y-3 py-1">
              <div className="text-xs space-y-1">
                <span className="font-bold text-ink block">Cargar Archivo de tu Dispositivo</span>
                <p className="text-[11px] text-ink-muted">
                  Si ya tienes el audio comercial en tu computadora (.mp3, .wav, .m4a, .flac), cárgalo directamente sin esperas de red.
                </p>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                onChange={handleLocalFileChange}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isProcessing}
                className="w-full border-2 border-dashed border-hairline hover:border-signal p-6 flex flex-col items-center justify-center gap-2 cursor-pointer bg-ground-dimmer/50 transition-colors"
              >
                {isProcessing ? (
                  <Loader2 className="w-6 h-6 animate-spin text-signal" />
                ) : (
                  <Upload className="w-6 h-6 text-signal" />
                )}
                <span className="text-xs font-bold text-ink">
                  {isProcessing ? 'Decodificando pistas y transientes...' : 'Haz clic para seleccionar tu pista de audio'}
                </span>
                <span className="text-[10px] text-ink-muted">MP3, WAV, M4A, FLAC, OGG</span>
              </button>
            </TabsPanel>

            {/* TAB 4: COMPENSACIÓN / DESFASE TEMPORAL GLOBAL */}
            {hasLyrics && (
              <TabsPanel value="offset" className="space-y-3 py-1">
                <div className="text-xs space-y-1">
                  <span className="font-bold text-ink block">Compensar Desfase Temporal en Letras</span>
                  <p className="text-[11px] text-ink-muted">
                    Si el nuevo audio empieza segundos antes o después que el anterior, desplaza todas las marcas de tiempo simultáneamente.
                  </p>
                </div>

                {/* Botones rápidos de ajuste */}
                <div className="grid grid-cols-6 gap-1 pt-1">
                  {[-2.0, -1.0, -0.5, 0.5, 1.0, 2.0].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => handleApplyOffset(s)}
                      className="pill-button pill-secondary h-7 text-[10px] font-mono hover:border-signal"
                    >
                      {s > 0 ? `+${s}s` : `${s}s`}
                    </button>
                  ))}
                </div>

                {/* Input personalizado */}
                <div className="flex items-center gap-2 pt-1">
                  <span className="text-[11px] text-ink-muted shrink-0">Personalizado:</span>
                  <input
                    type="number"
                    step="0.1"
                    value={customOffset}
                    onChange={(e) => setCustomOffset(e.target.value)}
                    className="w-24 bg-ground border border-hairline px-2 py-1 text-xs text-ink font-mono"
                  />
                  <span className="text-[11px] text-ink-muted">segundos</span>
                  <button
                    type="button"
                    onClick={() => {
                      const parsed = parseFloat(customOffset);
                      if (!isNaN(parsed) && parsed !== 0) handleApplyOffset(parsed);
                    }}
                    className="pill-button pill-primary h-7 px-3 text-[10px] font-bold ml-auto"
                  >
                    Aplicar Desfase
                  </button>
                </div>
              </TabsPanel>
            )}
          </div>
        </Tabs>

        {/* FEEDBACK DE ESTADO / ERROR */}
        {statusMsg && (
          <div className="p-2.5 bg-signal/10 border border-signal/30 text-xs text-signal flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span className="font-semibold">{statusMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-2.5 bg-danger/10 border border-danger/30 text-xs text-danger flex items-center gap-2">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* FOOTER */}
        <div className="border-t border-hairline pt-3 flex items-center justify-between text-[11px] text-ink-muted">
          <span>Stardust Audio Pipeline</span>
          <DialogClose className="pill-button pill-secondary h-7 px-3 text-[10px]">
            Cerrar
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
};
