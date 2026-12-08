'use client';

import React, { useState } from 'react';
import { notify } from '@/lib/toaster';
import { BookMarked, Check, Copy, Download, Film, Loader2, Sparkles } from 'lucide-react';
import type { GeneratedSocialCopy, ShortProjectDetail } from '@/types/shorts';

interface SocialDeliveryPanelProps {
  project: ShortProjectDetail;
}

export const SocialDeliveryPanel: React.FC<SocialDeliveryPanelProps> = ({ project }) => {
  const [selectedVideoUrl, setSelectedVideoUrl] = useState(
    project.outputVideos[0]?.assetUrl || ''
  );
  const storageKey = `stardust-shorts-social-${project.slug}`;
  const [social, setSocial] = useState<GeneratedSocialCopy | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(storageKey);
      return raw ? (JSON.parse(raw) as GeneratedSocialCopy) : null;
    } catch {
      return null;
    }
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLogging, setIsLogging] = useState(false);
  const [loggedMsg, setLoggedMsg] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleGenerateCopy = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch('/api/shorts/caption', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'generate', slug: project.slug }),
      });
      const data = await res.json();
      if (!res.ok || !data.social) throw new Error(data.error || 'Error generando copy');
      setSocial(data.social);
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(data.social));
      } catch {
        // ignore quota errors
      }
      notify.success('Caption y Stories generados.');
    } catch (err: unknown) {
      const e = err as Error;
      notify.error(e.message || 'Error generando copy');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAppendLog = async () => {
    setIsLogging(true);
    try {
      const res = await fetch('/api/shorts/caption', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'log', slug: project.slug }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error registrando log');
      setLoggedMsg(`Registrado en ${data.logPath}`);
      notify.success(`Registrado en ${data.logPath}`);
    } catch (err: unknown) {
      const e = err as Error;
      notify.error(e.message || 'Error registrando log');
    } finally {
      setIsLogging(false);
    }
  };

  const copyText = (key: string, val: string) => {
    navigator.clipboard?.writeText(val);
    setCopiedKey(key);
    notify.info('Texto copiado al portapapeles.');
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const activeVideo =
    project.outputVideos.find((v) => v.assetUrl === selectedVideoUrl) || project.outputVideos[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: 9:16 Video Player */}
      <div className="lg:col-span-5 p-4 rounded-xl bg-ground-dimmer border border-hairline space-y-4">
        <div className="flex items-center justify-between">
          <span className="font-display text-sm text-ink flex items-center gap-2">
            <Film className="w-4 h-4 text-signal" />
            <span>Master Vertical 9:16</span>
          </span>
          {activeVideo && (
            <a
              href={activeVideo.assetUrl}
              download={activeVideo.name}
              className="pill-button pill-primary h-8 px-3 text-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Descargar MP4</span>
            </a>
          )}
        </div>

        {activeVideo ? (
          <div className="mx-auto max-w-[300px] aspect-[9/16] rounded-xl overflow-hidden bg-ground-deep border border-hairline">
            <video
              key={activeVideo.assetUrl}
              src={activeVideo.assetUrl}
              controls
              playsInline
              className="w-full h-full object-contain bg-ground-deep"
            />
          </div>
        ) : (
          <div className="p-10 rounded-xl bg-ground border border-hairline text-center text-xs font-mono text-ink-secondary">
            Todavía no hay MP4 renderizado. Completa el Gate 2 para generar el video final.
          </div>
        )}

        {project.outputVideos.length > 1 && (
          <div className="space-y-1.5">
            <div className="font-mono text-[10px] uppercase text-ink-secondary">Versiones disponibles</div>
            <div className="flex flex-wrap gap-1.5">
              {project.outputVideos.map((v) => (
                <button
                  key={v.assetUrl}
                  type="button"
                  onClick={() => setSelectedVideoUrl(v.assetUrl)}
                  className={`px-2.5 py-1.5 min-h-7 rounded text-[11px] font-mono border cursor-pointer ${
                    activeVideo?.assetUrl === v.assetUrl
                      ? 'border-signal bg-signal/15 text-signal font-semibold'
                      : 'border-hairline bg-ground text-ink-secondary'
                  }`}
                >
                  {v.kind.toUpperCase()} · {v.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Right: IG Caption + Stories + Log */}
      <div className="lg:col-span-7 p-5 rounded-xl bg-ground-dimmer border border-hairline space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-hairline">
          <div>
            <h2 className="font-display text-base text-ink">Entrega Social (@stardustletras)</h2>
            <p className="text-xs font-mono text-ink-secondary">
              Genera caption sin clichés de IA, 3 hashtags y secuencia de Stories desde voice.md.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isGenerating}
              onClick={handleGenerateCopy}
              className="pill-button pill-primary h-9 px-4 text-xs"
            >
              {isGenerating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span>Generar Caption + Stories</span>
            </button>
            <button
              type="button"
              disabled={isLogging || project.outputVideos.length === 0}
              title={
                project.outputVideos.length === 0
                  ? 'Renderiza el MP4 en Paso 2 antes de registrar en log.md'
                  : 'Registrar publicación en log.md'
              }
              onClick={handleAppendLog}
              className="pill-button pill-secondary h-9 px-3.5 text-xs"
            >
              <BookMarked className="w-3.5 h-3.5 text-signal-lift" />
              <span>Registrar en log.md</span>
            </button>
          </div>
        </div>

        {loggedMsg && (
          <div className="p-2.5 rounded-lg bg-signal-lift/10 border border-signal-lift/40 text-xs font-mono text-signal-lift">
            {loggedMsg}
          </div>
        )}

        {social ? (
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-ground border border-hairline space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-signal uppercase font-bold">Caption + Hashtags</span>
                <button
                  type="button"
                  onClick={() =>
                    copyText('caption', `${social.caption}\n\n${social.hashtags.join(' ')}`)
                  }
                  className="text-ink-secondary hover:text-ink flex items-center gap-1 min-h-8 px-2.5 rounded-md cursor-pointer"
                >
                  {copiedKey === 'caption' ? (
                    <Check className="w-3.5 h-3.5 text-signal-lift" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedKey === 'caption' ? 'Copiado' : 'Copiar'}</span>
                </button>
              </div>
              <p className="text-xs text-ink leading-relaxed whitespace-pre-wrap">{social.caption}</p>
              <div className="text-xs font-mono text-signal-lift">{social.hashtags.join(' ')}</div>
            </div>

            <div className="space-y-2">
              <div className="font-mono text-xs text-ink-secondary uppercase">Secuencia de Stories</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {social.stories.map((st) => (
                  <div key={st.frame} className="p-3 rounded-lg bg-ground border border-hairline space-y-1.5 text-xs">
                    <div className="font-mono text-[10px] text-signal font-bold">STORY 0{st.frame}</div>
                    <div className="text-ink font-medium">{st.text}</div>
                    <div className="text-[11px] text-ink-secondary">Visual: {st.visual}</div>
                    <div className="text-[11px] font-mono text-signal-lift">Sticker: {st.sticker}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="p-8 rounded-lg bg-ground border border-hairline text-center text-xs font-mono text-ink-secondary">
            Haz clic en &ldquo;Generar Caption + Stories&rdquo; para redactar el texto de publicación adaptado a tu voz.
          </div>
        )}
      </div>
    </div>
  );
};
