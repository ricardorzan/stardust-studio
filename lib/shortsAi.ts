import { GoogleGenAI } from '@google/genai';
import { readBrandContext, slugToCompositionId } from '@/lib/shortsBridge';
import type { GeneratedShortDraft, GeneratedSocialCopy } from '@/types/shorts';

const GEMINI_MODEL = 'gemini-4-hydrogen';

function getGeminiApiKey(): string | undefined {
  const fromEnv =
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.GOOGLE_GENAI_API_KEY;
  if (fromEnv && fromEnv !== 'tu_gemini_api_key_aqui' && fromEnv !== 'tu_api_key_aqui') {
    return fromEnv.trim();
  }
  return undefined;
}

function extractOutputText(interaction: unknown): string {
  const res = interaction as {
    outputs?: Array<{ type?: string; text?: string }>;
    text?: string;
  };
  if (Array.isArray(res?.outputs)) {
    for (let i = res.outputs.length - 1; i >= 0; i--) {
      const item = res.outputs[i];
      if (item?.text) return item.text;
    }
  }
  if (typeof res?.text === 'string') return res.text;
  throw new Error('La respuesta de Gemini no incluyó texto estructurado.');
}

function parseJsonStrict<T>(raw: string): T {
  const trimmed = raw.trim().replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
  return JSON.parse(trimmed) as T;
}

export async function generateShortDraft(params: {
  slug: string;
  title: string;
  artist: string;
  year?: number;
  angle?: string;
}): Promise<GeneratedShortDraft> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error('Falta GEMINI_API_KEY en .env.local.');
  }

  const { voiceMd, sfxCatalog, musicCatalog } = readBrandContext();
  const ai = new GoogleGenAI({ apiKey });
  const compId = slugToCompositionId(params.slug);
  const sfxList = sfxCatalog.map((c) => `${c.id} (${c.category}: ${c.tags.slice(0, 4).join(', ')})`).join('\n- ');
  const musicList = musicCatalog.map((c) => `${c.id} (${c.category})`).join(', ');

  const prompt = `Eres el guionista y director creativo de @stardustletras (archivo musical bilingüe EN/ES nocturno y editorial).
Tu tarea es diseñar un Short vertical (9:16, 42-54 segundos) sobre la canción:
- Título: ${params.title}
- Artista: ${params.artist}
- Año aproximado: ${params.year || 'desconocido'}
- Ángulo o dato clave: ${params.angle || 'Genera tú mismo el mejor arco narrativo: descubre la historia real más sorprendente, el secreto de producción o el significado oculto detrás de la canción.'}

PERFIL DE VOZ Y REGLAS EDITORIALES:
${voiceMd.slice(0, 2200)}

REGLAS ESTRICTAS DEL FORMATO:
1. "narrativeArc": Resume en 1–2 frases el arco narrativo (gancho → tensión/secreto → revelación emocional) que elegiste para esta canción.
2. Idioma: Español natural, íntimo y directo. Sin saludos, sin intros, sin clichés de hype ni rayas largas (—) en textos en pantalla.
3. Longitud de narración hablada: entre 110 y 145 palabras totales (~140 palabras por minuto). Calcula start/end secuenciales para cada beat sin traslapos.
4. Gancho (0-2s): Entrega 3 opciones distintas de hook en "hookOptions" (curiosidad, dato de producción contraintuitivo o significado oculto). El primero debe usarse como beat[0] y onScreenCards[0].
5. "onScreenCards": 3 a 4 tarjetas en pantalla independientes del VO. Máximo 6 PALABRAS por tarjeta en MAYÚSCULAS. La primera tarjeta SIEMPRE inicia en fromSec: 0.
6. "scenes": 7 escenas secuenciales cubriendo de 0s a durationSec (entre 42 y 55s).
   - La primera escena DEBE ser type: "vinyl-intro" (startSec: 0).
   - La última escena DEBE ser type: "closing-loop" (endSec: durationSec).
   - Las 5 escenas intermedias (indices 1 a 5) representan la PROPUESTA UI DE 5 IMÁGENES: usa tipos variados entre "photo-card", "daw-rack", "step-sequencer", "split-compare", "lyric-swell", "kinetic-stat", "quote-spotlight".
   - TODAS las 5 escenas intermedias DEBEN incluir "imageFile" único (ej: "scene_1.png", "scene_2.png", "scene_3.png", "scene_4.png", "scene_5.png") e "imagePrompt" en INGLÉS describiendo fotografía cinematográfica nocturna con iluminación teal y ámbar cálido ("dark moody late-night studio photography, subtle film grain, NO text, no words, no letters, no watermarks").
   - Cuando uses "kinetic-stat", incluye "statValue" (número), "statPrefix"/"statSuffix" opcionales y "statLabel" (dato de impacto).
   - Cuando uses "quote-spotlight", incluye "quote" (frase breve memorable), "highlightWord" (palabra clave a subrayar) y "quoteAuthor" opcional.
7. "sfxEvents": 4 a 7 efectos dispersos y sutiles (-11 a -14 dB) eligiendo EXCLUSIVAMENTE IDs reales de esta lista:
- ${sfxList}
8. "musicBed": elige el mejor ID entre: ${musicList || 'ambient-pad, lofi-warm, docu-pluck'}.
9. Respeta la composición "${compId}" y slug "${params.slug}".`;

  const responseSchema = {
    type: 'object',
    required: ['narrativeArc', 'hookOptions', 'onScreenCards', 'beats', 'scenes', 'sfxEvents', 'durationSec', 'wordCount', 'bpm', 'musicBed'],
    properties: {
      narrativeArc: { type: 'string' },
      durationSec: { type: 'number' },
      wordCount: { type: 'integer' },
      bpm: { type: 'number' },
      year: { type: 'integer' },
      musicBed: { type: 'string' },
      hookOptions: {
        type: 'array',
        items: {
          type: 'object',
          required: ['formula', 'spokenHook', 'onScreenHook', 'kicker'],
          properties: {
            formula: { type: 'string' },
            spokenHook: { type: 'string' },
            onScreenHook: { type: 'string' },
            kicker: { type: 'string' },
          },
        },
      },
      onScreenCards: {
        type: 'array',
        items: {
          type: 'object',
          required: ['fromSec', 'durationSec', 'variant', 'kicker', 'text'],
          properties: {
            fromSec: { type: 'number' },
            durationSec: { type: 'number' },
            variant: { type: 'string', enum: ['hook', 'beat'] },
            kicker: { type: 'string' },
            text: { type: 'string' },
          },
        },
      },
      beats: {
        type: 'array',
        items: {
          type: 'object',
          required: ['beat', 'start', 'end', 'text'],
          properties: {
            beat: { type: 'string' },
            start: { type: 'number' },
            end: { type: 'number' },
            text: { type: 'string' },
          },
        },
      },
      scenes: {
        type: 'array',
        items: {
          type: 'object',
          required: ['id', 'type', 'startSec', 'endSec'],
          properties: {
            id: { type: 'string' },
            type: {
              type: 'string',
              enum: [
                'vinyl-intro',
                'photo-card',
                'daw-rack',
                'step-sequencer',
                'split-compare',
                'lyric-swell',
                'kinetic-stat',
                'quote-spotlight',
                'closing-loop',
              ],
            },
            startSec: { type: 'number' },
            endSec: { type: 'number' },
            kicker: { type: 'string' },
            headline: { type: 'string' },
            subtitle: { type: 'string' },
            imageFile: { type: 'string' },
            imagePrompt: { type: 'string' },
            imageTag: { type: 'string' },
            presetName: { type: 'string' },
            bpm: { type: 'number' },
            topLabel: { type: 'string' },
            bottomLabel: { type: 'string' },
            lyricEn: { type: 'string' },
            lyricEs: { type: 'string' },
            statValue: { type: 'number' },
            statPrefix: { type: 'string' },
            statSuffix: { type: 'string' },
            statLabel: { type: 'string' },
            quote: { type: 'string' },
            quoteAuthor: { type: 'string' },
            highlightWord: { type: 'string' },
            calloutText: { type: 'string' },
            tracks: {
              type: 'array',
              items: {
                type: 'object',
                required: ['index', 'label', 'activeAtSec', 'accent'],
                properties: {
                  index: { type: 'string' },
                  label: { type: 'string' },
                  activeAtSec: { type: 'number' },
                  accent: { type: 'string', enum: ['primary', 'secondary'] },
                },
              },
            },
          },
        },
      },
      sfxEvents: {
        type: 'array',
        items: {
          type: 'object',
          required: ['at_s', 'sfx_id', 'gain_db', 'shot', 'cue'],
          properties: {
            at_s: { type: 'number' },
            sfx_id: { type: 'string' },
            gain_db: { type: 'number' },
            optional: { type: 'boolean' },
            shot: { type: 'string' },
            cue: { type: 'string' },
          },
        },
      },
    },
  };

  const interaction = await ai.interactions.create({
    model: GEMINI_MODEL,
    input: prompt,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: responseSchema,
    },
  });

  const parsed = parseJsonStrict<GeneratedShortDraft>(extractOutputText(interaction));
  const actualWords = parsed.beats
    .map((b) => b.text.trim())
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;

  return {
    ...parsed,
    wordCount: actualWords,
    durationSec: Math.min(58, Math.max(35, parsed.durationSec || 48)),
  };
}

