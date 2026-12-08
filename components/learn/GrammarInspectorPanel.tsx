'use client';

import React, { useEffect } from 'react';
import {
  Drawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from '@ui-sdk/react/drawer';
import { Volume2, X, BookOpen, Sparkles, ArrowRight, CornerDownLeft } from 'lucide-react';
import { GrammarCategory, TokenAnnotation } from '@/types/learn';

interface GrammarInspectorPanelProps {
  token: TokenAnnotation | null;
  onClose: () => void;
  isMobileDrawer?: boolean;
}

const CATEGORY_LABELS: Record<GrammarCategory, { code: string; label: string }> = {
  verb_past: {
    code: 'V.PST',
    label: 'Pasado Regular',
  },
  verb_irregular: {
    code: 'V.IRR',
    label: 'Pasado Irregular',
  },
  verb_to_be: {
    code: 'V.BE',
    label: 'Verbo To Be',
  },
  phrasal_verb: {
    code: 'V.PHR',
    label: 'Phrasal Verb',
  },
  conditional: {
    code: 'CND',
    label: 'Condicional',
  },
  modal: {
    code: 'MOD',
    label: 'Modal',
  },
  slang_contraction: {
    code: 'SLG',
    label: 'Slang / Contr.',
  },
  idiom: {
    code: 'IDM',
    label: 'Modismo',
  },
};

export const GrammarInspectorPanel: React.FC<GrammarInspectorPanelProps> = ({
  token,
  onClose,
  isMobileDrawer = false,
}) => {
  // Desktop Escape key listener for non-modal docked panel (Drawer handles Escape natively on mobile)
  useEffect(() => {
    if (isMobileDrawer || !token) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileDrawer, token, onClose]);

  const handleSpeak = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.82;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Standby State on Desktop when no token is clicked
  if (!token && !isMobileDrawer) {
    return (
      <div className="p-5 sm:p-6 h-full flex flex-col justify-between text-ink font-mono select-none bg-ground min-h-[460px]">
        <div>
          <div className="font-mono-meta text-ink-muted flex items-center gap-2 mb-4">
            <span className="w-1.5 h-1.5 bg-signal" />
            <span>[SYS.INSPECTOR // STANDBY]</span>
          </div>

          <h3 className="font-display font-extrabold text-2xl tracking-[-0.04em] text-ink mb-3 leading-snug">
            ANOTACIONES LINGÜÍSTICAS
          </h3>
          <p className="font-mono text-xs text-ink-secondary leading-relaxed mb-6">
            Haz clic en cualquier palabra o verbo subrayado en la letra para auditar su función sintáctica, lema base, traducción en contexto y pronunciación fonética con audio nativo.
          </p>

          <div className="border border-hairline p-4 bg-ground-dimmer space-y-2.5 text-[11px] text-ink-secondary">
            <div className="font-mono-meta text-ink-muted text-[10px] mb-2">[CONVENCIONES_DE_SUBRAYADO]:</div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-ink">[V.PST] Línea sólida</span>
              <span className="text-ink-muted text-[10px]">Pasado regular</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-ink">[V.IRR] Doble línea</span>
              <span className="text-ink-muted text-[10px]">Pasado irregular</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-signal-lift">[V.PHR] Trazo teal señal</span>
              <span className="text-ink-muted text-[10px]">Phrasal verbs / Idioms</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-signal">[MOD.CND] Trazo dorado estelar</span>
              <span className="text-ink-muted text-[10px]">Condicionales / Modals</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-ink">[SLG.CTR] Línea punteada</span>
              <span className="text-ink-muted text-[10px]">Slang & contracción</span>
            </div>
          </div>
        </div>

        <div className="pt-6 hairline-t flex items-center justify-between text-[10px] text-ink-muted font-mono-meta">
          <span>[DIVISIÓN: ESTILO_GENIUS]</span>
          <span>[TECLADO: ESC]</span>
        </div>
      </div>
    );
  }

  const categoryMeta = token?.category ? CATEGORY_LABELS[token.category] : null;

  const renderInspectorBody = (activeToken: TokenAnnotation, closeTrigger: React.ReactNode) => (
    <>
      <div>
        {/* Header: Compact Category Badge & Fixed Shrink-0 Close Button */}
        <div className="flex items-center justify-between gap-2 pb-3.5 hairline-b mb-5 min-w-0">
          <div className="min-w-0 flex-1 flex items-center mr-2">
            {categoryMeta ? (
              <span className="pill-button px-2.5 py-0.5 bg-ground-dimmer text-ink border border-hairline font-mono text-[10px] tracking-wide uppercase inline-flex items-center gap-1.5 truncate max-w-full">
                <span className="w-1.5 h-1.5 bg-signal shrink-0" />
                <span className="truncate">[{categoryMeta.code}] {categoryMeta.label}</span>
              </span>
            ) : (
              <span className="font-mono-meta text-[10px] text-ink-muted truncate">
                [ANOTACIÓN_LINGÜÍSTICA]
              </span>
            )}
          </div>

          {closeTrigger}
        </div>

        {/* Poster Word & Phonetics */}
        <div className="mb-6">
          <div className="flex items-center gap-3">
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold tracking-[-0.045em] text-ink leading-[0.88]">
              {activeToken.text.trim()}
            </h2>
            <button
              type="button"
              onClick={() => handleSpeak(activeToken.lemma || activeToken.text)}
              title="Escuchar pronunciación nativa"
              className="p-2 hover:bg-ground-dimmer text-ink hover:text-signal transition-colors border border-hairline cursor-pointer"
            >
              <Volume2 className="w-4 h-4 text-signal" />
            </button>
          </div>
          {activeToken.phonetic && (
            <p className="font-mono text-xs text-ink-muted tracking-wider mt-2">
              FONÉTICA: <span className="text-ink font-mono-data font-semibold">{activeToken.phonetic}</span>
            </p>
          )}
        </div>

        {/* Detailed Linguistic Metadata */}
        <div className="space-y-4">
          {/* Base Lemma Form */}
          {activeToken.lemma && (
            <div className="flex items-baseline justify-between py-2 hairline-b text-xs">
              <span className="font-mono-meta text-ink-muted text-[10px]">
                FORMA BASE (INFINITIVO):
              </span>
              <span className="text-ink font-bold font-mono text-sm">
                <span className="text-signal mr-1">to</span>
                {activeToken.lemma}
              </span>
            </div>
          )}

          {/* Contextual Meaning */}
          {activeToken.meaningEs && (
            <div className="p-4 bg-ground-dimmer border border-hairline">
              <div className="font-mono-meta text-ink-muted text-[10px] mb-1.5 flex items-center gap-1.5">
                <CornerDownLeft className="w-3 h-3 text-signal" />
                <span>SIGNIFICADO EN ESTA CANCIÓN</span>
              </div>
              <div className="text-ink font-mono text-sm font-bold leading-snug">
                &ldquo;{activeToken.meaningEs}&rdquo;
              </div>
            </div>
          )}

          {/* Didactic Grammatical Explanation */}
          {activeToken.explanation && (
            <div className="p-4 bg-ground border border-hairline space-y-1.5">
              <div className="font-mono-meta text-signal text-[10px] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>[REGLA & NOTA DIDÁCTICA]</span>
              </div>
              <p className="font-mono text-xs text-ink-secondary leading-relaxed">
                {activeToken.explanation}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Footer Practice Action */}
      <div className="pt-6 hairline-t mt-6 flex items-center justify-between text-xs">
        <span className="font-mono-meta text-ink-muted text-[10px] flex items-center gap-1.5">
          <BookOpen className="w-3 h-3 text-signal" />
          <span>[GENIUS_SPLIT // V1.0]</span>
        </span>

        <button
          type="button"
          onClick={() => handleSpeak(`${activeToken.text}. ${activeToken.lemma || ''}`)}
          className="pill-button px-3.5 py-1.5 bg-signal text-ground hover:bg-signal-hover border border-signal font-mono font-semibold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <span>PRACTICAR AUDIO</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>
    </>
  );

  if (isMobileDrawer) {
    return (
      <Drawer
        side="bottom"
        open={Boolean(token)}
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
      >
        <DrawerBackdrop className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs transition-opacity data-[starting-style]:opacity-0 data-[ending-style]:opacity-0" />
        <DrawerContent className="relative w-full max-w-2xl mx-auto max-h-[80dvh] overflow-y-auto bg-ground text-ink hairline-t border-t-2 border-ink p-5 font-mono flex flex-col justify-between shadow-2xl outline-none">
          <div className="mx-auto w-10 h-1 bg-hairline mb-3 shrink-0" aria-hidden="true" />
          <DrawerTitle className="sr-only">
            {token ? `Anotación lingüística: ${token.text.trim()}` : 'Inspector Lingüístico'}
          </DrawerTitle>
          <DrawerDescription className="sr-only">
            Análisis gramatical, significado contextual y pronunciación de la palabra seleccionada.
          </DrawerDescription>
          {token &&
            renderInspectorBody(
              token,
              <DrawerClose
                className="shrink-0 pill-button px-2.5 py-1 bg-ground hover:bg-ground-dimmer border border-hairline text-ink font-mono text-[10px] uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-colors"
                title="Cerrar anotación (Esc)"
              >
                <span>CERRAR</span>
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </DrawerClose>
            )}
        </DrawerContent>
      </Drawer>
    );
  }

  if (!token) return null;

  return (
    <div
      role="region"
      aria-label="Inspector Lingüístico"
      className="bg-ground text-ink font-mono flex flex-col justify-between transition-all p-5 sm:p-6 h-full min-h-[500px]"
    >
      {renderInspectorBody(
        token,
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="shrink-0 pill-button px-2.5 py-1 bg-ground hover:bg-ground-dimmer border border-hairline text-ink font-mono text-[10px] uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-colors"
          title="Cerrar anotación (Esc)"
        >
          <span>CERRAR</span>
          <span className="text-ink-muted hidden sm:inline">[ESC]</span>
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};
