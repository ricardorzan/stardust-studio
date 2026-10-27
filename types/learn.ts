export type GrammarCategory =
  | 'verb_past'
  | 'verb_irregular'
  | 'verb_to_be'
  | 'phrasal_verb'
  | 'conditional'
  | 'modal'
  | 'slang_contraction'
  | 'idiom';

export interface TokenAnnotation {
  text: string;
  category?: GrammarCategory;
  lemma?: string;          // Forma base o infinitivo (ej: 'found' -> 'find')
  meaningEs?: string;      // Significado contextual en español
  explanation?: string;    // Nota didáctica de gramática o uso
  phonetic?: string;       // Guía fonética aproximada (ej: '/faʊnd/')
  isHighlightable: boolean;
}

export interface LearnLyricLine {
  id: string;
  original: string;
  translation: string;
  startTime?: number; // en segundos
  endTime?: number;   // en segundos
  tokens: TokenAnnotation[];
}

export interface GrammarCategoryInfo {
  id: GrammarCategory;
  label: string;
  colorBorder: string;
  colorBg: string;
  colorText: string;
  description: string;
}

export interface SongLearnAnalysis {
  trackId: string;
  title: string;
  artist: string;
  coverUrl?: string;
  audioUrl?: string;
  cefrLevel: 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
  summaryGrammar: string[];
  lines: LearnLyricLine[];
  categoryCounts: Record<GrammarCategory, number>;
}