export async function generateSocialCopy(params: {
  title: string;
  artist: string;
  scriptMd: string;
  hookCard?: string;
}): Promise<GeneratedSocialCopy> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error('Falta GEMINI_API_KEY en .env.local.');
  }

  const { voiceMd } = readBrandContext();
  const ai = new GoogleGenAI({ apiKey });

  const prompt = `Escribe el copy de publicación en Instagram Reels / TikTok y 3 frames de Instagram Stories para este video de @stardustletras:
- Canción: ${params.artist} — ${params.title}
- Gancho en pantalla: ${params.hookCard || ''}
- Guion del video:
${params.scriptMd.slice(0, 1800)}

VOZ DE MARCA:
${voiceMd.slice(0, 1600)}

REGLAS ESTRICTAS:
- Primera línea del caption debe enganchar antes del "... más".
- Tono humano, cálido, editorial y directo en español. CERO palabras cliché de IA ("descubre", "sumérgete", "revoluciona", "fascinante"), CERO rayas largas (—).
- Máximo 1 a 3 emojis curados (💿, 🌙, ✨, 🎶, 🥁).
- Cierra con una pregunta abierta real para los comentarios.
- Exactamente 3 hashtags relevantes (ej. #musica #indierock #traducciones).
- 3 Stories breves con sugerencia visual, texto corto y sticker interactivo (encuesta, caja de preguntas o link).`;

  const interaction = await ai.interactions.create({
    model: GEMINI_MODEL,
    input: prompt,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        required: ['caption', 'hashtags', 'stories'],
        properties: {
          caption: { type: 'string' },
          hashtags: { type: 'array', items: { type: 'string' } },
          stories: {
            type: 'array',
            items: {
              type: 'object',
              required: ['frame', 'visual', 'text', 'sticker'],
              properties: {
                frame: { type: 'integer' },
                visual: { type: 'string' },
                text: { type: 'string' },
                sticker: { type: 'string' },
              },
            },
          },
        },
      },
    },
  });

  return parseJsonStrict<GeneratedSocialCopy>(extractOutputText(interaction));
}
