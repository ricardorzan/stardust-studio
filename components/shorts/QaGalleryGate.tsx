'use client';

import React, { useState } from 'react';
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@ui-sdk/react/alert-dialog';
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogTitle,
} from '@ui-sdk/react/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@ui-sdk/react/select';
import { Toggle } from '@ui-sdk/react/toggle';
import { ChevronDown, Eye, EyeOff, Film, Loader2, RefreshCw, Sparkles, Volume2, X, ZoomIn } from 'lucide-react';
import type { ShortProjectDetail } from '@/types/shorts';

interface QaGalleryGateProps {
  project: ShortProjectDetail;
  onRenderVideo?: () => void;
  onRerollImage: (opts: { sceneId: string; prompt: string; model: 'fast' | 'pro' }) => void;
  onApproveGate2: (opts: { musicBed: string }) => void;
  isBusy: boolean;
}

const MUSIC_BEDS = [
  { value: 'ambient-pad', label: 'Ambient Pad (Íntimo, recomendado)' },
  { value: 'lofi-warm', label: 'Lo-Fi Warm (Indie nocturno)' },
  { value: 'docu-pluck', label: 'Docu Pluck (Editorial Vox)' },
  { value: 'cinematic-min', label: 'Cinematic Minimal' },
  { value: 'none', label: 'Sin cama musical' },
];

const REROLL_MODELS = [
  { value: 'fast', label: 'Fast (Flash)' },
  { value: 'pro', label: 'Pro (Alta)' },
];

