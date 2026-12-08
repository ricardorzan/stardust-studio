'use client';

import React, { useRef, useEffect } from 'react';
import { GrammarCategory, LearnLyricLine, TokenAnnotation } from '@/types/learn';
import { Disc3, Play, Pause } from 'lucide-react';

interface LyricStudyCanvasProps {
  title: string;
  artist: string;
  coverUrl?: string;
  lines: LearnLyricLine[];
  activeCategories: Set<GrammarCategory>;
  showTranslation: boolean;
  currentTime?: number;
  isPlaying?: boolean;
  onSelectToken: (token: TokenAnnotation) => void;
  selectedToken: TokenAnnotation | null;
  onSeekTime?: (time: number) => void;
  onTogglePlay?: () => void;
}

// Nocturnal Archive underline styles: Signal Teal (#5AC2B0) for idioms/phrasal verbs,
// Starlight Gold (#F3D37A) for modals/conditionals, crisp ink for core verbs/slang.
const CATEGORY_STYLES: Record<
  GrammarCategory,
  { underline: string; hoverBg: string; indicatorSymbol: string }
> = {
  verb_past: {
    underline: 'border-b border-ink',
    hoverBg: 'hover:bg-ground-dimmer',
    indicatorSymbol: '—',
  },
  verb_irregular: {
    underline: 'border-b-2 border-double border-ink',
    hoverBg: 'hover:bg-ground-dimmer',
    indicatorSymbol: '‗',
  },
  verb_to_be: {
    underline: 'border-b border-ink-secondary/70',
    hoverBg: 'hover:bg-ground-dimmer',
    indicatorSymbol: '·',
  },
  phrasal_verb: {
    underline: 'border-b border-dashed border-signal-lift',
    hoverBg: 'hover:bg-ground-dimmer',
    indicatorSymbol: '--',
  },
  conditional: {
    underline: 'border-b border-signal',
    hoverBg: 'hover:bg-ground-dimmer',
    indicatorSymbol: '•',
  },
  modal: {
    underline: 'border-b border-dotted border-signal',
    hoverBg: 'hover:bg-ground-dimmer',
    indicatorSymbol: ':',
  },
  slang_contraction: {
    underline: 'border-b border-dotted border-ink',
    hoverBg: 'hover:bg-ground-dimmer',
    indicatorSymbol: '··',
  },
  idiom: {
    underline: 'border-b border-dashed border-signal-lift',
    hoverBg: 'hover:bg-ground-dimmer',
    indicatorSymbol: '≈',
  },
};

