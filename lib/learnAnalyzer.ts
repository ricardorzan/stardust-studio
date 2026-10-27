import fs from 'fs';
import path from 'path';
import nlp from 'compromise';
import {
  GrammarCategory,
  LearnLyricLine,
  SongLearnAnalysis,
  TokenAnnotation,
} from '@/types/learn';
import { LyricLine } from '@/types/lyrics';
import { translateLyrics } from '@/lib/translator';

const CACHE_DIR = path.join(process.cwd(), '.cache', 'learn');

function ensureCacheDir() {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }
}

function getCachePath(key: string): string {
  const safeKey = key.toLowerCase().replace(/[^a-z0-9]/g, '_');
  return path.join(CACHE_DIR, `${safeKey}.json`);
}

function readCache(key: string): SongLearnAnalysis | null {
  try {
    ensureCacheDir();
    const filePath = getCachePath(key);
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(data) as SongLearnAnalysis;
    }
  } catch (err) {
    console.warn('Fallo al leer caché de learn:', err);
  }
  return null;
}

function writeCache(key: string, data: SongLearnAnalysis): void {
  try {
    ensureCacheDir();
    const filePath = getCachePath(key);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Fallo al escribir caché de learn:', err);
  }
}

// Diccionario pedagógico contextual de verbos frecuentes e irregulares
const VERB_MEANINGS: Record<string, string> = {
  go: 'ir / trasladarse',
  see: 'ver / percibir / entender',
  take: 'tomar / llevar / agarrar',
  think: 'pensar / creer',
  come: 'venir / llegar',
  find: 'encontrar / descubrir',
  give: 'dar / entregar',
  tell: 'decir / contar / relatar',
  feel: 'sentir / percibir',
  leave: 'dejar / marcharse / salir',
  put: 'poner / colocar',
  mean: 'significar / querer decir',
  keep: 'mantener / guardar / seguir',
  let: 'permitir / dejar',
  begin: 'empezar / comenzar',
  know: 'saber / conocer',
  lose: 'perder',
  break: 'romper / quebrar',
  fall: 'caer / descender',
  build: 'construir / edificar',
  hear: 'oír / escuchar',
  stand: 'estar de pie / sostenerse',
  make: 'hacer / crear / provocar',
  say: 'decir / expresar',
  get: 'obtener / conseguir / volverse',
  be: 'ser / estar',
  catch: 'atrapar / capturar / alcanzar',
  run: 'correr / huir',
  hold: 'sostener / abrazar',
  write: 'escribir',
  bring: 'traer / llevar consigo',
  buy: 'comprar',
  teach: 'enseñar',
  fight: 'pelear / luchar',
  choose: 'elegir / escoger',
  drive: 'conducir / manejar',
  speak: 'hablar',
  grow: 'crecer / desarrollarse',
  lead: 'guiar / liderar',
  meet: 'conocer / encontrarse con',
  pay: 'pagar',
  send: 'enviar / mandar',
  spend: 'gastar / pasar tiempo',
  win: 'ganar',
  understand: 'entender / comprender',
  would: 'haría / expresa posibilidad o deseo condicional',
  could: 'podría / pude / capacidad en pasado',
  should: 'debería / consejo o deber ético',
  might: 'podría quizás / probabilidad incierta',
  must: 'debe / necesidad u obligación lógica fuerte',
};

// Diccionario de contracciones coloquiales líricas
const COMMON_SLANG: Record<
  string,
  { lemma: string; meaning: string; explanation: string }
> = {
  "ain't": {
    lemma: 'am not / is not / are not / has not',
    meaning: 'no es / no soy / no tiene',
    explanation: 'Contracción informal muy frecuente en lírica musical y lenguaje urbano.',
  },
  aint: {
    lemma: 'am not / is not / are not / has not',
    meaning: 'no es / no soy / no tiene',
    explanation: 'Contracción informal muy frecuente en lírica musical.',
  },
  gonna: {
    lemma: 'going to',
    meaning: 'voy a / va a (futuro)',
    explanation: 'Forma coloquial de "going to" para expresar intenciones y planes inmediatos.',
  },
  wanna: {
    lemma: 'want to',
    meaning: 'quiero / quiere',
    explanation: 'Forma abreviada de "want to".',
  },
  gotta: {
    lemma: 'got to / have got to',
    meaning: 'tengo que / tiene que',
    explanation: 'Contracción coloquial que denota necesidad u obligación.',
  },
  kinda: {
    lemma: 'kind of',
    meaning: 'algo así / más o menos',
    explanation: 'Atenuador coloquial de "kind of".',
  },
  outta: {
    lemma: 'out of',
    meaning: 'fuera de',
    explanation: 'Forma abreviada de "out of".',
  },
  cause: {
    lemma: 'because',
    meaning: 'porque / ya que',
    explanation: 'Forma abreviada de "because", típica de canciones.',
  },
  "'cause": {
    lemma: 'because',
    meaning: 'porque / ya que',
    explanation: 'Forma abreviada de "because", típica de canciones.',
  },
  imma: {
    lemma: 'i am going to',
    meaning: 'voy a',
    explanation: 'Contracción urbana de "I am going to".',
  },
};