export const QaGalleryGate: React.FC<QaGalleryGateProps> = ({
  project,
  onRenderVideo,
  onRerollImage,
  onApproveGate2,
  isBusy,
}) => {
  const [showSafeOverlay, setShowSafeOverlay] = useState(true);
  const [musicBed, setMusicBed] = useState(project.musicBed || 'ambient-pad');
  const [rerollModels, setRerollModels] = useState<Record<string, 'fast' | 'pro'>>({});
  const [rerollPrompts, setRerollPrompts] = useState<Record<string, string>>({});
  const [zoomedFrame, setZoomedFrame] = useState<{
    name: string;
    frame: number;
    assetUrl: string;
  } | null>(null);

  const imageScenes = (project.scenes?.scenes || []).filter((s) => s.imageFile);
  const wordCount = (project.beats?.vo || [])
    .map((line) => line.text.trim())
    .filter(Boolean)
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;
  const estDurationSec = Math.round(project.durationSec || (wordCount / 140) * 60);
  const selectedBedLabel =
    MUSIC_BEDS.find((b) => b.value === musicBed)?.label || musicBed;
  const previewVideo =
    project.outputVideos.find((v) => v.kind === 'preview' || v.kind === 'raw') ||
    project.outputVideos[0];

  return (
    <div className="space-y-6">
      {/* Video Preview (before generating voices) */}
      <div className="p-4 rounded-xl bg-ground-dimmer border border-signal/40 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="font-mono text-xs text-signal uppercase font-bold flex items-center gap-1.5">
              <Film className="w-4 h-4" aria-hidden="true" />
              <span>PASO 3 // VIDEO PREVIEW (SIN GASTAR VOZ AÚN)</span>
            </div>
            <p className="text-xs font-mono text-ink-secondary">
              Genera y revisa el MP4 1080×1920 con las 5 imágenes y animaciones. Si te convence, aprueba abajo para sintetizar las voces.
            </p>
          </div>
          {onRenderVideo && (
            <button
              type="button"
              disabled={isBusy}
              onClick={onRenderVideo}
              className="pill-button pill-secondary h-10 px-4 text-xs shrink-0 border-signal/50 text-signal hover:border-signal"
            >
              {isBusy ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Film className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{previewVideo ? 'REGENERAR VIDEO PREVIEW' : 'GENERAR VIDEO (SIN VOZ)'}</span>
            </button>
          )}
        </div>

        {previewVideo ? (
          <div className="mx-auto max-w-[300px] aspect-[9/16] rounded-xl overflow-hidden bg-ground border border-hairline">
            <video
              key={previewVideo.assetUrl}
              src={`${previewVideo.assetUrl}&v=${encodeURIComponent(project.updatedAt)}`}
              controls
              playsInline
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div className="p-6 rounded-lg bg-ground border border-dashed border-hairline text-center text-xs font-mono text-ink-secondary">
            Aún no hay un video MP4 renderizado. Haz clic en &ldquo;GENERAR VIDEO (SIN VOZ)&rdquo; para verlo aquí antes de aprobar las voces.
          </div>
        )}
      </div>

      {/* Gate 2 Banner */}
      <div className="p-4 rounded-xl bg-ground-dimmer border border-signal-lift/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="font-mono text-xs text-signal-lift uppercase font-bold">
            PASO 2 // INSPECCIÓN VISUAL DE QA (ANTES DE VOZ Y MP4)
          </div>
          <p className="text-xs font-mono text-ink-secondary">
            Verifica que ningún texto o sujeto choque con la zona de botones de Instagram (230px derechos), barra superior o subtítulos inferiores. Haz clic en cualquier frame para ampliarlo.
          </p>
        </div>

        <Toggle
          pressed={showSafeOverlay}
          onPressedChange={setShowSafeOverlay}
          className="pill-button h-9 px-3.5 text-xs shrink-0 bg-transparent text-ink border border-hairline hover:border-signal hover:text-signal data-[pressed]:text-signal data-[pressed]:border-signal"
        >
          {showSafeOverlay ? (
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span>{showSafeOverlay ? 'Ocultar IG_SAFE' : 'Mostrar IG_SAFE'}</span>
        </Toggle>
      </div>

      {/* QA PNG Grid */}
      {project.qaImages.length === 0 ? (
        <div className="p-8 rounded-xl bg-ground-dimmer border border-hairline text-center text-xs font-mono text-ink-secondary">
          <span className="font-mono text-xs">
            Aún no hay frames de QA renderizados para {project.compositionId}. Aprueba el Paso 1 (Guion) para generar los PNGs.
          </span>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {project.qaImages.map((img) => (
            <button
              key={img.name}
              type="button"
              onClick={() => setZoomedFrame(img)}
              aria-label={`Ampliar Frame ${img.frame} (${(img.frame / 30).toFixed(1)}s)`}
              className="group text-left rounded-xl overflow-hidden bg-ground-deep border border-hairline hover:border-signal/70 transition cursor-pointer flex flex-col"
            >
              <div className="relative aspect-[9/16] bg-ground overflow-hidden w-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`${img.assetUrl}&v=${encodeURIComponent(project.updatedAt)}`}
                  alt={img.name}
                  className="w-full h-full object-cover block"
                />
                <span className="absolute top-2 left-2 px-2 py-1 rounded-md bg-ground/85 border border-hairline text-[11px] font-mono text-ink opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1">
                  <ZoomIn className="w-3 h-3 text-signal" aria-hidden="true" />
                  Zoom
                </span>

                {/* Proportional IG_SAFE overlay for 1080x1920 */}
                {showSafeOverlay && (
                  <div className="absolute inset-0 pointer-events-none">
                    {/* Top IG chrome zone (y < 230 / 1920 = 11.98%) */}
                    <div
                      className="absolute top-0 left-0 right-0 bg-danger/15 border-b border-danger/60"
                      style={{ height: '11.98%' }}
                    />
                    {/* Right IG action rail (1080 - 850 = 230px -> 21.3%) */}
                    <div
                      className="absolute top-0 bottom-0 right-0 bg-danger/15 border-l border-danger/60"
                      style={{ width: '21.3%' }}
                    />
                    {/* Bottom IG description / handle zone (500 / 1920 = 26.04%) */}
                    <div
                      className="absolute bottom-0 left-0 right-0 bg-danger/20 border-t border-danger/60"
                      style={{ height: '26.04%' }}
                    />
                    {/* IG_SAFE valid frame */}
                    <div
                      className="absolute border border-dashed border-signal-lift/80"
                      style={{
                        left: '5.55%',
                        top: '11.98%',
                        width: '73.15%',
                        height: '51.3%',
                      }}
                    />
                    {/* Caption band y=1280 (66.67%) */}
                    <div
                      className="absolute left-[5.55%] w-[73.15%] border-y border-signal/70 bg-signal/10 text-[9px] font-mono text-signal text-center"
                      style={{ top: '64.5%', height: '4.5%' }}
                    >
                      CAPTIONS y=1280
                    </div>
                  </div>
                )}
              </div>

              <div className="px-2.5 py-2 flex items-center justify-between text-[11px] font-mono text-ink-secondary border-t border-hairline w-full">
                <span>Frame {img.frame}</span>
                <span>{(img.frame / 30).toFixed(1)}s</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Per-scene Image Re-roll Controls */}
      {imageScenes.length > 0 && (
        <div className="p-4 rounded-xl bg-ground-dimmer border border-hairline space-y-3">
          <div className="font-display text-sm text-ink">
            Regenerar imágenes individuales (si alguna escena no te convence)
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {imageScenes.map((sc) => {
              const promptVal = rerollPrompts[sc.id] ?? sc.imagePrompt ?? '';
              const modelVal = rerollModels[sc.id] ?? 'fast';
              return (
                <div key={sc.id} className="p-3 rounded-lg bg-ground border border-hairline space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-signal font-semibold">{sc.id} ({sc.imageFile})</span>
                    <Select
                      items={REROLL_MODELS}
                      value={modelVal}
                      onValueChange={(next) => {
                        if (next === 'fast' || next === 'pro') {
                          setRerollModels((p) => ({ ...p, [sc.id]: next }));
                        }
                      }}
                    >
                      <SelectTrigger
                        aria-label={`Modelo para ${sc.id}`}
                        className="input-technical rounded px-2 py-0.5 text-[11px] flex items-center gap-1.5 cursor-pointer"
                      >
                        <SelectValue />
                        <ChevronDown className="w-3 h-3 text-ink-muted" aria-hidden="true" />
                      </SelectTrigger>
                      <SelectContent className="min-w-(--anchor-width) z-50 bg-ground border border-hairline shadow-xl p-1 font-mono text-[11px]">
                        {REROLL_MODELS.map((m) => (
                          <SelectItem
                            key={m.value}
                            value={m.value}
                            className="px-2 py-1 cursor-pointer text-ink data-[highlighted]:bg-ground-dimmer data-[selected]:text-signal"
                          >
                            {m.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <textarea
                    rows={2}
                    aria-label={`Prompt de imagen para escena ${sc.id}`}
                    value={promptVal}
                    onChange={(e) =>
                      setRerollPrompts((p) => ({ ...p, [sc.id]: e.target.value }))
                    }
                    className="input-technical w-full rounded px-2 py-1 text-[11px]"
                  />
                  <AlertDialog>
                    <AlertDialogTrigger
                      disabled={isBusy}
                      data-agent-confirm="true"
                      className="pill-button pill-secondary min-h-10 h-10 px-3 text-xs w-full"
                    >
                      <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Regenerar {sc.imageFile}</span>
                    </AlertDialogTrigger>
                    <AlertDialogBackdrop className="fixed inset-0 z-50 bg-ground-deep/80 backdrop-blur-sm" />
                    <AlertDialogContent className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-ground-dimmer border border-hairline p-6 shadow-2xl space-y-4">
                      <AlertDialogTitle className="font-display text-base font-bold text-ink">
                        ¿Regenerar {sc.imageFile}?
                      </AlertDialogTitle>
                      <AlertDialogDescription className="text-xs font-mono text-ink-secondary leading-relaxed">
                        Se reemplazará la imagen actual de la escena <strong className="text-ink">{sc.id}</strong> usando el modelo <strong className="text-signal">{modelVal.toUpperCase()}</strong>. Esta acción consume créditos de generación de imagen.
                      </AlertDialogDescription>
                      <div className="flex items-center justify-end gap-2 pt-2">
                        <AlertDialogClose className="pill-button pill-secondary h-10 px-4 text-xs">
                          Cancelar
                        </AlertDialogClose>
                        <AlertDialogClose
                          value="confirm"
                          onClick={() =>
                            onRerollImage({ sceneId: sc.id, prompt: promptVal, model: modelVal })
                          }
                          className="pill-button pill-primary h-10 px-4 text-xs"
                        >
                          Sí, regenerar
                        </AlertDialogClose>
                      </div>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Gate 2 Final Approve & Render */}
      <div className="p-4 rounded-xl bg-ground-deep border border-signal/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1 flex-1">
          <div className="font-mono text-xs text-signal font-bold uppercase flex items-center gap-1.5">
            <Volume2 className="w-4 h-4" aria-hidden="true" />
            <span>Paso 4: Aprobar Video → Generar Voces ElevenLabs + Mezcla Final</span>
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <label htmlFor="qa-music-bed-select" className="font-mono text-[11px] text-ink-secondary">Cama musical de fondo:</label>
            <Select
              items={MUSIC_BEDS}
              value={musicBed}
              onValueChange={(next) => {
                if (next) setMusicBed(next);
              }}
            >
              <SelectTrigger
                id="qa-music-bed-select"
                aria-label="Cama musical de fondo"
                className="input-technical rounded-lg px-2.5 py-1.5 text-xs flex items-center gap-2 cursor-pointer"
              >
                <SelectValue />
                <ChevronDown className="w-3.5 h-3.5 text-ink-muted" aria-hidden="true" />
              </SelectTrigger>
              <SelectContent className="min-w-(--anchor-width) z-50 bg-ground border border-hairline shadow-xl p-1 font-mono text-xs">
                {MUSIC_BEDS.map((b) => (
                  <SelectItem
                    key={b.value}
                    value={b.value}
                    className="px-2.5 py-1.5 cursor-pointer text-ink data-[highlighted]:bg-ground-dimmer data-[selected]:text-signal"
                  >
                    {b.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <AlertDialog>
          <AlertDialogTrigger
            disabled={isBusy}
            data-agent-confirm="true"
            className="pill-button pill-primary h-11 px-6 text-xs shrink-0"
          >
            {isBusy ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <Sparkles className="w-4 h-4" aria-hidden="true" />}
            <span>APROBAR VIDEO → GENERAR VOCES</span>
          </AlertDialogTrigger>
          <AlertDialogBackdrop className="fixed inset-0 z-50 bg-ground-deep/80 backdrop-blur-sm" />
          <AlertDialogContent className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-ground-dimmer border border-signal/60 p-6 shadow-2xl space-y-4">
            <AlertDialogTitle className="font-display text-base font-bold text-ink">
              ¿Aprobar video y generar voces?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs font-mono text-ink-secondary leading-relaxed space-y-2">
              <span className="block">
                Se sintetizará la narración con <strong className="text-ink">ElevenLabs</strong> ({wordCount} palabras, ~{estDurationSec}s) y se renderizará el MP4 1080×1920 con cama musical <strong className="text-signal">{selectedBedLabel}</strong>.
              </span>
              <span className="block text-ink-muted">
                Tiempo estimado: 1–2 min. Consume saldo de voz ElevenLabs.
              </span>
            </AlertDialogDescription>
            <div className="flex items-center justify-end gap-2 pt-2">
              <AlertDialogClose className="pill-button pill-secondary h-10 px-4 text-xs">
                Cancelar
              </AlertDialogClose>
              <AlertDialogClose
                value="confirm"
                onClick={() => onApproveGate2({ musicBed })}
                className="pill-button pill-primary h-10 px-5 text-xs"
              >
                Confirmar y producir MP4
              </AlertDialogClose>
            </div>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      {/* QA Lightbox Modal */}
      <Dialog
        open={Boolean(zoomedFrame)}
        onOpenChange={(open) => {
          if (!open) setZoomedFrame(null);
        }}
      >
        <DialogBackdrop className="fixed inset-0 z-50 bg-ground-deep/85 backdrop-blur-sm" />
        <DialogContent className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-ground-dimmer border border-hairline p-4 shadow-2xl space-y-3">
          <div className="flex items-center justify-between gap-2">
            <DialogTitle className="font-mono text-xs font-bold text-ink">
              {zoomedFrame ? `Frame ${zoomedFrame.frame} (${(zoomedFrame.frame / 30).toFixed(1)}s)` : ''}
            </DialogTitle>
            <div className="flex items-center gap-2">
              <Toggle
                pressed={showSafeOverlay}
                onPressedChange={setShowSafeOverlay}
                className="pill-button h-8 px-3 text-[11px] bg-transparent text-ink border border-hairline hover:border-signal data-[pressed]:text-signal data-[pressed]:border-signal"
              >
                {showSafeOverlay ? 'Ocultar IG_SAFE' : 'Mostrar IG_SAFE'}
              </Toggle>
              <DialogClose
                aria-label="Cerrar vista ampliada"
                className="w-8 h-8 rounded-full bg-ground border border-hairline text-ink-secondary hover:text-ink flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </DialogClose>
            </div>
          </div>

          {zoomedFrame && (
            <div className="relative mx-auto aspect-[9/16] max-h-[75vh] rounded-xl overflow-hidden bg-ground border border-hairline">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`${zoomedFrame.assetUrl}&v=${encodeURIComponent(project.updatedAt)}`}
                alt={zoomedFrame.name}
                className="w-full h-full object-cover block"
              />
              {showSafeOverlay && (
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute top-0 left-0 right-0 bg-danger/15 border-b border-danger/60" style={{ height: '11.98%' }} />
                  <div className="absolute top-0 bottom-0 right-0 bg-danger/15 border-l border-danger/60" style={{ width: '21.3%' }} />
                  <div className="absolute bottom-0 left-0 right-0 bg-danger/20 border-t border-danger/60" style={{ height: '26.04%' }} />
                  <div
                    className="absolute border border-dashed border-signal-lift/80"
                    style={{ left: '5.55%', top: '11.98%', width: '73.15%', height: '51.3%' }}
                  />
                  <div
                    className="absolute left-[5.55%] w-[73.15%] border-y border-signal/70 bg-signal/10 text-[11px] font-mono text-signal text-center"
                    style={{ top: '64.5%', height: '4.5%' }}
                  >
                    CAPTIONS y=1280
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
