'use client';

import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookmarkPlus,
  Check,
  Disc3,
  Loader2,
  Music,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import { notify } from '@/lib/toaster';
import type { GeniusTrackItem } from '@/lib/geniusClient';
import type { ShortProjectDetail, ShortSongIdea } from '@/types/shorts';

interface ShortCreatorWizardProps {
  onCancel: () => void;
  onCreated: (project: ShortProjectDetail) => void;
}

interface SelectedSong {
  title: string;
  artist: string;
  year?: number;
  coverUrl?: string;
  hookHint?: string;
  source: 'genius' | 'idea';
}

export const ShortCreatorWizard: React.FC<ShortCreatorWizardProps> = ({
  onCancel,
  onCreated,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<GeniusTrackItem[]>([]);

  const [ideas, setIdeas] = useState<ShortSongIdea[]>([]);
  const [isLoadingIdeas, setIsLoadingIdeas] = useState(true);
  const [isSuggestingIdeas, setIsSuggestingIdeas] = useState(false);
  const [showAddIdea, setShowAddIdea] = useState(false);
  const [newIdeaTitle, setNewIdeaTitle] = useState('');
  const [newIdeaArtist, setNewIdeaArtist] = useState('');
  const [newIdeaYear, setNewIdeaYear] = useState('');
  const [isSavingIdea, setIsSavingIdea] = useState(false);

  const [selectedSong, setSelectedSong] = useState<SelectedSong | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [statusLabel, setStatusLabel] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [createdDraft, setCreatedDraft] = useState<ShortProjectDetail | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/shorts/ideas', { signal: controller.signal })
      .then(async (res) => {
        const data = await res.json();
        if (res.ok && Array.isArray(data.ideas)) {
          setIdeas(data.ideas);
        }
      })
      .catch(() => {
        // ignore abort
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingIdeas(false);
      });
    return () => controller.abort();
  }, []);

  const handleSearchGenius = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    setError(null);
    try {
      const res = await fetch(`/api/genius/search?q=${encodeURIComponent(searchQuery.trim())}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error buscando en Genius');
      const items = data.results || data.tracks || [];
      setResults(items);
      if (items.length === 0) {
        notify.info('No se encontraron canciones para esa búsqueda.');
      }
    } catch (err: unknown) {
      const e2 = err as Error;
      setError(e2.message);
      notify.error(e2.message);
    } finally {
      setIsSearching(false);
    }
  };

  const pickTrack = (track: GeniusTrackItem) => {
    setSelectedSong({
      title: track.title,
      artist: track.artist,
      year: track.year,
      coverUrl: track.coverUrl || track.thumbnailUrl || undefined,
      source: 'genius',
    });
    setResults([]);
    setError(null);
  };

  const pickIdea = (idea: ShortSongIdea) => {
    setSelectedSong({
      title: idea.title,
      artist: idea.artist,
      year: idea.year,
      coverUrl: idea.coverUrl,
      hookHint: idea.hookHint,
      source: 'idea',
    });
    setError(null);
  };

  const handleSaveTrackToIdeas = async (
    e: React.MouseEvent,
    track: GeniusTrackItem
  ) => {
    e.stopPropagation();
    try {
      const res = await fetch('/api/shorts/ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: track.title,
          artist: track.artist,
          year: track.year,
          coverUrl: track.coverUrl || track.thumbnailUrl || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo guardar la idea');
      setIdeas(data.ideas || []);
      notify.success(`"${track.title}" agregada a tus ideas.`);
    } catch (err: unknown) {
      const e2 = err as Error;
      notify.error(e2.message);
    }
  };

  const handleAddCustomIdea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIdeaTitle.trim() || !newIdeaArtist.trim()) return;
    setIsSavingIdea(true);
    try {
      const res = await fetch('/api/shorts/ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newIdeaTitle.trim(),
          artist: newIdeaArtist.trim(),
          year: newIdeaYear ? Number(newIdeaYear) : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo agregar la idea');
      setIdeas(data.ideas || []);
      setNewIdeaTitle('');
      setNewIdeaArtist('');
      setNewIdeaYear('');
      setShowAddIdea(false);
      notify.success('Idea agregada al banco.');
    } catch (err: unknown) {
      const e2 = err as Error;
      notify.error(e2.message);
    } finally {
      setIsSavingIdea(false);
    }
  };

  const handleRemoveIdea = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/shorts/ideas?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo quitar la idea');
      setIdeas(data.ideas || []);
      notify.info('Idea eliminada.');
    } catch (err: unknown) {
      const e2 = err as Error;
      notify.error(e2.message);
    }
  };

  const handleSuggestIdeas = async () => {
    setIsSuggestingIdeas(true);
    try {
      const res = await fetch('/api/shorts/ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'suggest', count: 4 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error sugiriendo ideas con IA');
      setIdeas(data.ideas || []);
      notify.success('Nuevas ideas generadas con IA.');
    } catch (err: unknown) {
      const e2 = err as Error;
      notify.error(e2.message);
    } finally {
      setIsSuggestingIdeas(false);
    }
  };

  const handleGenerateScript = async () => {
    if (!selectedSong) return;

    setIsCreating(true);
    setError(null);

    try {
      setStatusLabel('Creando proyecto del Short...');
      const createRes = await fetch('/api/shorts/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: selectedSong.title,
          artist: selectedSong.artist,
          year: selectedSong.year,
          coverUrl: selectedSong.coverUrl,
          mode: 'modular',
        }),
      });
      const createData = await createRes.json();
      if (!createRes.ok || !createData.project) {
        throw new Error(createData.error || 'Error creando el proyecto');
      }

      const created: ShortProjectDetail = createData.project;
      setCreatedDraft(created);

      setStatusLabel('IA generando guion, arco narrativo y propuesta UI (5 escenas)...');
      const genRes = await fetch('/api/shorts/generate-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: created.slug,
          title: created.title,
          artist: created.artist,
          year: selectedSong.year,
          angle: selectedSong.hookHint,
        }),
      });
      const genData = await genRes.json();
      if (!genRes.ok || !genData.project) {
        throw new Error(
          genData.error || 'Proyecto creado, pero falló la generación de guion con IA.'
        );
      }

      onCreated(genData.project);
    } catch (err: unknown) {
      const e2 = err as Error;
      setError(e2.message);
      notify.error(e2.message);
    } finally {
      setIsCreating(false);
      setStatusLabel('');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="pill-button pill-secondary h-9 px-3 text-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Volver a Biblioteca</span>
          </button>
          <h1 className="font-serif-editorial text-2xl sm:text-3xl text-ink">
            Nuevo Short 9:16
          </h1>
        </div>
        <span className="font-mono text-[11px] uppercase tracking-wider text-signal-lift">
          ELIGE CANCIÓN → GUION IA → 5 IMÁGENES → VIDEO → VOCES
        </span>
      </div>

      {/* 1. Buscador de canción (Genius) */}
      <div className="p-5 rounded-xl bg-ground-dimmer border border-hairline space-y-4">
        <div>
          <h2 className="font-display text-lg text-ink">1. Busca una canción</h2>
          <p className="text-xs font-mono text-ink-secondary mt-1">
            El título, artista, año y portada se toman automáticamente de la canción. La IA genera el arco narrativo y el guion.
          </p>
        </div>

        <form onSubmit={handleSearchGenius} className="flex gap-2">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              aria-label="Buscar canción en Genius"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ej. Radiohead Creep, Frank Ocean Nights..."
              className="input-technical w-full rounded-lg pl-9 pr-3 py-2.5 text-xs"
            />
          </div>
          <button
            type="submit"
            disabled={isSearching}
            className="pill-button pill-secondary px-4 text-xs"
          >
            {isSearching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <span>Buscar</span>}
          </button>
        </form>

        {results.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto pt-1">
            {results.slice(0, 6).map((tr) => (
              <div
                key={tr.id}
                onClick={() => pickTrack(tr)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    pickTrack(tr);
                  }
                }}
                className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-ground border border-hairline hover:border-signal text-left cursor-pointer transition group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {tr.thumbnailUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={tr.thumbnailUrl}
                      alt={tr.title}
                      className="w-10 h-10 rounded object-cover shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded bg-ground-dimmer flex items-center justify-center shrink-0">
                      <Music className="w-4 h-4 text-signal" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-ink truncate">{tr.title}</div>
                    <div className="text-[11px] font-mono text-ink-secondary truncate">
                      {tr.artist}
                      {tr.year ? ` · ${tr.year}` : ''}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  title="Guardar en ideas"
                  aria-label={`Guardar ${tr.title} en ideas`}
                  onClick={(e) => handleSaveTrackToIdeas(e, tr)}
                  className="p-1.5 rounded-md text-ink-muted hover:text-signal hover:bg-ground-dimmer shrink-0 cursor-pointer"
                >
                  <BookmarkPlus className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Selected song CTA */}
      {selectedSong && (
        <div className="p-5 rounded-xl bg-ground border border-signal/60 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            {selectedSong.coverUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={selectedSong.coverUrl}
                alt={selectedSong.title}
                className="w-14 h-14 rounded-lg object-cover shrink-0 border border-hairline"
              />
            ) : (
              <div className="w-14 h-14 rounded-lg bg-ground-dimmer border border-hairline flex items-center justify-center shrink-0">
                <Disc3 className="w-6 h-6 text-signal" />
              </div>
            )}
            <div className="min-w-0 space-y-0.5">
              <div className="font-mono text-[11px] text-signal-lift uppercase flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" />
                <span>Canción seleccionada ({selectedSong.source === 'genius' ? 'Buscador' : 'Ideas'})</span>
              </div>
              <div className="font-display text-lg text-ink truncate">
                {selectedSong.artist} — {selectedSong.title}
                {selectedSong.year ? (
                  <span className="text-ink-secondary font-mono text-xs ml-2">
                    ({selectedSong.year})
                  </span>
                ) : null}
              </div>
              <div className="text-[11px] font-mono text-ink-secondary">
                {selectedSong.hookHint
                  ? selectedSong.hookHint
                  : 'La IA construirá el arco narrativo, guion y propuesta UI de 5 imágenes.'}
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={isCreating}
            onClick={handleGenerateScript}
            className="pill-button pill-primary px-5 h-11 text-xs shrink-0"
          >
            {isCreating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{statusLabel || 'Generando guion...'}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>GENERAR GUION CON IA</span>
              </>
            )}
          </button>
        </div>
      )}

      {error && (
        <div className="p-3 rounded-lg border border-danger/60 bg-danger/10 text-xs font-mono text-danger flex flex-wrap items-center justify-between gap-2">
          <span>{error}</span>
          {createdDraft && (
            <button
              type="button"
              onClick={() => onCreated(createdDraft)}
              className="pill-button pill-secondary h-8 px-3 text-xs shrink-0"
            >
              Abrir borrador creado
            </button>
          )}
        </div>
      )}

      {/* 2. Banco de Ideas */}
      <div className="p-5 rounded-xl bg-ground-dimmer border border-hairline space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg text-ink">2. O elige una canción de las ideas</h2>
            <p className="text-xs font-mono text-ink-secondary mt-0.5">
              Haz clic para seleccionar, quita las que no quieras o agrega nuevas ideas.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAddIdea((prev) => !prev)}
              className="pill-button pill-secondary h-9 px-3 text-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Agregar idea</span>
            </button>
            <button
              type="button"
              disabled={isSuggestingIdeas}
              onClick={handleSuggestIdeas}
              className="pill-button pill-secondary h-9 px-3 text-xs border-signal/40 text-signal hover:border-signal"
            >
              {isSuggestingIdeas ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Wand2 className="w-3.5 h-3.5" />
              )}
              <span>Sugerir con IA</span>
            </button>
          </div>
        </div>

        {showAddIdea && (
          <form
            onSubmit={handleAddCustomIdea}
            className="p-3.5 rounded-lg bg-ground border border-hairline grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
          >
            <div className="sm:col-span-5 space-y-1">
              <label className="font-mono text-[10px] text-ink-secondary uppercase">
                Canción *
              </label>
              <input
                type="text"
                required
                value={newIdeaTitle}
                onChange={(e) => setNewIdeaTitle(e.target.value)}
                placeholder="Ej. Bohemian Rhapsody"
                className="input-technical w-full rounded px-2.5 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-4 space-y-1">
              <label className="font-mono text-[10px] text-ink-secondary uppercase">
                Artista *
              </label>
              <input
                type="text"
                required
                value={newIdeaArtist}
                onChange={(e) => setNewIdeaArtist(e.target.value)}
                placeholder="Ej. Queen"
                className="input-technical w-full rounded px-2.5 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2 space-y-1">
              <label className="font-mono text-[10px] text-ink-secondary uppercase">
                Año
              </label>
              <input
                type="number"
                value={newIdeaYear}
                onChange={(e) => setNewIdeaYear(e.target.value)}
                placeholder="1975"
                className="input-technical w-full rounded px-2.5 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-1">
              <button
                type="submit"
                disabled={isSavingIdea}
                className="pill-button pill-primary w-full h-9 text-xs justify-center"
                title="Guardar idea"
              >
                {isSavingIdea ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-4 h-4" />}
              </button>
            </div>
          </form>
        )}

        {isLoadingIdeas ? (
          <div className="py-8 flex items-center justify-center gap-2 text-xs font-mono text-ink-secondary">
            <Loader2 className="w-4 h-4 animate-spin text-signal" />
            <span>Cargando ideas...</span>
          </div>
        ) : ideas.length === 0 ? (
          <div className="py-8 text-center text-xs font-mono text-ink-secondary border border-dashed border-hairline rounded-lg">
            No hay ideas guardadas. Usa &ldquo;Sugerir con IA&rdquo; o &ldquo;Agregar idea&rdquo;.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {ideas.map((idea) => {
              const isSelected =
                selectedSong?.title.toLowerCase() === idea.title.toLowerCase() &&
                selectedSong?.artist.toLowerCase() === idea.artist.toLowerCase();
              return (
                <div
                  key={idea.id}
                  onClick={() => pickIdea(idea)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      pickIdea(idea);
                    }
                  }}
                  className={`group relative p-3.5 rounded-xl border text-left cursor-pointer transition flex flex-col justify-between gap-2 ${
                    isSelected
                      ? 'bg-signal/10 border-signal'
                      : 'bg-ground border-hairline hover:border-signal/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-mono text-[10px] text-signal-lift uppercase truncate">
                        {idea.artist}
                        {idea.year ? ` · ${idea.year}` : ''}
                      </div>
                      <div className="font-display text-sm font-semibold text-ink truncate mt-0.5">
                        {idea.title}
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label={`Quitar idea ${idea.title}`}
                      title="Quitar idea"
                      onClick={(e) => handleRemoveIdea(e, idea.id)}
                      className="p-1.5 rounded-md text-ink-muted hover:text-danger hover:bg-ground-dimmer shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {idea.hookHint && (
                    <p className="text-[11px] font-mono text-ink-secondary line-clamp-2 leading-relaxed">
                      {idea.hookHint}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
