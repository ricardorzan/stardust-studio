'use client';

import React, { useState } from 'react';
import { SegmentedControl, SegmentedControlItem } from '@ui-sdk/react/segmented-control';
import { Disc3, Film, Plus, Search, Sparkles, Clock, Eye, CheckCircle2 } from 'lucide-react';
import type {
  ShortProjectStage,
  ShortProjectSummary,
  ShortProjectTrack,
} from '@/types/shorts';

interface ShortsLibraryProps {
  projects: ShortProjectSummary[];
  onSelectProject: (slug: string) => void;
  onNewShort: () => void;
}

const STAGE_META: Record<
  ShortProjectStage,
  { label: string; colorClass: string }
> = {
  draft: {
    label: 'BORRADOR',
    colorClass: 'border-hairline text-ink-muted bg-ground-deep',
  },
  script_approved: {
    label: 'GUION LISTO',
    colorClass: 'border-signal/50 text-signal bg-signal/10',
  },
  qa_ready: {
    label: 'QA LISTO',
    colorClass: 'border-signal-lift/60 text-signal-lift bg-signal-lift/10',
  },
  qa_approved: {
    label: 'VOZ GENERADA',
    colorClass: 'border-signal-lift/60 text-signal-lift bg-signal-lift/15',
  },
  rendered: {
    label: 'MP4 LISTO',
    colorClass: 'border-signal text-signal bg-signal/15',
  },
};

const TRACK_BADGE: Record<ShortProjectTrack, { label: string; colorClass: string }> = {
  vox: { label: 'VOX', colorClass: 'text-signal border-signal/40 bg-signal/10' },
  tsx: { label: 'TSX', colorClass: 'text-signal-lift border-signal-lift/40 bg-signal-lift/10' },
  ai: { label: 'AI', colorClass: 'text-ink border-hairline bg-ground' },
};