/**
 * Tokenizador y analizador morfosintáctico determinista basado en NLP (Compromise).
 * Analiza tiempos verbales, verbos irregulares, modales, phrasal verbs y contracciones
 * de forma instantánea sin llamadas a APIs externas.
 */
export function tokenizeLineWithNLP(lineText: string): TokenAnnotation[] {
  const doc = (nlp as unknown as (text: string) => any)(lineText);

  // 1. Extraer verbos frasales detectados en este verso
  const phrasalMatches: string[] = doc.match('#PhrasalVerb+').out('array') || [];
  const phrasalWords = new Set<string>();
  const phrasalPhrases: string[] = [];

  phrasalMatches.forEach((pm) => {
    const cleanPhrase = pm.toLowerCase().trim();
    if (cleanPhrase) {
      phrasalPhrases.push(cleanPhrase);
      cleanPhrase.split(/\s+/).forEach((w) => phrasalWords.add(w.replace(/[.,!?;:"]/g, '')));
    }
  });

  // 2. Dividir el verso preservando espacios y signos de puntuación exactos
  const rawParts = lineText.split(/(\s+|[.,!?;:"]+)/).filter((p) => p.length > 0);

  return rawParts.map((part) => {
    const clean = part.toLowerCase().replace(/[.,!?;:"]/g, '').trim();
    if (!clean) {
      return { text: part, isHighlightable: false };
    }

    // A. Slang & Contracciones
    if (COMMON_SLANG[clean]) {
      const info = COMMON_SLANG[clean];
      return {
        text: part,
        category: 'slang_contraction',
        lemma: info.lemma,
        meaningEs: info.meaning,
        explanation: info.explanation,
        isHighlightable: true,
      };
    }

    // B. Condicionales
    if (['if', 'unless', 'whether'].includes(clean)) {
      return {
        text: part,
        category: 'conditional',
        lemma: clean,
        meaningEs: clean === 'if' ? 'si (condición)' : clean === 'unless' ? 'a menos que' : 'si / ya sea que',
        explanation: 'Conjunción condicional clave para introducir hipótesis o consecuencias.',
        isHighlightable: true,
      };
    }

    // C. Verbo To Be
    if (['was', 'were', 'been', 'am', 'is', 'are'].includes(clean)) {
      const pastForms = ['was', 'were', 'been'];
      return {
        text: part,
        category: 'verb_to_be',
        lemma: 'be',
        meaningEs: pastForms.includes(clean) ? 'era / estaba / sido' : 'es / soy / está',
        explanation: `Forma conjugada del verbo "to be" (${clean}).`,
        isHighlightable: true,
      };
    }

    // D. Verbos frasales (Phrasal Verbs)
    if (phrasalWords.has(clean)) {
      const parentPhrase = phrasalPhrases.find((p) => p.split(/\s+/).includes(clean)) || clean;
      return {
        text: part,
        category: 'phrasal_verb',
        lemma: parentPhrase,
        meaningEs: 'verbo compuesto / frasal',
        explanation: `Elemento de verbo frasal ("${parentPhrase}"). Su significado combinado difiere del de cada palabra por separado.`,
        isHighlightable: true,
      };
    }

    // E. Análisis NLP con Compromise para Modales y Tiempos Verbales
    const termDoc = (nlp as unknown as (text: string) => any)(clean);
    const jsonTerm = termDoc.terms().json()[0]?.terms[0];
    const tags = new Set<string>(jsonTerm?.tags || []);

    // Verbos Modales
    if (tags.has('Modal') || ['would', 'could', 'should', 'might', 'must'].includes(clean)) {
      return {
        text: part,
        category: 'modal',
        lemma: clean,
        meaningEs: VERB_MEANINGS[clean] || 'verbo modal',
        explanation: `Verbo modal (${clean}) que expresa probabilidad, condición o necesidad moral.`,
        isHighlightable: true,
      };
    }

    // Verbos en Pasado Simple (Regulares e Irregulares)
    if (tags.has('PastTense') || tags.has('Participle')) {
      const conj = termDoc.verbs().conjugate()[0];
      const lemma = conj?.Infinitive || clean;
      const isRegular = clean.length > 3 && clean.endsWith('ed');

      if (isRegular) {
        return {
          text: part,
          category: 'verb_past',
          lemma,
          meaningEs: VERB_MEANINGS[lemma] || `forma en pasado de ${lemma}`,
          explanation: `Verbo regular en pasado simple (-ed). Infinitivo base: "to ${lemma}".`,
          isHighlightable: true,
        };
      } else {
        return {
          text: part,
          category: 'verb_irregular',
          lemma,
          meaningEs: VERB_MEANINGS[lemma] || `forma en pasado de ${lemma}`,
          explanation: `Verbo irregular en pasado simple. Infinitivo base: "to ${lemma}".`,
          isHighlightable: true,
        };
      }
    }

    return {
      text: part,
      isHighlightable: false,
    };
  });
}

/**
 * Función principal para generar el análisis lingüístico completo.
 * 1. Lee de caché local en disco si ya fue procesada anteriormente.
 * 2. Si las letras no tienen traducción al español, las traduce de forma segura.
 * 3. Analiza toda la lírica con el motor NLP determinista en menos de 15 ms.
 */
export async function getOrGenerateSongAnalysis(
  title: string,
  artist: string,
  lyrics: LyricLine[],
  audioUrl?: string,
  coverUrl?: string
): Promise<SongLearnAnalysis> {
  const cacheKey = `${artist}_${title}`;
  const cached = readCache(cacheKey);

  if (cached) {
    let updated = false;
    if (audioUrl && !cached.audioUrl) {
      cached.audioUrl = audioUrl;
      updated = true;
    }
    if (coverUrl && !cached.coverUrl) {
      cached.coverUrl = coverUrl;
      updated = true;
    }
    if (updated) {
      writeCache(cacheKey, cached);
    }
    return cached;
  }

  // 1. Asegurar traducciones para las subtitulaciones
  let translatedLyrics = lyrics;
  const needsTranslation = lyrics.some((l) => !l.translated || l.translated === l.original);

  if (needsTranslation) {
    try {
      const texts = lyrics.map((l) => l.original);
      const transRes = await translateLyrics(texts);
      if (transRes.lyrics && transRes.lyrics.length === lyrics.length) {
        translatedLyrics = lyrics.map((l, i) => ({
          ...l,
          translated: transRes.lyrics[i].translated || l.original,
        }));
      }
    } catch (err) {
      console.warn('No se pudo traducir la letra para Learn:', err);
    }
  }

  // 2. Análisis lingüístico determinista por verso
  const categoryCounts: Record<GrammarCategory, number> = {
    verb_past: 0,
    verb_irregular: 0,
    verb_to_be: 0,
    phrasal_verb: 0,
    conditional: 0,
    modal: 0,
    slang_contraction: 0,
    idiom: 0,
  };

  const lines: LearnLyricLine[] = translatedLyrics.map((l, idx) => {
    const tokens = tokenizeLineWithNLP(l.original);
    tokens.forEach((t) => {
      if (t.category && categoryCounts[t.category] !== undefined) {
        categoryCounts[t.category]++;
      }
    });

    return {
      id: l.id || `line-${idx}`,
      original: l.original,
      translation: l.translated || l.original,
      startTime: l.startTime,
      endTime: l.endTime,
      tokens,
    };
  });

  // 3. Estimación del nivel CEFR y resumen gramatical
  let cefrLevel: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' = 'A2';
  if (categoryCounts.phrasal_verb >= 2 || categoryCounts.conditional >= 2) {
    cefrLevel = 'B2';
  } else if (categoryCounts.verb_irregular >= 3 || categoryCounts.modal >= 2) {
    cefrLevel = 'B1';
  }

  const summaryGrammar: string[] = [];
  if (categoryCounts.verb_irregular > 0) {
    summaryGrammar.push(`Uso de verbos irregulares en pasado (${categoryCounts.verb_irregular} apariciones)`);
  }
  if (categoryCounts.modal > 0) {
    summaryGrammar.push(`Verbos modales de probabilidad y deseo (${categoryCounts.modal} identificados)`);
  }
  if (categoryCounts.phrasal_verb > 0) {
    summaryGrammar.push(`Verbos frasales y compuestos (${categoryCounts.phrasal_verb} patrones)`);
  }
  if (categoryCounts.slang_contraction > 0) {
    summaryGrammar.push(`Contracciones y slang lírico contemporáneo (${categoryCounts.slang_contraction} modismos)`);
  }
  if (summaryGrammar.length === 0) {
    summaryGrammar.push('Estructuras verbales y sintácticas fundamentales en inglés');
  }

  const analysis: SongLearnAnalysis = {
    trackId: `${artist}-${title}`,
    title,
    artist,
    coverUrl,
    audioUrl,
    cefrLevel,
    summaryGrammar,
    lines,
    categoryCounts,
  };

  writeCache(cacheKey, analysis);
  return analysis;
}
