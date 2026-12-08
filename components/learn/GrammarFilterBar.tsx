'use client';

import React from 'react';
import { Toggle } from '@ui-sdk/react/toggle';
import { GrammarCategory } from '@/types/learn';
import { Eye, EyeOff, Layers } from 'lucide-react';

interface GrammarFilterBarProps {
  activeCategories: Set<GrammarCategory>;
  onToggleCategory: (category: GrammarCategory) => void;
  categoryCounts: Record<GrammarCategory, number>;
  showTranslation: boolean;
  onToggleTranslation: () => void;
  cefrLevel?: string;
}

interface FilterGroupDef {
  id: GrammarCategory;
  code: string;
  label: string;
  countKey: GrammarCategory[];
}

const FILTER_GROUPS: FilterGroupDef[] = [
  {
    id: 'verb_irregular',
    code: 'V.PST',
    label: 'Pasado',
    countKey: ['verb_past', 'verb_irregular'],
  },
  {
    id: 'phrasal_verb',
    code: 'V.PHR',
    label: 'Phrasal Verbs',
    countKey: ['phrasal_verb', 'idiom'],
  },
  {
    id: 'conditional',
    code: 'MOD.CND',
    label: 'Modals & Cond.',
    countKey: ['conditional', 'modal'],
  },
  {
    id: 'slang_contraction',
    code: 'SLG',
    label: 'Slang & Contr.',
    countKey: ['slang_contraction'],
  },
  {
    id: 'verb_to_be',
    code: 'V.BE',
    label: 'To Be',
    countKey: ['verb_to_be'],
  },
];

export const GrammarFilterBar: React.FC<GrammarFilterBarProps> = ({
  activeCategories,
  onToggleCategory,
  categoryCounts,
  showTranslation,
  onToggleTranslation,
  cefrLevel,
}) => {
  return (
    <div className="w-full bg-ground-dimmer hairline-b py-2 px-3 sm:px-8 flex items-center justify-between gap-3 overflow-x-auto no-scrollbar flex-nowrap">
      {/* Left: Grammar Filters (Single scrollable horizontal row) */}
      <div className="flex items-center gap-1.5 flex-nowrap shrink-0">
        <span className="font-mono-meta text-ink-muted mr-1 hidden xl:inline-flex items-center gap-1 text-[10px] shrink-0">
          <Layers className="w-3 h-3 text-signal" />
          <span>[FILTROS]:</span>
        </span>

        {FILTER_GROUPS.map((group) => {
          const isActive = group.countKey.some((cat) => activeCategories.has(cat));
          const totalCount = group.countKey.reduce(
            (acc, curr) => acc + (categoryCounts[curr] || 0),
            0
          );

          return (
            <Toggle
              key={group.id}
              pressed={isActive}
              onPressedChange={() => {
                group.countKey.forEach((cat) => onToggleCategory(cat));
              }}
              className="pill-button shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono tracking-wide transition-all select-none cursor-pointer bg-ground text-ink-muted border border-hairline hover:text-ink data-[pressed]:bg-signal/10 data-[pressed]:text-ink data-[pressed]:border-signal data-[pressed]:font-semibold data-[pressed]:shadow-xs"
            >
              {/* Technical Signal Accent Dot */}
              <span
                className={`w-1.5 h-1.5 shrink-0 transition-colors ${
                  isActive ? 'bg-signal' : 'bg-ink-muted/30'
                }`}
              />
              <span className="whitespace-nowrap">
                <span className={`font-normal mr-1 ${isActive ? 'text-signal' : 'text-ink-muted'}`}>[{group.code}]</span>
                {group.label}
              </span>
              <span
                className={`font-mono-data text-[9px] tabular-nums px-1 py-0.2 shrink-0 ${
                  isActive ? 'bg-signal/20 text-signal font-bold' : 'bg-ground-dimmer text-ink-muted'
                }`}
              >
                {totalCount}
              </span>
            </Toggle>
          );
        })}
      </div>

      {/* Right: CEFR Level & Translation Toggle */}
      <div className="flex items-center gap-2 flex-nowrap shrink-0 ml-auto">
        {cefrLevel && (
          <div className="hidden sm:flex items-center gap-1 border border-hairline px-2 py-0.5 text-[9px] font-mono uppercase tracking-wider bg-ground shrink-0">
            <span className="text-ink-muted">NIVEL:</span>
            <span className="font-bold text-signal font-mono-data">{cefrLevel}</span>
          </div>
        )}

        <Toggle
          pressed={showTranslation}
          onPressedChange={onToggleTranslation}
          className="pill-button shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 border text-[10px] font-mono tracking-wide transition-colors cursor-pointer bg-ground text-ink-muted border-hairline hover:text-ink data-[pressed]:bg-signal/10 data-[pressed]:text-ink data-[pressed]:border-signal data-[pressed]:font-semibold"
          title="Alternar subtítulos en español"
        >
          {showTranslation ? (
            <Eye className="w-3 h-3 text-signal shrink-0" aria-hidden="true" />
          ) : (
            <EyeOff className="w-3 h-3 text-ink-muted shrink-0" aria-hidden="true" />
          )}
          <span className="whitespace-nowrap">
            TRADUCCIÓN:{' '}
            <span className={showTranslation ? 'text-signal font-bold' : 'text-ink-muted'}>
              {showTranslation ? 'ON' : 'OFF'}
            </span>
          </span>
        </Toggle>
      </div>
    </div>
  );
};
