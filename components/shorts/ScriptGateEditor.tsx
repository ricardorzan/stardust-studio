'use client';

import React, { useState } from 'react';
import { SegmentedControl, SegmentedControlItem } from '@ui-sdk/react/segmented-control';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@ui-sdk/react/select';
import { notify } from '@/lib/toaster';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  Copy,
  Loader2,
  Play,
  Plus,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type {
  ModularScene,
  ModularSceneType,
  ModularVoxSpec,
  ShortBeatVoLine,
  ShortBeatsJson,
  ShortHookOption,
  ShortProjectDetail,
  ShortProjectMode,
  ShortStyleConfig,
} from '@/types/shorts';

interface ScriptGateEditorProps {
  project: ShortProjectDetail;
  liveStyle?: ShortStyleConfig;
  onDraftChange?: (nextScenes: ModularVoxSpec, nextVo: ShortBeatVoLine[]) => void;
  onSaved: (updated: ShortProjectDetail) => void;
  onStartGate1Qa: (opts: { youtubeUrl?: string; imageModel: 'fast' | 'pro'; forceImages?: boolean }) => void;
  isBusy: boolean;
}

const SCENE_TYPES: Array<{ value: ModularSceneType; label: string }> = [
  { value: 'vinyl-intro', label: 'Vinilo Intro' },
  { value: 'photo-card', label: 'Foto Editorial' },
  { value: 'daw-rack', label: 'Rack Pistas DAW' },
  { value: 'step-sequencer', label: 'Step Sequencer' },
  { value: 'split-compare', label: 'Comparación Split' },
  { value: 'lyric-swell', label: 'Coro Bilingüe' },
  { value: 'kinetic-stat', label: 'Dato Cinético' },
  { value: 'quote-spotlight', label: 'Cita Destacada' },
  { value: 'closing-loop', label: 'Cierre Loop' },
];

