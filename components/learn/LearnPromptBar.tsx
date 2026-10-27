'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Search, Loader2, Disc3, ArrowRight } from 'lucide-react';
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
  const [selectedIndex, setSelectedIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleQueryChange = (val: string) => {
    setQuery(val);
    setSelectedIndex(0);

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

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || results.length === 0) {
      if (e.key === 'Enter' && query.trim().length >= 2 && !isLoading) {
        // Trigger direct search if not opened
        handleQueryChange(query);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results[selectedIndex]) {
        handleSelect(results[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const handleSelect = (track: GeniusTrackItem) => {
    setIsOpen(false);
    onSelectTrack(track);
  };

  if (!isVisible) return null;

  return (
    <div className="w-full max-w-2xl mx-auto px-4" ref={containerRef}>
      {/* AI-Style Clean Prompt Container */}
      <div className="relative">
        <div className="flex items-center bg-ground-dimmer border border-hairline focus-within:border-ink focus-within:bg-ground transition-colors px-4 py-3.5 sm:py-4">
          <span className="font-mono text-signal text-sm mr-3 select-none flex-shrink-0 font-bold">
            &gt;
          </span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => {
              if (results.length > 0) setIsOpen(true);
            }}
            placeholder="Escribe el nombre de una canción o artista... (Enter para elegir)"
            disabled={isLoading}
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
        {isOpen && results.length > 0 && !isLoading && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-ground border border-ink max-h-80 overflow-y-auto z-50 divide-y divide-hairline">
            {results.map((track, i) => {
              const isSelected = i === selectedIndex;
              return (
                <button
                  key={track.id || i}
                  type="button"
                  onClick={() => handleSelect(track)}
                  onMouseEnter={() => setSelectedIndex(i)}
                  className={`w-full p-3 sm:p-3.5 flex items-center justify-between text-left transition-colors cursor-pointer ${
                    isSelected ? 'bg-ground-dimmer' : 'hover:bg-ground-dimmer'
                  }`}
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
                      <div
                        className={`font-display text-sm sm:text-base font-bold truncate ${
                          isSelected ? 'text-signal' : 'text-ink'
                        }`}
                      >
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
                </button>
              );
            })}
          </div>
        )}
      </div>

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
