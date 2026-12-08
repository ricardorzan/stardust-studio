import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';
import { getContentDir, getGeminiApiKey } from '@/lib/shortsBridge';
import type { ShortSongIdea } from '@/types/shorts';

const GEMINI_MODEL = 'gemini-4-hydrogen';

const DEFAULT_IDEAS: Array<Omit<ShortSongIdea, 'id' | 'createdAt'>> = [
  {
    title: 'Creep',
    artist: 'Radiohead',
    year: 1992,
    hookHint: 'Jonny Greenwood intentó sabotear la canción con los acordes de guitarra.',
  },
  {
    title: 'Nights',
    artist: 'Frank Ocean',
    year: 2016,
    hookHint: 'El cambio de beat ocurre exactamente a la mitad del álbum Blonde.',
  },
  {
    title: 'Dreams',
    artist: 'Fleetwood Mac',
    year: 1977,
    hookHint: 'Stevie Nicks la escribió en 10 minutos mientras la banda se rompía.',
  },
  {
    title: 'The Less I Know The Better',
    artist: 'Tame Impala',
    year: 2015,
    hookHint: 'El bajo icónico en realidad se tocó con una guitarra y un pedal de octava.',
  },
  {
    title: 'Something About Us',
    artist: 'Daft Punk',
    year: 2001,
    hookHint: 'Una confesión íntima escondida dentro de un disco de ciencia ficción.',
  },
  {
    title: 'Feel Good Inc.',
    artist: 'Gorillaz',
    year: 2005,
    hookHint: 'La risa y el bajo nacieron de una sesión improvisada en minutos.',
  },
];

function getIdeasFilePath(): string {
  return path.join(getContentDir(), 'short-ideas.json');
}

function makeIdeaId(title: string, artist: string): string {
  const base = `${artist}-${title}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
  return `${base || 'idea'}-${Date.now().toString(36).slice(-4)}`;
}

function readIdeasFile(): ShortSongIdea[] {
  const filePath = getIdeasFilePath();
  if (!fs.existsSync(filePath)) {
    const now = new Date().toISOString();
    const seeded: ShortSongIdea[] = DEFAULT_IDEAS.map((item, idx) => ({
      ...item,
      id: `seed-${idx + 1}`,
      createdAt: now,
    }));
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(seeded, null, 2), 'utf8');
    return seeded;
  }

  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ShortSongIdea[]) : [];
  } catch {
    return [];
  }
}

function writeIdeasFile(ideas: ShortSongIdea[]): void {
  const filePath = getIdeasFilePath();
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(ideas, null, 2), 'utf8');
}

export function listSongIdeas(): ShortSongIdea[] {
  return readIdeasFile();
}

export function addSongIdea(input: {
  title: string;
  artist: string;
  year?: number;
  coverUrl?: string;
  hookHint?: string;
}): ShortSongIdea[] {
  const title = input.title.trim();
  const artist = input.artist.trim();
  if (!title || !artist) {
    throw new Error('Se requiere título y artista para agregar una idea.');
  }

  const ideas = readIdeasFile();
  const duplicate = ideas.some(
    (i) =>
      i.title.toLowerCase() === title.toLowerCase() &&
      i.artist.toLowerCase() === artist.toLowerCase()
  );
  if (duplicate) {
    return ideas;
  }

  const next: ShortSongIdea = {
    id: makeIdeaId(title, artist),
    title,
    artist,
    year: input.year && Number.isFinite(input.year) ? input.year : undefined,
    coverUrl: input.coverUrl?.trim() || undefined,
    hookHint: input.hookHint?.trim() || undefined,
    createdAt: new Date().toISOString(),
  };

  const updated = [next, ...ideas];
  writeIdeasFile(updated);
  return updated;
}

export function removeSongIdea(id: string): ShortSongIdea[] {
  const ideas = readIdeasFile();
  const updated = ideas.filter((i) => i.id !== id);
  writeIdeasFile(updated);
  return updated;
}

export async function suggestSongIdeasWithAi(count = 4): Promise<ShortSongIdea[]> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error('Falta GEMINI_API_KEY en .env.local.');
  }

  const existing = readIdeasFile();
  const existingNames = existing.map((i) => `${i.artist} - ${i.title}`).join('; ');

  const ai = new GoogleGenAI({ apiKey });
  const prompt = `Eres el curador editorial de @stardustletras (shorts documentales sobre secretos de producción, historias ocultas y letras icónicas de canciones en inglés o español).
Sugiere exactamente ${count} canciones memorables con historias o detalles de producción fascinantes ideales para un Short vertical de 45s.
Evita repetir estas canciones que ya están en la lista: ${existingNames || 'ninguna'}.

Devuelve JSON con un arreglo "ideas", cada una con:
- title: título exacto de la canción
- artist: artista principal
- year: año de lanzamiento (entero)
- hookHint: 1 frase corta en español (máximo 14 palabras) resumiendo el gancho o dato curioso.`;

  const responseSchema = {
    type: 'object',
    required: ['ideas'],
    properties: {
      ideas: {
        type: 'array',
        items: {
          type: 'object',
          required: ['title', 'artist', 'year', 'hookHint'],
          properties: {
            title: { type: 'string' },
            artist: { type: 'string' },
            year: { type: 'integer' },
            hookHint: { type: 'string' },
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

  const resObj = interaction as {
    outputs?: Array<{ text?: string }>;
    text?: string;
  };
  let rawText = '';
  if (Array.isArray(resObj?.outputs)) {
    for (let i = resObj.outputs.length - 1; i >= 0; i--) {
      if (resObj.outputs[i]?.text) {
        rawText = resObj.outputs[i].text!;
        break;
      }
    }
  } else if (typeof resObj?.text === 'string') {
    rawText = resObj.text;
  }

  const parsed = JSON.parse(
    rawText.trim().replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim()
  ) as {
    ideas?: Array<{ title: string; artist: string; year?: number; hookHint?: string }>;
  };

  let current = existing;
  for (const item of parsed.ideas || []) {
    if (item.title && item.artist) {
      current = addSongIdea({
        title: item.title,
        artist: item.artist,
        year: item.year,
        hookHint: item.hookHint,
      });
    }
  }

  return current;
}
