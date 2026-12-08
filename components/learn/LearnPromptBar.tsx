'use client';

import React, { useState, useRef } from 'react';
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
} from '@ui-sdk/react/autocomplete';
import { Loader2, Disc3, ArrowRight } from 'lucide-react';
import { GeniusTrackItem } from '@/lib/geniusClient';

interface LearnPromptBarProps {
  onSelectTrack: (track: GeniusTrackItem) => void;
  isLoading: boolean;
  statusMessage?: string;
  isVisible?: boolean;
}

export const LearnPromptBar: React.FC<LearnPromptBarProps> = ({
  onSelectTrack,
  isLoading,
  statusMessage,
  isVisible = true,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeniusTrackItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleQueryChange = (val: string) => {
    setQuery(val);

    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

    if (!val.trim() || val.trim().length < 2) {
      setResults([]);
      setIsOpen(false);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    searchTimeoutRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/genius/search?q=${encodeURIComponent(val)}`);
        const data = await res.json();
        if (data.results && Array.isArray(data.results)) {
          setResults(data.results);
          setIsOpen(data.results.length > 0);
        } else {
          setResults([]);
          setIsOpen(false);
        }
      } catch (err) {
        console.warn('Error en búsqueda Genius:', err);
        setResults([]);
        setIsOpen(false);
      } finally {
        setIsSearching(false);
      }
    }, 300);
  };

  const handleSelect = (track: GeniusTrackItem) => {
    setIsOpen(false);
    onSelectTrack(track);
  };

  if (!isVisible) return null;

  return (
    <div className="w-full max-w-2xl mx-auto px-4">
      {/* AI-Style Clean Prompt Container */}
      <Autocomplete
        filter={false}
        autoHighlight
        value={query}
        open={isOpen && results.length > 0 && !isLoading}
        status={isSearching ? 'loading' : 'idle'}
        disabled={isLoading}
        onOpenChange={(next) => {
          if (!next) setIsOpen(false);
          else if (results.length > 0) setIsOpen(true);
        }}
        onValueChange={(next, details) => {
          if (details.reason === 'item-press' && details.item) {
            const chosen = results.find(
              (t, idx) => String(t.id ?? idx) === details.item?.value
            );
            if (chosen) {
              handleSelect(chosen);
              return;
            }
          }
          handleQueryChange(next);
        }}
        onSubmit={(val) => {
          if (val.trim().length >= 2 && !isLoading && results.length === 0) {
            handleQueryChange(val);
          }
        }}
      >
        <div className="flex items-center bg-ground-dimmer border border-hairline focus-within:border-ink focus-within:bg-ground transition-colors px-4 py-3.5 sm:py-4">
          <span className="font-mono text-signal text-sm mr-3 select-none flex-shrink-0 font-bold">
            &gt;
          </span>
          <AutocompleteInput
            aria-label="Buscar canción o artista para estudiar inglés"
            placeholder="Escribe el nombre de una canción o artista... (Enter para elegir)"
            autoFocus
            className="w-full bg-transparent text-ink placeholder:text-ink-muted font-mono text-xs sm:text-sm focus:outline-none tracking-wide"
          />
          {isSearching && (
            <Loader2 className="w-4 h-4 text-signal animate-spin ml-2 flex-shrink-0" />
          )}
          {!isSearching && query.length > 0 && (
            <span className="font-mono text-[10px] text-ink-muted uppercase tracking-widest hidden sm:inline ml-2 flex-shrink-0">
              [ENTER]
            </span>
          )}
        </div>

        {/* Autocomplete Dropdown - Clean hairline, zero radius, keyboard navigable */}
        <AutocompleteContent
          side="bottom"
          align="start"
          sideOffset={4}
          className="w-(--anchor-width) bg-ground border border-ink max-h-80 overflow-y-auto z-50 shadow-2xl outline-none"
        >
          <AutocompleteEmpty className="p-3 text-xs font-mono text-ink-muted">
            Sin resultados en Genius.
          </AutocompleteEmpty>
          <AutocompleteList className="divide-y divide-hairline">
            {results.map((track, i) => (
              <AutocompleteItem
                key={track.id || i}
                value={String(track.id ?? i)}
                label={`${track.title} — ${track.artist}`}
                className="w-full p-3 sm:p-3.5 flex items-center justify-between text-left transition-colors cursor-pointer hover:bg-ground-dimmer data-[highlighted]:bg-ground-dimmer outline-none group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 bg-ground-dimmer flex-shrink-0 flex items-center justify-center overflow-hidden border border-hairline">
                    {track.thumbnailUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={track.thumbnailUrl}
                        alt={track.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Disc3 className="w-4 h-4 text-ink-muted" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="font-display text-sm sm:text-base font-bold truncate text-ink group-data-[highlighted]:text-signal">
                      {track.title}
                    </div>
                    <div className="font-mono text-[11px] text-ink-secondary tracking-wider uppercase truncate">
                      {track.artist}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 font-mono-meta text-signal text-[10px] pl-3 flex-shrink-0">
                  <span>SELECCIONAR</span>
                  <ArrowRight className="w-3 h-3" />
                </div>
              </AutocompleteItem>
            ))}
          </AutocompleteList>
        </AutocompleteContent>
      </Autocomplete>

      {/* Loading Readout */}
      {isLoading && (
        <div className="mt-4 p-3 bg-ground-dimmer hairline-l border-l-2 border-signal flex items-center gap-3 font-mono text-xs animate-in fade-in duration-300">
          <Loader2 className="w-4 h-4 text-signal animate-spin flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <span className="font-mono-meta text-[10px] text-ink font-semibold block uppercase">
              DECODIFICANDO ANÁLISIS LINGÜÍSTICO // GEMINI IA
            </span>
            <span className="text-[11px] text-ink-secondary truncate block mt-0.5">
              {statusMessage || 'Extrayendo letra y analizando estructuras gramaticales...'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
