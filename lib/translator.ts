import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { GoogleGenAI } from '@google/genai';

export interface TranslatedLine {
  original: string;
  translated: string;
}

export interface TranslationResult {
  lyrics: TranslatedLine[];
  source: 'gemini' | 'google-translate' | 'fallback';
  message?: string;
}

const TRANSLATION_CACHE_DIR = path.join(process.cwd(), '.cache', 'translations');

function ensureTranslationCacheDir() {
  if (!fs.existsSync(TRANSLATION_CACHE_DIR)) {
    fs.mkdirSync(TRANSLATION_CACHE_DIR, { recursive: true });
  }
}

function getTranslationCacheKey(lines: string[]): string {
  return crypto.createHash('sha256').update(lines.join('||')).digest('hex');
}

function readTranslationCache(key: string): TranslatedLine[] | null {
  try {
    ensureTranslationCacheDir();
    const filePath = path.join(TRANSLATION_CACHE_DIR, `${key}.json`);
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(data) as TranslatedLine[];
    }
  } catch (err) {
    console.warn('Fallo al leer caché de traducción:', err);
  }
  return null;
}

function writeTranslationCache(key: string, data: TranslatedLine[]): void {
  try {
    ensureTranslationCacheDir();
    const filePath = path.join(TRANSLATION_CACHE_DIR, `${key}.json`);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Fallo al escribir caché de traducción:', err);
  }
}

/**
 * Limpia puntos finales innecesarios si el verso original en inglés no tenía punto.
 */
export function cleanTrailingPeriod(original: string, translated: string): string {
  let clean = translated.trim();
  if (!original.trim().endsWith('.') && clean.endsWith('.')) {
    clean = clean.replace(/\.+$/, '').trim();
  }
  return clean;
}

/**
 * Traduce una lista de versos al español.
 * 1. Revisa caché en disco (.cache/translations/)
 * 2. Intenta con Gemini IA (modelos flash-lite rápidos y confiables con 20s de timeout)
 * 3. Si falla o no hay API key, recurre a Google Translate (en bloque controlado)
 * 4. Si todo falla, recurre a un fallback seguro
 */
export async function translateLyrics(lines: string[]): Promise<TranslationResult> {
  const cleanLines = lines
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (cleanLines.length === 0) {
    return { lyrics: [], source: 'fallback', message: 'No hay líneas para traducir.' };
  }

  // 0. Comprobar caché local
  const cacheKey = getTranslationCacheKey(cleanLines);
  const cached = readTranslationCache(cacheKey);
  if (cached && cached.length === cleanLines.length) {
    return {
      lyrics: cached,
      source: 'gemini',
      message: 'Traducción poética recuperada de caché local.',
    };
  }

  // Identificar y preservar líneas puramente instrumentales (♪)
  const isInst = (l: string) => l === '♪' || l === '♪♪' || /^\(?(instrumental|solo|music)\)?$/i.test(l);
  const vocalIndices: number[] = [];
  const vocalLines: string[] = [];

  cleanLines.forEach((line, idx) => {
    if (!isInst(line)) {
      vocalIndices.push(idx);
      vocalLines.push(line);
    }
  });

  if (vocalLines.length === 0) {
    const instrumentalResults = cleanLines.map((l) => ({ original: l, translated: '♪ Instrumental' }));
    writeTranslationCache(cacheKey, instrumentalResults);
    return {
      lyrics: instrumentalResults,
      source: 'fallback',
      message: 'Pistas instrumentales identificadas.',
    };
  }

  // 1. Intentar con Gemini si existe clave
  const apiKey =
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.GOOGLE_GENAI_API_KEY;

  if (apiKey && apiKey !== 'tu_api_key_aqui') {
    try {
      const geminiResult = await translateWithGemini(vocalLines, apiKey);
      if (geminiResult && geminiResult.length === vocalLines.length) {
        // Reensamblar con las líneas instrumentales intactas
        const fullResults: TranslatedLine[] = [];
        let vocalPtr = 0;
        for (let i = 0; i < cleanLines.length; i++) {
          if (isInst(cleanLines[i])) {
            fullResults.push({ original: '♪', translated: '♪ Instrumental' });
          } else {
            fullResults.push(geminiResult[vocalPtr++]);
          }
        }

        writeTranslationCache(cacheKey, fullResults);

        return {
          lyrics: fullResults,
          source: 'gemini',
          message: '¡Traducido poéticamente con Google Gemini AI!',
        };
      }
    } catch (geminiError) {
      console.warn('Fallo en traducción con Gemini, recurriendo a Google Translate:', geminiError);
    }
  }

  // 2. Fallback transparente a Google Translate
  try {
    const googleResult = await translateWithGoogle(vocalLines);
    if (googleResult && googleResult.length === vocalLines.length) {
      const fullResults: TranslatedLine[] = [];
      let vocalPtr = 0;
      for (let i = 0; i < cleanLines.length; i++) {
        if (isInst(cleanLines[i])) {
          fullResults.push({ original: '♪', translated: '♪ Instrumental' });
        } else {
          fullResults.push(googleResult[vocalPtr++]);
        }
      }

      writeTranslationCache(cacheKey, fullResults);

      return {
        lyrics: fullResults,
        source: 'google-translate',
        message: apiKey
          ? 'Traducido al español con Google Translate (cuota diaria de Gemini alcanzada o motor alternativo).'
          : 'Traducido al español con Google Translate. (Opcional: configura GEMINI_API_KEY en .env.local para adaptación artística con IA)',
      };
    }
  } catch (googleError) {
    console.warn('Fallo en Google Translate gratuito:', googleError);
  }

  // 3. Fallback de emergencia
  return {
    lyrics: cleanLines.map((original) => ({
      original,
      translated: isInst(original) ? '♪ Instrumental' : original,
    })),
    source: 'fallback',
    message: 'No se pudo conectar con los servicios de traducción.',
  };
}