export const LyricStudyCanvas: React.FC<LyricStudyCanvasProps> = ({
  title,
  artist,
  coverUrl,
  lines,
  activeCategories,
  showTranslation,
  currentTime = 0,
  isPlaying = false,
  onSelectToken,
  selectedToken,
  onSeekTime,
  onTogglePlay,
}) => {
  const lineRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Find index of currently singing line with robust timing fallback
  let activeIndex = -1;
  if (currentTime > 0) {
    for (let i = 0; i < lines.length; i++) {
      const start = lines[i].startTime ?? 0;
      const nextStart = lines[i + 1]?.startTime ?? start + 6;
      const end = lines[i].endTime ?? nextStart;
      if (currentTime >= start && currentTime < end) {
        activeIndex = i;
        break;
      }
    }
  }

  // Smooth auto-scroll to keep active line centered in reading view
  useEffect(() => {
    if (activeIndex >= 0 && lineRefs.current[activeIndex]) {
      lineRefs.current[activeIndex]?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [activeIndex]);

  const handleLineClick = (startTime?: number, isThisLineActive?: boolean) => {
    if (startTime === undefined) return;
    if (isThisLineActive && onTogglePlay) {
      onTogglePlay();
    } else if (onSeekTime) {
      onSeekTime(startTime);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-6 py-10 pb-44">
      {/* Track Specification Header */}
      <div className="flex items-center gap-6 pb-8 hairline-b mb-12 animate-verse-reveal">
        <div className="relative w-20 h-20 sm:w-24 sm:h-24 bg-ground-dimmer border border-hairline flex-shrink-0 overflow-hidden flex items-center justify-center">
          {coverUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={coverUrl} alt={title} className="w-full h-full object-cover" />
          ) : (
            <Disc3 className="w-8 h-8 text-ink-muted" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="font-mono-meta text-ink-muted flex items-center gap-2 mb-2">
            <span className="w-1.5 h-1.5 bg-signal" />
            <span>[STARDUST.LEARN // SINCRONIZACIÓN_ACÚSTICA]</span>
          </div>
          <h1 className="font-serif-editorial font-normal text-4xl sm:text-5xl tracking-tight text-ink truncate leading-[0.98]">
            {title}
          </h1>
          <p className="font-mono text-xs sm:text-sm text-ink-secondary tracking-widest mt-2 uppercase font-medium">
            {artist}
          </p>
        </div>
      </div>

      {/* Interactive Verses List with Line-by-Line Synchronization */}
      <div className="space-y-8">
        {lines.map((line, idx) => {
          const isLineActive = activeIndex === idx;
          const isPastLine = activeIndex > -1 && idx < activeIndex;

          return (
            <div
              key={line.id || idx}
              ref={(el) => {
                lineRefs.current[idx] = el;
              }}
              style={{
                animationDelay: `${Math.min(idx * 50, 800)}ms`,
              }}
              className={`animate-verse-reveal transition-all duration-300 relative pl-4 sm:pl-6 border-l-2 group ${
                isLineActive
                  ? 'border-signal bg-ground-dimmer py-3 -ml-2'
                  : isPastLine
                  ? 'border-transparent opacity-60 hover:opacity-100'
                  : 'border-transparent opacity-85 hover:opacity-100'
              }`}
            >
              {/* Telemetry Timestamp & Seek Button */}
              {line.startTime !== undefined && (
                <div className="flex items-center gap-2 mb-1.5">
                  <button
                    type="button"
                    onClick={() => handleLineClick(line.startTime, isLineActive)}
                    className={`font-mono-data text-[10px] flex items-center gap-1 cursor-pointer transition-colors ${
                      isLineActive && isPlaying
                        ? 'text-signal font-bold'
                        : 'text-ink-muted hover:text-signal'
                    }`}
                    title={isLineActive && isPlaying ? 'Pausar audio' : 'Reproducir este verso'}
                  >
                    {isLineActive && isPlaying ? (
                      <Pause className="w-2.5 h-2.5 fill-current" />
                    ) : (
                      <Play className="w-2.5 h-2.5 fill-current" />
                    )}
                    <span>
                      [{Math.floor(line.startTime / 60)}:
                      {Math.floor(line.startTime % 60)
                        .toString()
                        .padStart(2, '0')}]
                    </span>
                  </button>
                  {isLineActive && (
                    <span className="font-mono-meta text-signal text-[9px] flex items-center gap-1">
                      <span className={`w-1 h-1 bg-signal ${isPlaying ? 'animate-ping' : ''}`} />
                      <span>{isPlaying ? '[EN_REPRODUCCIÓN]' : '[PAUSADO]'}</span>
                    </span>
                  )}
                </div>
              )}

              {/* English Verse */}
              <div className="font-display text-2xl sm:text-4xl font-extrabold tracking-[-0.045em] text-ink leading-[0.96] flex flex-wrap items-baseline gap-x-2 gap-y-1.5">
                {line.tokens && line.tokens.length > 0 ? (
                  line.tokens.map((token, tIdx) => {
                    const isCategoryActive =
                      token.category && activeCategories.has(token.category);
                    const isHighlighted = token.isHighlightable && isCategoryActive;
                    const styleMeta =
                      token.category && isHighlighted ? CATEGORY_STYLES[token.category] : null;
                    const isSelected = selectedToken?.text === token.text;

                    if (isHighlighted && styleMeta) {
                      const delayMs = Math.min(idx * 50 + tIdx * 30, 1200);

                      return (
                        <button
                          key={tIdx}
                          type="button"
                          onClick={() => onSelectToken(token)}
                          className={`relative group inline-block text-left px-0.5 py-0.5 cursor-pointer transition-colors ${
                            styleMeta.hoverBg
                          } ${
                            isSelected
                              ? 'border border-ink bg-ground-dimmer'
                              : ''
                          }`}
                          title={`[${token.category}] Click para inspección: ${token.text}`}
                        >
                          <span className="text-ink font-extrabold">{token.text}</span>
                          {/* Animated Rule Draw Underline */}
                          <span
                            className={`absolute bottom-0 left-0 right-0 ${styleMeta.underline} animate-rule-draw origin-left pointer-events-none`}
                            style={{ animationDelay: `${delayMs}ms` }}
                          />
                        </button>
                      );
                    }

                    // Regular token or punctuation
                    return (
                      <span key={tIdx} className="inline-block text-ink">
                        {token.text}
                      </span>
                    );
                  })
                ) : (
                  <span>{line.original}</span>
                )}
              </div>

              {/* Spanish Translation in Monospace Secondary Ink */}
              {showTranslation && line.translation && (
                <div className="font-mono text-xs sm:text-sm text-ink-secondary tracking-wide mt-2.5 italic">
                  {line.translation}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
