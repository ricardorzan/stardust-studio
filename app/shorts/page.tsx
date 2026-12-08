'use client';

import React, { useCallback, useEffect, useState } from 'react';
import dynamicImport from 'next/dynamic';
import { Tabs, TabsList, TabsPanel, TabsTab } from '@ui-sdk/react/tabs';
import {
  ArrowLeft,
  Film,
  Loader2,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { AppTopBar } from '@/components/AppTopBar';
import { notify } from '@/lib/toaster';
import type {
  ModularVoxSpec,
  SafeZonePlatform,
  ShortBeatVoLine,
  ShortJobState,
  ShortProjectDetail,
  ShortProjectSummary,
  ShortStyleConfig,
} from '@/types/shorts';
import { ShortsLibrary } from '@/components/shorts/ShortsLibrary';
import { ShortCreatorWizard } from '@/components/shorts/ShortCreatorWizard';
import { ScriptGateEditor } from '@/components/shorts/ScriptGateEditor';
import { ShortStyleEditor } from '@/components/shorts/ShortStyleEditor';
import { QaGalleryGate } from '@/components/shorts/QaGalleryGate';
import { PipelineProgressPanel } from '@/components/shorts/PipelineProgressPanel';
import { SocialDeliveryPanel } from '@/components/shorts/SocialDeliveryPanel';

const ShortLivePlayer = dynamicImport(
  () => import('@/components/shorts/ShortLivePlayer').then((m) => m.ShortLivePlayer),
  {
    ssr: false,
    loading: () => (
      <div className="rounded-2xl bg-ground-dimmer border border-hairline p-8 flex flex-col items-center justify-center gap-3 min-h-[540px] text-xs font-mono text-ink-secondary">
        <Loader2 className="w-6 h-6 animate-spin text-signal" />
        <span>CARGANDO MONITOR 9:16 REMOTION...</span>
      </div>
    ),
  }
);

type ViewMode = 'library' | 'wizard' | 'detail';
type DetailTab = 'script' | 'style' | 'render' | 'delivery';

export default function ShortsStudioPage() {
  const [view, setView] = useState<ViewMode>('library');
  const [activeTab, setActiveTab] = useState<DetailTab>('script');
  const [projects, setProjects] = useState<ShortProjectSummary[]>([]);
  const [activeProject, setActiveProject] = useState<ShortProjectDetail | null>(null);
  const [draftSpec, setDraftSpec] = useState<ModularVoxSpec | null>(null);
  const [draftVo, setDraftVo] = useState<ShortBeatVoLine[]>([]);
  const [safeZone, setSafeZone] = useState<SafeZonePlatform>('tiktok');
  const [activeJob, setActiveJob] = useState<ShortJobState | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingStyle, setIsSavingStyle] = useState(false);
  const [isHydrating, setIsHydrating] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  const loadLibrary = useCallback(async () => {
    try {
      const res = await fetch('/api/shorts/projects');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error cargando proyectos');
      setProjects(data.projects || []);
    } catch (err: unknown) {
      const e = err as Error;
      notify.error(e.message || 'Error cargando proyectos');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/shorts/projects', { signal: controller.signal })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Error cargando proyectos');
        setProjects(data.projects || []);
      })
      .catch((err: unknown) => {
        if ((err as Error).name === 'AbortError') return;
        const e = err as Error;
        notify.error(e.message || 'Error cargando proyectos');
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, []);

  const syncProjectIntoState = useCallback((proj: ShortProjectDetail) => {
    setActiveProject(proj);
    setDraftSpec(proj.scenes);
    setDraftVo(proj.beats?.vo || []);
    setIsDirty(false);
  }, []);

  // Scroll to top when switching views or detail tabs (fixes mobile scroll retention)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [view, activeTab]);

  // Warn before closing/refreshing tab when unsaved edits exist
  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const confirmReturnToLibrary = useCallback(() => {
    if (
      isDirty &&
      typeof window !== 'undefined' &&
      !window.confirm('Tienes cambios sin guardar en el guion o estilo. ¿Salir a la biblioteca de todos modos?')
    ) {
      return;
    }
    setView('library');
    setActiveProject(null);
    setDraftSpec(null);
    setIsDirty(false);
  }, [isDirty]);

  const openProject = useCallback(
    async (slug: string, preferredTab?: DetailTab) => {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/shorts/projects/${encodeURIComponent(slug)}`);
        const data = await res.json();
        if (!res.ok || !data.project) throw new Error(data.error || 'Proyecto no encontrado');
        const proj: ShortProjectDetail = data.project;
        syncProjectIntoState(proj);
        setView('detail');
        if (preferredTab) {
          setActiveTab(preferredTab);
        } else if (proj.stage === 'rendered' || proj.outputVideos.length > 0) {
          setActiveTab('delivery');
        } else if (proj.stage === 'qa_ready') {
          setActiveTab('render');
        } else if (proj.stage === 'draft') {
          setActiveTab('script');
        } else if (proj.scenes) {
          setActiveTab('style');
        } else {
          setActiveTab('script');
        }
      } catch (err: unknown) {
        const e = err as Error;
        notify.error(e.message || 'Proyecto no encontrado');
      } finally {
        setIsLoading(false);
      }
    },
    [syncProjectIntoState]
  );

  // Poll active background job
  useEffect(() => {
    if (!activeJob || activeJob.status !== 'running') return;
    const timer = setInterval(async () => {
      try {
        const res = await fetch(`/api/shorts/jobs/${encodeURIComponent(activeJob.id)}`);
        const data = await res.json();
        if (res.ok && data.job) {
          const updated: ShortJobState = data.job;
          setActiveJob(updated);
          if (updated.status === 'completed') {
            await loadLibrary();
            if (activeProject?.slug === updated.slug) {
              const nextTab: DetailTab =
                updated.kind === 'gate2_render' || updated.kind === 'generate_voice'
                  ? 'delivery'
                  : updated.kind === 'render_video'
                  ? 'render'
                  : 'style';
              await openProject(updated.slug, nextTab);
            }
          }
        }
      } catch {
        // transient polling hiccup
      }
    }, 1500);
    return () => clearInterval(timer);
  }, [activeJob, activeProject?.slug, loadLibrary, openProject]);

  const dispatchRun = async (body: Record<string, unknown>) => {
    try {
      const res = await fetch('/api/shorts/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok || !data.job) {
        throw new Error(data.error || 'No se pudo iniciar el proceso');
      }
      setActiveJob(data.job);
    } catch (err: unknown) {
      const e = err as Error;
      notify.error(e.message || 'No se pudo iniciar el proceso');
    }
  };

  const handleStyleChange = (nextStyle: ShortStyleConfig) => {
    setDraftSpec((prev) => (prev ? { ...prev, style: nextStyle } : prev));
    setIsDirty(true);
  };

  const handleSaveStyle = async () => {
    if (!activeProject || !draftSpec) return;
    setIsSavingStyle(true);
    try {
      const payload: Record<string, unknown> = { scenes: draftSpec };
      if (activeProject.beats && draftVo.length > 0) {
        payload.beats = { ...activeProject.beats, vo: draftVo };
      }
      const res = await fetch(`/api/shorts/projects/${encodeURIComponent(activeProject.slug)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.project) throw new Error(data.error || 'Error guardando estilo');
      syncProjectIntoState(data.project);
      notify.success('Estilo, motion graphics y guion guardados.');
    } catch (err: unknown) {
      const e = err as Error;
      notify.error(e.message || 'Error guardando estilo');
    } finally {
      setIsSavingStyle(false);
    }
  };

  const handleHydrateModular = async () => {
    if (!activeProject) return;
    setIsHydrating(true);
    try {
      const res = await fetch(`/api/shorts/projects/${encodeURIComponent(activeProject.slug)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'hydrate_modular' }),
      });
      const data = await res.json();
      if (!res.ok || !data.project) {
        throw new Error(data.error || 'No se pudo convertir el proyecto al editor en vivo.');
      }
      syncProjectIntoState(data.project);
      setActiveTab('style');
      await loadLibrary();
      notify.success('Proyecto convertido al Editor en Vivo con Motion Graphics v2.');
    } catch (err: unknown) {
      const e = err as Error;
      notify.error(e.message || 'Error activando editor en vivo');
    } finally {
      setIsHydrating(false);
    }
  };

  const isBusy = activeJob?.status === 'running';
  const mainMaxWidth = view === 'detail' ? 'max-w-7xl' : 'max-w-6xl';

  return (
    <div className="min-h-screen flex flex-col bg-ground stardust-sky text-ink selection:bg-signal selection:text-ground">
      <AppTopBar
        surface="SHORTS"
        leftSlot={
          view === 'detail' && activeProject ? (
            <button
              type="button"
              onClick={confirmReturnToLibrary}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-ground-dimmer border border-hairline text-xs font-mono text-ink-secondary hover:text-ink cursor-pointer"
            >
              <span>Biblioteca</span>
              <span>/</span>
              <span className="text-signal font-semibold truncate max-w-[180px]">
                {activeProject.slug}
              </span>
              {isDirty && (
                <span className="w-1.5 h-1.5 rounded-full bg-signal" title="Cambios sin guardar" />
              )}
            </button>
          ) : null
        }
      />

      <main className={`flex-1 ${mainMaxWidth} w-full mx-auto px-4 sm:px-6 py-6 space-y-6`}>
        {view === 'library' && (
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-hairline">
            <div className="space-y-1">
              <div className="font-mono text-[11px] uppercase tracking-widest text-signal-lift flex items-center gap-2">
                <Film className="w-3.5 h-3.5" />
                <span>@stardustletras · FaceLess Shorts Studio</span>
              </div>
              <h1 className="font-serif-editorial text-3xl sm:text-4xl text-ink text-balance">
                Fábrica y Editor Visual de Shorts <span className="whitespace-nowrap">9:16</span>
              </h1>
              <p className="text-xs font-mono text-ink-secondary max-w-2xl">
                Guion con Gemini, vista previa en vivo con Remotion Player, safe zones centradas (TikTok / Reels / YT Shorts) y render unificado 1080×1920.
              </p>
            </div>
            <div className="font-mono text-xs text-ink-secondary shrink-0">
              {isLoading ? (
                <span>Cargando proyectos...</span>
              ) : (
                <>
                  {projects.length} proyectos en <code className="text-ink">content/</code>
                </>
              )}
            </div>
          </div>
        )}

        {activeJob && (
          <PipelineProgressPanel
            job={activeJob}
            onDismiss={() => setActiveJob(null)}
          />
        )}

        {isLoading && view !== 'detail' ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3 text-xs font-mono text-ink-secondary">
            <Loader2 className="w-6 h-6 animate-spin text-signal" />
            <span>Leyendo biblioteca de Shorts...</span>
          </div>
        ) : view === 'library' ? (
          <>
            <h2 className="sr-only">Biblioteca de proyectos</h2>
            <ShortsLibrary
              projects={projects}
              onSelectProject={(slug) => openProject(slug)}
              onNewShort={() => setView('wizard')}
            />
          </>
        ) : view === 'wizard' ? (
          <ShortCreatorWizard
            onCancel={() => setView('library')}
            onCreated={async (created) => {
              await loadLibrary();
              syncProjectIntoState(created);
              setView('detail');
              setActiveTab('script');
            }}
          />
        ) : activeProject ? (
          <Tabs
            value={activeTab}
            onValueChange={(next) => {
              if (next === 'script' || next === 'style' || next === 'render' || next === 'delivery') {
                setActiveTab(next);
              }
            }}
            className="space-y-5"
          >
            {/* Project Header + 4-Step Tabs */}
            <div className="p-4 rounded-xl bg-ground-dimmer border border-hairline flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <button
                  type="button"
                  aria-label="Volver a la biblioteca de Shorts"
                  onClick={confirmReturnToLibrary}
                  className="sm:hidden px-3 py-2 rounded-lg bg-ground border border-hairline text-ink-secondary hover:text-ink cursor-pointer min-h-11 inline-flex items-center gap-1.5 text-xs font-mono shrink-0"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Biblioteca</span>
                </button>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 font-mono text-[11px] text-signal-lift uppercase">
                    <Sparkles className="w-3 h-3" />
                    <span>{activeProject.slug} · {activeProject.compositionId}</span>
                  </div>
                  <h1 className="font-serif-editorial text-2xl sm:text-3xl text-ink truncate">
                    {activeProject.artist} — {activeProject.title}
                  </h1>
                </div>
              </div>

              <TabsList
                aria-label="Fases de producción del Short"
                className="inline-flex flex-wrap gap-1 p-1 rounded-full bg-ground border border-hairline text-xs font-mono"
              >
                <TabsTab
                  value="script"
                  className="px-3.5 py-2 sm:py-1.5 min-h-10 sm:min-h-0 rounded-full transition cursor-pointer text-ink-secondary hover:text-ink data-[selected]:bg-signal data-[selected]:text-ground data-[selected]:font-bold inline-flex items-center gap-1.5"
                >
                  <span>01 Guion (IA)</span>
                  {Boolean(activeProject.beats?.vo?.length) && (
                    <span className="w-1.5 h-1.5 rounded-full bg-signal-lift" aria-hidden="true" />
                  )}
                </TabsTab>
                <TabsTab
                  value="style"
                  className="px-3.5 py-2 sm:py-1.5 min-h-10 sm:min-h-0 rounded-full transition cursor-pointer text-ink-secondary hover:text-ink data-[selected]:bg-signal data-[selected]:text-ground data-[selected]:font-bold inline-flex items-center gap-1.5"
                >
                  <span>02 Propuesta UI</span>
                  {activeProject.generatedLayers.length > 0 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-signal-lift" aria-hidden="true" />
                  )}
                </TabsTab>
                <TabsTab
                  value="render"
                  className="px-3.5 py-2 sm:py-1.5 min-h-10 sm:min-h-0 rounded-full transition cursor-pointer text-ink-secondary hover:text-ink data-[selected]:bg-signal data-[selected]:text-ground data-[selected]:font-bold inline-flex items-center gap-1.5"
                >
                  <span>03 Video &amp; Voces</span>
                  {(activeProject.outputVideos.some((v) => v.kind === 'preview' || v.kind === 'raw') ||
                    activeProject.qaImages.length > 0) && (
                    <span className="w-1.5 h-1.5 rounded-full bg-signal-lift" aria-hidden="true" />
                  )}
                </TabsTab>
                <TabsTab
                  value="delivery"
                  className="px-3.5 py-2 sm:py-1.5 min-h-10 sm:min-h-0 rounded-full transition cursor-pointer text-ink-secondary hover:text-ink data-[selected]:bg-signal data-[selected]:text-ground data-[selected]:font-bold inline-flex items-center gap-1.5"
                >
                  <span>04 Entrega ({activeProject.outputVideos.length})</span>
                  {activeProject.outputVideos.length > 0 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-signal-lift" aria-hidden="true" />
                  )}
                </TabsTab>
              </TabsList>
            </div>

            <TabsPanel value="delivery" keepMounted className={activeTab === 'delivery' ? undefined : 'hidden'}>
              <SocialDeliveryPanel key={activeProject.slug} project={activeProject} />
            </TabsPanel>

            <div
              className={
                activeTab === 'delivery'
                  ? 'hidden'
                  : 'grid grid-cols-1 xl:grid-cols-12 gap-6 items-start'
              }
            >
              {/* Left Column: Live 9:16 Player OR Hydrate CTA */}
              <div className="xl:col-span-5 xl:sticky xl:top-20 space-y-4">
                {draftSpec ? (
                  <ShortLivePlayer
                    spec={draftSpec}
                    vo={draftVo}
                    voiceAudioUrl={activeProject.voiceAssetUrl}
                    safeZone={safeZone}
                    onChangeSafeZone={setSafeZone}
                  />
                ) : (
                  <div className="p-6 rounded-2xl bg-ground-dimmer border border-signal/50 space-y-4 text-center">
                    <Wand2 className="w-8 h-8 text-signal mx-auto" aria-hidden="true" />
                    <div className="space-y-1.5">
                      <h2 className="font-display text-lg text-ink">
                        Proyecto Artesanal Legacy
                      </h2>
                      <p className="text-xs font-mono text-ink-secondary leading-relaxed">
                        Este short se creó antes del Editor en Vivo. Puedes ver el MP4 final en <strong>04 Entrega</strong> o convertir sus beats y capas en un <code>scenes.json</code> editable en 1 clic.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={isHydrating}
                      onClick={handleHydrateModular}
                      className="pill-button pill-primary h-10 px-5 text-xs mx-auto"
                    >
                      {isHydrating ? (
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Wand2 className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>ACTIVAR EDITOR EN VIVO</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Right Column: Active Editor Tab */}
              <div className="xl:col-span-7">
                <TabsPanel value="script" keepMounted>
                  <ScriptGateEditor
                    key={`${activeProject.slug}-${Boolean(activeProject.scenes)}`}
                    project={activeProject}
                    liveStyle={draftSpec?.style}
                    onDraftChange={(nextScenes, nextVo) => {
                      setDraftSpec((prev) => ({
                        ...nextScenes,
                        style: prev?.style ?? nextScenes.style,
                      }));
                      setDraftVo(nextVo);
                      setIsDirty(true);
                    }}
                    onSaved={(updated) => syncProjectIntoState(updated)}
                    onStartGate1Qa={(opts) =>
                      dispatchRun({
                        action: 'gate1_qa',
                        slug: activeProject.slug,
                        ...opts,
                      })
                    }
                    isBusy={isBusy}
                  />
                </TabsPanel>

                <TabsPanel value="style" keepMounted>
                  {draftSpec ? (
                    <div className="space-y-5">
                      {activeProject.generatedLayers.length > 0 && (
                        <div className="p-4 rounded-xl bg-ground-dimmer border border-hairline space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-semibold text-signal-lift uppercase">
                              Imágenes generadas para la propuesta UI ({activeProject.generatedLayers.length})
                            </span>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                            {activeProject.generatedLayers.map((layer) => (
                              <div
                                key={layer.name}
                                className="rounded-lg overflow-hidden border border-hairline bg-ground"
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={`${layer.assetUrl}&v=${encodeURIComponent(activeProject.updatedAt)}`}
                                  alt={layer.name}
                                  className="w-full aspect-video object-cover block"
                                />
                                <div className="px-2 py-1 text-[10px] font-mono text-ink-secondary truncate">
                                  {layer.name}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <ShortStyleEditor
                        style={draftSpec.style}
                        onChangeStyle={handleStyleChange}
                        onSave={handleSaveStyle}
                        isSaving={isSavingStyle}
                      />

                      <div className="p-4 rounded-xl bg-ground-deep border border-signal/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="text-xs font-mono text-ink-secondary">
                          Siguiente paso: renderizar el video MP4 1080×1920 para revisarlo antes de generar las voces.
                        </div>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={async () => {
                            if (isDirty) await handleSaveStyle();
                            await dispatchRun({
                              action: 'render_video',
                              slug: activeProject.slug,
                            });
                          }}
                          className="pill-button pill-primary h-11 px-6 text-xs shrink-0"
                        >
                          {isBusy ? (
                            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          ) : (
                            <Film className="w-4 h-4" aria-hidden="true" />
                          )}
                          <span>GENERAR VIDEO (PREVIEW)</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-6 rounded-xl bg-ground-dimmer border border-hairline text-xs font-mono text-ink-secondary">
                      Activa primero el Editor en Vivo en el panel izquierdo para editar presets, subtítulos y motion graphics.
                    </div>
                  )}
                </TabsPanel>

                <TabsPanel value="render" keepMounted>
                  <QaGalleryGate
                    project={activeProject}
                    onRenderVideo={() =>
                      dispatchRun({
                        action: 'render_video',
                        slug: activeProject.slug,
                      })
                    }
                    onRerollImage={(opts) =>
                      dispatchRun({
                        action: 'reroll_image',
                        slug: activeProject.slug,
                        ...opts,
                      })
                    }
                    onApproveGate2={(opts) =>
                      dispatchRun({
                        action: 'generate_voice',
                        slug: activeProject.slug,
                        ...opts,
                      })
                    }
                    isBusy={isBusy}
                  />
                </TabsPanel>
              </div>
            </div>
          </Tabs>
        ) : null}
      </main>
    </div>
  );
}