async function translateWithGemini(lines: string[], apiKey: string): Promise<TranslatedLine[] | null> {
  const ai = new GoogleGenAI({ apiKey });

  const prompt = `Eres un traductor lírico musical profesional para videos de Spotify y YouTube.
Traduce la siguiente letra del inglés al español latino neutro verso por verso con emoción y ritmo poético.
Reglas estrictas:
1. Responde ÚNICAMENTE con un arreglo JSON válido en este formato exacto:
[
  { "original": "verso en inglés", "translated": "verso en español" }
]
2. Debe contener exactamente ${lines.length} elementos en el mismo orden 1 a 1.
3. IMPORTANTE: NUNCA agregues punto final (.) a los versos traducidos a menos que el verso original termine explícitamente en punto.

Letra original:
${lines.join('\n')}`;

  // Priorizamos modelos ultra rápidos y estables con cuota activa
  const modelsToTry = [
    'gemini-3.5-flash-lite',
    'gemini-flash-lite-latest',
    'gemini-3.5-flash',
  ];

  for (const model of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.3,
          abortSignal: AbortSignal.timeout(20000), // 20 segundos de tiempo límite real cancelable
        },
      });

      const rawText = response.text || '';

      if (rawText) {
        const raw = rawText
          .replace(/^```json\s*/i, '')
          .replace(/^```\s*/i, '')
          .replace(/```$/i, '')
          .trim();

        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length === lines.length) {
          return parsed.map((item, idx) => {
            const trans = typeof item.translated === 'string' ? item.translated.trim() : lines[idx];
            return {
              original: lines[idx],
              translated: cleanTrailingPeriod(lines[idx], trans),
            };
          });
        }
      }
    } catch (err: any) {
      console.warn(`Modelo ${model} no disponible o falló:`, err?.status || err?.message || err);
      // Continúa con el siguiente modelo disponible
    }
  }

  return null;
}

async function translateWithGoogle(lines: string[]): Promise<TranslatedLine[]> {
  // Intento 1: Traducir en bloque (1 sola solicitud HTTP rápida)
  try {
    const joined = lines.join('\n');
    const url =
      'https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=es&dt=t&q=' +
      encodeURIComponent(joined);

    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      signal: AbortSignal.timeout(8000),
    });

    if (res.ok) {
      const data = await res.json();
      const combinedText = Array.isArray(data[0])
        ? data[0].map((item: any) => item[0]).join('')
        : '';
      const splitLines = combinedText.split('\n').map((l: string) => l.trim());

      if (splitLines.length === lines.length) {
        return lines.map((original, idx) => ({
          original,
          translated: cleanTrailingPeriod(original, splitLines[idx] || original),
        }));
      }
    }
  } catch (err) {
    console.warn('Error en traducción en bloque de Google Translate:', err);
  }

  // Intento 2: Traducir en lotes controlados (máximo 2 lotes de 15 líneas para evitar inundación de llamadas)
  if (lines.length <= 15) {
    const results: TranslatedLine[] = [];
    for (const line of lines) {
      try {
        const singleUrl =
          'https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=es&dt=t&q=' +
          encodeURIComponent(line);
        const sRes = await fetch(singleUrl, {
          headers: { 'User-Agent': 'Mozilla/5.0' },
          signal: AbortSignal.timeout(4000),
        });
        if (sRes.ok) {
          const sData = await sRes.json();
          const translated = sData[0]?.map((x: any) => x[0]).join('').trim();
          if (translated) {
            results.push({
              original: line,
              translated: cleanTrailingPeriod(line, translated),
            });
            continue;
          }
        }
      } catch {
        // Fallback individual seguro
      }
      results.push({ original: line, translated: line });
    }
    return results;
  }

  // Para letras largas donde el bloque no coincidió exactamente, devolver preservando el original
  return lines.map((l) => ({ original: l, translated: l }));
}