export const ShortsLibrary: React.FC<ShortsLibraryProps> = ({
  projects,
  onSelectProject,
  onNewShort,
}) => {
  const [query, setQuery] = useState('');
  const [filterTrack, setFilterTrack] = useState<'all' | ShortProjectTrack>('all');
  const [filterMode, setFilterMode] = useState<'all' | 'modular' | 'artisan'>('all');

  const filtered = projects.filter((p) => {
    const matchesTrack = filterTrack === 'all' || p.track === filterTrack;
    const matchesMode = filterMode === 'all' || p.mode === filterMode;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.artist.toLowerCase().includes(q) ||
      p.slug.toLowerCase().includes(q);
    return matchesTrack && matchesMode && matchesQuery;
  });

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-4 rounded-xl bg-ground-dimmer border border-hairline">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            type="text"
            aria-label="Buscar canción, artista o proyecto"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar canción, artista o proyecto..."
            className="input-technical w-full rounded-lg pl-9 pr-3 py-2 min-h-11 sm:min-h-9 text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            aria-label="Filtrar por colección"
            value={filterTrack}
            onValueChange={(next) => {
              if (next === 'all' || next === 'vox' || next === 'tsx' || next === 'ai') {
                setFilterTrack(next);
              }
            }}
            className="inline-flex rounded-full p-1 bg-ground border border-hairline text-[11px] font-mono"
          >
            {(
              [
                { value: 'all', label: 'Todos' },
                { value: 'vox', label: 'Vox' },
                { value: 'tsx', label: 'TSX' },
                { value: 'ai', label: 'AI' },
              ] as const
            ).map((opt) => (
              <SegmentedControlItem
                key={opt.value}
                value={opt.value}
                className="px-3 py-1.5 min-h-11 sm:min-h-8 rounded-full uppercase transition cursor-pointer text-ink-secondary hover:text-ink data-[checked]:bg-signal data-[checked]:text-ground data-[checked]:font-semibold flex items-center"
              >
                {opt.label}
              </SegmentedControlItem>
            ))}
          </SegmentedControl>

          <SegmentedControl
            aria-label="Filtrar por motor"
            value={filterMode}
            onValueChange={(next) => {
              if (next === 'all' || next === 'modular' || next === 'artisan') {
                setFilterMode(next);
              }
            }}
            className="inline-flex rounded-full p-1 bg-ground border border-hairline text-[11px] font-mono"
          >
            {(
              [
                { value: 'all', label: 'Motor: Todos' },
                { value: 'modular', label: 'En Vivo' },
                { value: 'artisan', label: 'Artesanal' },
              ] as const
            ).map((opt) => (
              <SegmentedControlItem
                key={opt.value}
                value={opt.value}
                className="px-2.5 py-1.5 min-h-11 sm:min-h-8 rounded-full uppercase transition cursor-pointer text-ink-secondary hover:text-ink data-[checked]:bg-signal-lift data-[checked]:text-ground data-[checked]:font-semibold flex items-center"
              >
                {opt.label}
              </SegmentedControlItem>
            ))}
          </SegmentedControl>

          <button
            type="button"
            onClick={onNewShort}
            className="pill-button pill-primary min-h-11 sm:min-h-9 sm:h-9 px-4 text-xs"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Nuevo Short</span>
          </button>
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="p-10 rounded-xl bg-ground-dimmer border border-hairline text-center space-y-3">
          <Film className="w-8 h-8 text-signal mx-auto opacity-80" />
          <div className="font-display text-lg text-ink">No se encontraron shorts</div>
          <p className="text-xs font-mono text-ink-secondary max-w-md mx-auto">
            Crea un nuevo proyecto con Gemini API o limpia los filtros de búsqueda.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((proj) => {
            const st = STAGE_META[proj.stage];
            const tr = TRACK_BADGE[proj.track] || TRACK_BADGE.vox;
            return (
              <button
                key={proj.slug}
                type="button"
                onClick={() => onSelectProject(proj.slug)}
                className="group text-left rounded-xl bg-ground-dimmer border border-hairline hover:border-signal/70 transition-all overflow-hidden flex flex-col cursor-pointer"
              >
                {/* Top visual */}
                <div className="p-4 flex items-center gap-3.5 border-b border-hairline/70 bg-ground-deep/50">
                  <div className="w-16 h-16 rounded-lg overflow-hidden bg-ground border border-hairline shrink-0 flex items-center justify-center relative">
                    {proj.coverAssetUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={proj.coverAssetUrl}
                        alt={proj.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <Disc3 className="w-6 h-6 text-signal/70" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className={`px-1.5 py-0.5 rounded border font-mono text-[11px] font-bold uppercase shrink-0 ${tr.colorClass}`}>
                          {tr.label}
                        </span>
                        <span className="font-mono text-[11px] uppercase tracking-wider text-ink-secondary truncate">
                          {proj.slug}
                        </span>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full border font-mono text-[11px] uppercase shrink-0 ${st.colorClass}`}>
                        {st.label}
                      </span>
                    </div>
                    <h3 className="font-serif-editorial text-xl text-ink truncate leading-tight">
                      {proj.title}
                    </h3>
                    <p className="font-mono text-[11px] text-ink-secondary truncate uppercase tracking-wider">
                      {proj.artist}
                    </p>
                  </div>
                </div>

                {/* Metadata strip */}
                <div className="px-4 py-3 flex items-center justify-between text-[11px] font-mono text-ink-secondary gap-2">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-signal" />
                      {Math.round(proj.durationSec)}s
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye className="w-3 h-3 text-signal-lift" />
                      {proj.qaImages.length} QA
                    </span>
                    {proj.outputVideos.length > 0 && (
                      <span className="flex items-center gap-1 text-signal">
                        <CheckCircle2 className="w-3 h-3" />
                        MP4
                      </span>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-ground border border-hairline text-[11px] uppercase text-ink-secondary">
                    <Sparkles className="w-2.5 h-2.5 text-signal" aria-hidden="true" />
                    {proj.mode === 'modular' ? 'En Vivo' : 'Artesanal'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