export const ScriptGateEditor: React.FC<ScriptGateEditorProps> = ({
  project,
  liveStyle,
  onDraftChange,
  onSaved,
  onStartGate1Qa,
  isBusy,
}) => {
  const [mode, setMode] = useState<ShortProjectMode>(project.mode);
  const [youtubeUrl, setYoutubeUrl] = useState(project.youtubeUrl || '');
  const [imageModel, setImageModel] = useState<'fast' | 'pro'>('fast');
  const [beats, setBeats] = useState<ShortBeatsJson>(
    project.beats || {
      id: project.slug,
      title: `${project.artist} — ${project.title}`,
      composition: project.compositionId,
      format: { width: 1080, height: 1920, fps: 30, durationSec: project.durationSec || 48 },
      vo: [],
    }
  );
  const [scenes, setScenes] = useState<ModularVoxSpec>(
    project.scenes || {
      projectId: project.slug,
      compositionId: project.compositionId,
      title: project.title,
      artist: project.artist,
      durationSec: project.durationSec || 48,
      onScreenCards: [],
      scenes: [],
    }
  );
  const [isSaving, setIsSaving] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);

  React.useEffect(() => {
    onDraftChange?.(
      liveStyle ? { ...scenes, style: liveStyle } : scenes,
      beats.vo
    );
    // Only sync when scenes or beats change internally
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scenes, beats]);

  const wordCount = beats.vo
    .map((l) => l.text.trim())
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;
  const estSeconds140Wpm = Math.round((wordCount / 140) * 60);
  const wordCountOk = wordCount >= 100 && wordCount <= 155;

  const applyHookOption = (opt: ShortHookOption) => {
    setBeats((prev) => {
      const nextVo = [...prev.vo];
      if (nextVo.length > 0) {
        nextVo[0] = { ...nextVo[0], text: opt.spokenHook };
      } else {
        nextVo.push({ beat: 'hook', start: 0.25, end: 3.5, text: opt.spokenHook });
      }
      return { ...prev, vo: nextVo };
    });

    setScenes((prev) => {
      const nextCards = [...prev.onScreenCards];
      if (nextCards.length > 0) {
        nextCards[0] = { ...nextCards[0], kicker: opt.kicker, text: opt.onScreenHook };
      } else {
        nextCards.push({
          fromSec: 0,
          durationSec: 3,
          variant: 'hook',
          kicker: opt.kicker,
          text: opt.onScreenHook,
        });
      }
      return { ...prev, onScreenCards: nextCards };
    });
  };

  const persistChanges = async (): Promise<boolean> => {
    setIsSaving(true);
    try {
      const cardsMd = scenes.onScreenCards
        .map((c) => `- ${c.fromSec.toFixed(2)}s [${c.variant}]: ${c.kicker ? `${c.kicker} | ` : ''}${c.text}`)
        .join('\n');
      const beatsMd = beats.vo
        .map((b) => `- **${b.beat}** (${b.start.toFixed(1)}s–${b.end.toFixed(1)}s): ${b.text}`)
        .join('\n');
      const nextScriptMd = `# ${project.artist} — ${project.title}\n\n## On-Screen Cards\n${cardsMd}\n\n## Guion (${wordCount} palabras · ~${estSeconds140Wpm}s)\n${beatsMd}\n`;

      const mergedScenes: ModularVoxSpec = liveStyle
        ? { ...scenes, style: liveStyle }
        : scenes;

      const res = await fetch(`/api/shorts/projects/${encodeURIComponent(project.slug)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          youtubeUrl,
          scriptMd: nextScriptMd,
          beats,
          scenes: mergedScenes,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.project) {
        throw new Error(data.error || 'Error guardando cambios');
      }
      onSaved(data.project);
      notify.success('Cambios guardados en disco.');
      return true;
    } catch (err: unknown) {
      const e = err as Error;
      notify.error(e.message || 'Error guardando cambios');
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const handleApproveGate1 = async () => {
    const ok = await persistChanges();
    if (ok) {
      onStartGate1Qa({ youtubeUrl, imageModel });
    }
  };

  const updateScene = (idx: number, patch: Partial<ModularScene>) => {
    setScenes((prev) => {
      const copy = [...prev.scenes];
      copy[idx] = { ...copy[idx], ...patch };
      return { ...prev, scenes: copy };
    });
  };

  const addScene = () => {
    setScenes((prev) => {
      const lastEnd = prev.scenes[prev.scenes.length - 1]?.endSec ?? 0;
      const nextNum = prev.scenes.length + 1;
      return {
        ...prev,
        scenes: [
          ...prev.scenes,
          {
            id: `scene_${nextNum}`,
            type: 'photo-card',
            startSec: Number(lastEnd.toFixed(1)),
            endSec: Number((lastEnd + 5).toFixed(1)),
            headline: '',
            imagePrompt: '',
          },
        ],
      };
    });
  };

  const removeScene = (idx: number) => {
    setScenes((prev) => ({
      ...prev,
      scenes: prev.scenes.filter((_, i) => i !== idx),
    }));
  };

  const moveScene = (idx: number, dir: -1 | 1) => {
    setScenes((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.scenes.length) return prev;
      const copy = [...prev.scenes];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return { ...prev, scenes: copy };
    });
  };

  return (
    <div className="space-y-6">
      {/* AI Narrative Arc */}
      {scenes.narrativeArc && (
        <div className="p-4 rounded-xl bg-ground-dimmer border border-signal-lift/40 space-y-1.5">
          <div className="font-mono text-[11px] uppercase tracking-wider text-signal-lift font-semibold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Arco Narrativo Generado por IA</span>
          </div>
          <p className="text-xs text-ink leading-relaxed">{scenes.narrativeArc}</p>
        </div>
      )}

      {/* Top Gate Banner */}
      <div className="p-4 rounded-xl bg-ground-dimmer border border-signal/40 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 font-mono text-xs text-signal uppercase">
            <span>PASO 1 // REVISIÓN DE GUION Y STORYBOARD</span>
          </div>
          <p className="text-xs text-ink-secondary font-mono">
            Lee el guion en voz alta antes de aprobar. Al aprobar se generan imágenes y vistas QA sin gastar voz de ElevenLabs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className={`px-3 py-1.5 rounded-lg border font-mono text-xs ${
            wordCountOk
              ? 'border-signal-lift/50 bg-signal-lift/10 text-signal-lift'
              : 'border-signal/60 bg-signal/10 text-signal'
          }`}>
            {wordCount} palabras · ~{estSeconds140Wpm}s (meta 110–150)
          </div>

          <button
            type="button"
            onClick={persistChanges}
            disabled={isSaving || isBusy}
            className="pill-button pill-secondary h-9 px-3.5 text-xs"
          >
            {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>Guardar</span>
          </button>
        </div>
      </div>

      {/* 3 Hook Options (if generated by Gemini) */}
      {project.hookOptions && project.hookOptions.length > 0 && (
        <div className="space-y-2">
          <div className="font-mono text-[11px] uppercase tracking-wider text-ink-secondary">
            Hooks sugeridos por Gemini (clic para aplicar al segundo 0)
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {project.hookOptions.map((opt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => applyHookOption(opt)}
                className="p-3.5 rounded-xl bg-ground-dimmer border border-hairline hover:border-signal text-left space-y-1.5 cursor-pointer transition"
              >
                <div className="font-mono text-[10px] uppercase text-signal-lift">
                  HOOK {idx + 1} · {opt.formula}
                </div>
                <div className="text-xs font-semibold text-ink">“{opt.spokenHook}”</div>
                <div className="font-mono text-[10px] text-signal">ON-SCREEN: {opt.onScreenHook}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Split: Narration Beats + On-Screen Cards */}
      <div className="space-y-5">
        {/* Beats / Spoken VO */}
        <div className="p-4 rounded-xl bg-ground-dimmer border border-hairline space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-hairline">
            <span className="font-display text-sm text-ink">Narración hablada (VO / ElevenLabs)</span>
            <button
              type="button"
              onClick={() =>
                setBeats((prev) => {
                  const lastEnd = prev.vo[prev.vo.length - 1]?.end ?? 0;
                  return {
                    ...prev,
                    vo: [
                      ...prev.vo,
                      {
                        beat: `beat_${prev.vo.length + 1}`,
                        start: Number((lastEnd + 0.2).toFixed(2)),
                        end: Number((lastEnd + 5).toFixed(2)),
                        text: '',
                      },
                    ],
                  };
                })
              }
              className="text-xs font-mono text-signal hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Añadir beat</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {beats.vo.map((line, idx) => (
              <div key={idx} className="p-3 rounded-lg bg-ground border border-hairline space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                  <span className="text-signal uppercase font-semibold">{line.beat}</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      step="0.1"
                      aria-label={`Inicio en segundos del beat ${line.beat}`}
                      value={line.start}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setBeats((prev) => {
                          const vo = [...prev.vo];
                          vo[idx] = { ...vo[idx], start: val };
                          return { ...prev, vo };
                        });
                      }}
                      className="input-technical w-16 rounded px-1.5 py-1 text-center"
                    />
                    <span className="text-ink-muted" aria-hidden="true">→</span>
                    <input
                      type="number"
                      step="0.1"
                      aria-label={`Fin en segundos del beat ${line.beat}`}
                      value={line.end}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setBeats((prev) => {
                          const vo = [...prev.vo];
                          vo[idx] = { ...vo[idx], end: val };
                          return { ...prev, vo };
                        });
                      }}
                      className="input-technical w-16 rounded px-1.5 py-1 text-center"
                    />
                    <button
                      type="button"
                      aria-label={`Eliminar beat ${line.beat}`}
                      onClick={() =>
                        setBeats((prev) => ({ ...prev, vo: prev.vo.filter((_, i) => i !== idx) }))
                      }
                      className="min-w-8 min-h-8 flex items-center justify-center rounded-md text-ink-secondary hover:text-danger cursor-pointer"
                      title="Eliminar línea"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <textarea
                  rows={2}
                  aria-label={`Texto de narración para beat ${line.beat}`}
                  value={line.text}
                  onChange={(e) => {
                    const val = e.target.value;
                    setBeats((prev) => {
                      const vo = [...prev.vo];
                      vo[idx] = { ...vo[idx], text: val };
                      return { ...prev, vo };
                    });
                  }}
                  className="input-technical w-full rounded px-2.5 py-1.5 text-xs leading-relaxed"
                />
              </div>
            ))}
          </div>
        </div>

        {/* On-Screen Cards + Audio Source */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          <div className="p-4 rounded-xl bg-ground-dimmer border border-hairline space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-hairline">
              <span className="font-display text-sm text-ink">Tarjetas en pantalla (≤ 6 palabras)</span>
              <button
                type="button"
                onClick={() =>
                  setScenes((prev) => ({
                    ...prev,
                    onScreenCards: [
                      ...prev.onScreenCards,
                      {
                        fromSec: prev.onScreenCards.length === 0 ? 0 : 12,
                        durationSec: 3,
                        variant: prev.onScreenCards.length === 0 ? 'hook' : 'beat',
                        kicker: project.artist.toUpperCase(),
                        text: 'NUEVA TARJETA',
                      },
                    ],
                  }))
                }
                className="text-xs font-mono text-signal hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tarjeta</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {scenes.onScreenCards.map((card, idx) => {
                const words = card.text.trim().split(/\s+/).filter(Boolean).length;
                return (
                  <div key={idx} className="p-3 rounded-lg bg-ground border border-hairline space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                      <span className={idx === 0 ? 'text-signal font-bold' : 'text-signal-lift'}>
                        {idx === 0 ? 'FRAME 0 HOOK' : `BEAT @ ${card.fromSec}s`}
                      </span>
                      <div className="flex items-center gap-2">
                        {words > 6 && (
                          <span className="text-danger flex items-center gap-1 text-[10px]">
                            <AlertTriangle className="w-3 h-3" /> {words}/6 pal.
                          </span>
                        )}
                        <input
                          type="number"
                          step="0.5"
                          aria-label={`Segundo de aparición de tarjeta ${idx + 1}`}
                          value={card.fromSec}
                          disabled={idx === 0}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setScenes((prev) => {
                              const arr = [...prev.onScreenCards];
                              arr[idx] = { ...arr[idx], fromSec: val };
                              return { ...prev, onScreenCards: arr };
                            });
                          }}
                          className="input-technical w-14 rounded px-1.5 py-1 text-center disabled:opacity-50"
                        />
                      </div>
                    </div>
                    <input
                      type="text"
                      aria-label={`Kicker de tarjeta ${idx + 1}`}
                      value={card.kicker || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setScenes((prev) => {
                          const arr = [...prev.onScreenCards];
                          arr[idx] = { ...arr[idx], kicker: val };
                          return { ...prev, onScreenCards: arr };
                        });
                      }}
                      placeholder="Kicker (ej. RADIOHEAD · 1992)"
                      className="input-technical w-full rounded px-2 py-1 text-[11px]"
                    />
                    <input
                      type="text"
                      aria-label={`Texto principal de tarjeta ${idx + 1}`}
                      value={card.text}
                      onChange={(e) => {
                        const val = e.target.value;
                        setScenes((prev) => {
                          const arr = [...prev.onScreenCards];
                          arr[idx] = { ...arr[idx], text: val };
                          return { ...prev, onScreenCards: arr };
                        });
                      }}
                      className="input-technical w-full rounded px-2 py-1.5 text-xs font-semibold uppercase"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* YouTube Audio + Mode */}
          <div className="p-4 rounded-xl bg-ground-dimmer border border-hairline space-y-3">
            <div className="font-display text-sm text-ink">Canción y Motor</div>
            <div className="space-y-1">
              <label htmlFor="script-youtube-url" className="font-mono text-[11px] text-ink-secondary">
                Link YouTube de la canción {project.hasSongMp3 ? '(song.mp3 ya descargado ✓)' : '(para yt_download.py)'}
              </label>
              <input
                id="script-youtube-url"
                type="url"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="input-technical w-full rounded-lg px-2.5 py-1.5 text-xs"
              />
            </div>
            <SegmentedControl
              aria-label="Modo de composición"
              value={mode}
              onValueChange={(next) => {
                if (next === 'modular' || next === 'artisan') setMode(next);
              }}
              className="grid grid-cols-2 gap-2 text-xs font-mono"
            >
              <SegmentedControlItem
                value="modular"
                className="py-2 px-3 rounded-lg border text-center cursor-pointer transition border-hairline bg-ground text-ink-secondary data-[checked]:border-signal data-[checked]:bg-signal/15 data-[checked]:text-signal data-[checked]:font-bold"
              >
                EN VIVO (MODULAR)
              </SegmentedControlItem>
              <SegmentedControlItem
                value="artisan"
                className="py-2 px-3 rounded-lg border text-center cursor-pointer transition border-hairline bg-ground text-ink-secondary data-[checked]:border-signal-lift data-[checked]:bg-signal-lift/15 data-[checked]:text-signal-lift data-[checked]:font-bold"
              >
                ARTESANAL TSX
              </SegmentedControlItem>
            </SegmentedControl>
          </div>
        </div>
      </div>

      {/* Modular Storyboard OR Artisan Brief */}
      {mode === 'artisan' ? (
        <div className="p-5 rounded-xl bg-ground-dimmer border border-signal-lift/50 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="font-mono text-xs text-signal-lift uppercase font-bold">
              Modo Artesanal TSX — Brief listo para Antigravity (/make-vox)
            </div>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(project.artisanBrief);
                setCopiedBrief(true);
                setTimeout(() => setCopiedBrief(false), 1800);
              }}
              className="pill-button pill-secondary h-8 px-3 text-xs"
            >
              {copiedBrief ? <Check className="w-3.5 h-3.5 text-signal-lift" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedBrief ? 'Copiado' : 'Copiar Brief'}</span>
            </button>
          </div>
          <pre className="p-3 rounded-lg bg-ground border border-hairline text-xs font-mono text-ink whitespace-pre-wrap leading-relaxed m-0">
            {project.artisanBrief}
          </pre>
        </div>
      ) : (
        <div className="p-4 rounded-xl bg-ground-dimmer border border-hairline space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-hairline">
            <div>
              <span className="font-display text-sm text-ink">Escenas Modulares (scenes.json)</span>
              <span className="ml-2 font-mono text-[11px] text-ink-secondary">
                {scenes.scenes.length} bloques
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="text-ink-secondary" title="Fast es más rápido y económico; Pro ofrece mayor detalle visual">
                Calidad imágenes:
              </span>
              <SegmentedControl
                aria-label="Calidad de imágenes para Paso 1"
                value={imageModel}
                onValueChange={(next) => {
                  if (next === 'fast' || next === 'pro') setImageModel(next);
                }}
                className="flex items-center gap-1.5"
              >
                <SegmentedControlItem
                  value="fast"
                  className="px-2.5 py-1 rounded border border-hairline bg-ground text-ink-secondary cursor-pointer data-[checked]:border-signal data-[checked]:bg-signal/15 data-[checked]:text-signal data-[checked]:font-bold"
                >
                  Fast (Económico)
                </SegmentedControlItem>
                <SegmentedControlItem
                  value="pro"
                  className="px-2.5 py-1 rounded border border-hairline bg-ground text-ink-secondary cursor-pointer data-[checked]:border-signal data-[checked]:bg-signal/15 data-[checked]:text-signal data-[checked]:font-bold"
                >
                  Pro (Alta)
                </SegmentedControlItem>
              </SegmentedControl>
              <button
                type="button"
                onClick={addScene}
                className="text-xs font-mono text-signal hover:underline flex items-center gap-1 cursor-pointer ml-1"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Añadir escena</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {scenes.scenes.map((sc, idx) => {
              const prevEnd = idx > 0 ? scenes.scenes[idx - 1].endSec : 0;
              const invalidRange = sc.startSec >= sc.endSec;
              const overlapsPrev = idx > 0 && sc.startSec < prevEnd;
              return (
              <div key={`${sc.id}-${idx}`} className="p-3 rounded-lg bg-ground border border-hairline space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-mono">
                  <Select
                    items={SCENE_TYPES}
                    value={sc.type}
                    onValueChange={(next) => {
                      if (next) updateScene(idx, { type: next as ModularSceneType });
                    }}
                  >
                    <SelectTrigger
                      aria-label={`Tipo de escena ${sc.id}`}
                      className="input-technical rounded px-2 py-1 text-xs font-semibold text-signal flex items-center gap-1.5 cursor-pointer"
                    >
                      <SelectValue />
                      <ChevronDown className="w-3 h-3 text-ink-muted" aria-hidden="true" />
                    </SelectTrigger>
                    <SelectContent className="min-w-(--anchor-width) z-50 bg-ground border border-hairline shadow-xl p-1 font-mono text-xs">
                      {SCENE_TYPES.map((t) => (
                        <SelectItem
                          key={t.value}
                          value={t.value}
                          className="px-2 py-1.5 cursor-pointer text-ink data-[highlighted]:bg-ground-dimmer data-[selected]:text-signal"
                        >
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step="0.5"
                      aria-label={`Inicio en segundos de escena ${sc.id}`}
                      value={sc.startSec}
                      onChange={(e) => updateScene(idx, { startSec: Number(e.target.value) })}
                      className="input-technical w-14 rounded px-1.5 py-1 text-center"
                    />
                    <span className="text-ink-muted" aria-hidden="true">–</span>
                    <input
                      type="number"
                      step="0.5"
                      aria-label={`Fin en segundos de escena ${sc.id}`}
                      value={sc.endSec}
                      onChange={(e) => updateScene(idx, { endSec: Number(e.target.value) })}
                      className="input-technical w-14 rounded px-1.5 py-1 text-center"
                    />
                    <button
                      type="button"
                      aria-label={`Subir escena ${sc.id}`}
                      disabled={idx === 0}
                      onClick={() => moveScene(idx, -1)}
                      className="p-1 rounded text-ink-secondary hover:text-ink disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Bajar escena ${sc.id}`}
                      disabled={idx === scenes.scenes.length - 1}
                      onClick={() => moveScene(idx, 1)}
                      className="p-1 rounded text-ink-secondary hover:text-ink disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Eliminar escena ${sc.id}`}
                      disabled={scenes.scenes.length <= 1}
                      onClick={() => removeScene(idx)}
                      className="p-1 rounded text-ink-secondary hover:text-danger disabled:opacity-30 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
                {(invalidRange || overlapsPrev) && (
                  <p className="text-[11px] font-mono text-danger">
                    {invalidRange
                      ? 'El segundo de inicio debe ser menor que el de fin.'
                      : `Solapamiento: inicia antes de ${prevEnd}s (escena anterior).`}
                  </p>
                )}

                <input
                  type="text"
                  aria-label={`Titular de escena ${sc.id}`}
                  value={sc.headline || ''}
                  onChange={(e) => updateScene(idx, { headline: e.target.value })}
                  placeholder="Titular o etiqueta de escena"
                  className="input-technical w-full rounded px-2 py-1 text-xs"
                />

                {sc.imagePrompt !== undefined && (
                  <textarea
                    rows={2}
                    aria-label={`Prompt de imagen de escena ${sc.id}`}
                    value={sc.imagePrompt || ''}
                    onChange={(e) => updateScene(idx, { imagePrompt: e.target.value })}
                    placeholder="Prompt de imagen (en inglés, sin texto ni letras)..."
                    className="input-technical w-full rounded px-2 py-1 text-[11px] leading-relaxed"
                  />
                )}
              </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Gate 1 Execute CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-ground-deep border border-hairline">
        <div className="text-xs font-mono text-ink-secondary">
          Siguiente paso: generar las 5 imágenes y preparar la propuesta UI en vivo en el Player 9:16.
        </div>
        <button
          type="button"
          disabled={isBusy || isSaving}
          onClick={handleApproveGate1}
          className="pill-button pill-primary h-11 px-6 text-xs shrink-0"
        >
          {isBusy ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          <span>GENERAR PROPUESTA UI (5 IMÁGENES)</span>
          <Play className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
