'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Loader2, CheckCircle2, AlertTriangle, Download, Film } from 'lucide-react';

interface RenderProgressModalProps {
  jobId: string | null;
  songTitle: string;
  artist: string;
  aspectRatio: string;
  onClose: () => void;
  onSuccess?: (videoUrl: string) => void;
}

export const RenderProgressModal: React.FC<RenderProgressModalProps> = ({
  jobId,
  songTitle,
  artist,
  aspectRatio,
  onClose,
  onSuccess,
}) => {
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState('Iniciando pipeline de render Remotion...');
  const [timeRemaining, setTimeRemaining] = useState<string | null>(null);
  const [status, setStatus] = useState<'bundling' | 'rendering' | 'encoding' | 'completed' | 'error'>('bundling');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const downloadedJobsRef = useRef<Set<string>>(new Set());
  const onSuccessRef = useRef(onSuccess);
  onSuccessRef.current = onSuccess;

  useEffect(() => {
    if (!jobId) return;

    setProgress(0);
    setStatus('bundling');
    setStage('Compilando composición y sincronizando fuentes de audio...');
    setErrorMsg(null);

    const pollInterval = setInterval(async () => {
      try {
        const res = await fetch(`/api/render/progress?jobId=${jobId}`);
        if (!res.ok) throw new Error('Error consultando el progreso del video.');

        const data = await res.json();

        setProgress(data.progress || 0);
        setStatus(data.status);
        if (data.stage) setStage(data.stage);
        if (data.timeRemaining) setTimeRemaining(data.timeRemaining);

        if (data.status === 'completed' && data.videoUrl) {
          clearInterval(pollInterval);
          setVideoUrl(data.videoUrl);

          if (!downloadedJobsRef.current.has(jobId)) {
            downloadedJobsRef.current.add(jobId);

            const a = document.createElement('a');
            a.href = data.videoUrl;
            a.download = data.fileName || `${artist} - ${songTitle}.mp4`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);

            if (onSuccessRef.current) {
              onSuccessRef.current(data.videoUrl);
            }
          }
        } else if (data.status === 'error') {
          clearInterval(pollInterval);
          setErrorMsg(data.error || 'Ocurrió un error inesperado durante el renderizado.');
        }
      } catch (err: unknown) {
        console.warn('Fallo polling de progreso:', err);
      }
    }, 900);

    return () => clearInterval(pollInterval);
  }, [jobId, artist, songTitle]);

  if (!jobId) return null;

  const handleCancel = async () => {
    try {
      await fetch(`/api/render/progress?jobId=${jobId}`, { method: 'DELETE' });
    } catch {}
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-ink/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-ground border border-hairline max-w-lg w-full p-6 relative overflow-hidden text-ink">
        {/* Signal Accent Top Hairline */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-signal" />

        {/* Header con botón de cerrar */}
        <div className="flex items-start justify-between gap-4 mb-4 hairline-b pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-ground-dimmer border border-hairline text-ink flex items-center justify-center flex-shrink-0">
              {status === 'completed' ? (
                <CheckCircle2 className="w-5 h-5 text-signal" />
              ) : status === 'error' ? (
                <AlertTriangle className="w-5 h-5 text-ink" />
              ) : (
                <Film className="w-5 h-5 text-signal animate-pulse" />
              )}
            </div>
            <div>
              <h3 className="font-display text-sm tracking-tight text-ink">
                {status === 'completed'
                  ? 'EXPORTACIÓN COMPLETA // MP4_READY'
                  : status === 'error'
                  ? 'ERROR EN PIPELINE'
                  : 'PROCESANDO MASTER REMOTION 60FPS'}
              </h3>
              <p className="font-mono text-xs text-ink-muted truncate max-w-[280px]">
                {artist ? `${artist} - ` : ''}{songTitle} · {aspectRatio}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={status === 'completed' || status === 'error' ? onClose : handleCancel}
            className="text-ink-muted hover:text-ink p-1 font-mono text-xs"
          >
            [ESC]
          </button>
        </div>

        {/* Cuerpo del Progreso */}
        {status !== 'error' && (
          <div className="space-y-4 my-6">
            <div className="flex items-end justify-between font-mono">
              <div>
                <span className="font-display font-extrabold text-3xl sm:text-4xl text-ink tracking-tight">
                  {progress}%
                </span>
                <span className="text-xs text-ink-muted ml-2">PROCESADO</span>
              </div>
              {timeRemaining && status === 'rendering' && (
                <span className="font-mono-meta text-[11px] text-signal bg-ground-dimmer border border-signal px-2.5 py-1">
                  EST: {timeRemaining}
                </span>
              )}
            </div>

            {/* Barra de progreso */}
            <div className="w-full bg-ground-dimmer h-2 overflow-hidden border border-hairline">
              <div
                className="h-full bg-ink transition-all duration-300 ease-out"
                style={{ width: `${Math.max(4, progress)}%` }}
              />
            </div>

            {/* Etapa actual */}
            <div className="flex items-center gap-2 text-xs font-mono text-ink-secondary">
              {status !== 'completed' && <Loader2 className="w-3.5 h-3.5 animate-spin text-signal flex-shrink-0" />}
              <span className="truncate">{stage}</span>
            </div>
          </div>
        )}

        {/* Mensaje de Error */}
        {status === 'error' && (
          <div className="my-5 p-4 bg-ground-dimmer border border-signal text-ink text-xs space-y-1 font-mono">
            <div className="font-bold">Fallo en la generación del video:</div>
            <div className="text-[11px] leading-relaxed break-words">{errorMsg}</div>
          </div>
        )}

        {/* Acciones del Modal */}
        <div className="flex items-center justify-end gap-3 pt-3 hairline-t">
          {status === 'completed' && videoUrl && (
            <>
              <button
                type="button"
                onClick={onClose}
                className="pill-button pill-secondary h-9 px-4 text-[10px]"
              >
                Cerrar
              </button>
              <a
                href={videoUrl}
                download={`${artist} - ${songTitle}.mp4`}
                className="pill-button pill-primary h-9 px-4 text-[10px]"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Descargar MP4</span>
              </a>
            </>
          )}

          {status === 'error' && (
            <button
              type="button"
              onClick={onClose}
              className="pill-button pill-secondary h-9 px-4 text-[10px]"
            >
              Cerrar
            </button>
          )}

          {status !== 'completed' && status !== 'error' && (
            <button
              type="button"
              onClick={handleCancel}
              className="pill-button pill-secondary h-8 px-3 text-[10px] text-ink-secondary"
            >
              Cancelar
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
