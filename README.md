# ✨ Stardust Studio

> **Plataforma local unificada para `@stardustletras`: Landing de marca, Studio de Lyric Videos (16:9 / 9:16), Fábrica & Editor Visual en Vivo de FaceLess Shorts y Estudio Lingüístico Bilingüe EN/ES (`/learn`).**

---

## 🌟 Superficies de la Plataforma

| Ruta | Propósito | Motor / Stack |
|---|---|---|
| `/` | Landing oficial de **Stardust** (Nocturnal Archive) con acceso a todas las herramientas | Next.js 16 + Tailwind v4 |
| `/studio` | Editor simple de **Lyric Videos** (`16:9` y `9:16`) con Genius, traducción Gemini, tap-sync, beat detection y selector `30 / 60 FPS` | `@remotion/player` + Remotion `4.0.538` |
| `/shorts` | **FaceLess Shorts Studio**: biblioteca (`Vox`, `TSX`, `AI`), guion con Gemini, monitor `9:16` en vivo, 3 presets editables, Motion Graphics v2, safe zones centradas (TikTok / Reels / YT Shorts) y mezcla ElevenLabs + SFX + cama musical | Remotion `4.0.538` + `@remotion/transitions` + `pipeline/` Python |
| `/learn` | Estudio interactivo de inglés/español con análisis morfosintáctico local (`compromise`), filtros gramaticales y reproducción sincronizada | NLP local + Audio sync |

---

## ⚙️ Arranque en 3 Pasos

1. **Instalar dependencias (Node 20+ y Python 3.10+ con `ffmpeg`/`ffprobe` en PATH):**
   ```bash
   npm install
   ```
2. **Configurar credenciales en `.env.local`** (toma como base `.env.example`):
   ```env
   GEMINI_API_KEY=...
   ELEVENLABS_API_KEY=...
   GENIUS_ACCESS_TOKEN=...
   # FAL_KEY=... (opcional, solo para ai-shorts)
   ```
3. **Iniciar la plataforma completa:**
   ```bash
   npm run dev
   ```
   Abre [http://localhost:3000](http://localhost:3000).

---

## 🛠️ Scripts Disponibles

- `npm run dev`: Inicia toda la plataforma local en `http://localhost:3000`.
- `npm run build` / `npm run start`: Compila y ejecuta en modo producción.
- `npm run lint`: Ejecuta ESLint.
- `npm run brand:sync`: Sincroniza `brand/tokens.json` hacia `app/brand-tokens.css` y `remotion/brand.ts`.
- `npm run brand:check`: Verifica que CSS y Remotion coincidan con `brand/tokens.json`.
- `npm run remotion:studio`: Abre Remotion Studio apuntando a `remotion/index.ts`.
- `npm run render:landscape` / `npm run render:portrait`: Renders directos de lyric videos vía Remotion CLI.

---

## 📁 Estructura Unificada

```text
stardust-studio/
├── app/                   # Rutas Next.js (/, /studio, /shorts, /learn, /api/*)
├── brand/                 # Single Source of Truth (tokens.json, BRAND.md, sync-brand.mjs)
├── components/            # UI construida sobre @ui-sdk/react y Nocturnal Archive
├── content/               # Proyectos y librería compartida
│   ├── vox-shorts/        # vox-1 .. vox-13 + DESIGN.md
│   ├── shorts/            # short-1 .. short-13
│   ├── ai-shorts/         # blue-man + IDEAS.md
│   └── media/             # library/{sfx,music,logos} + projects/vox-2..13
├── lib/                   # Lógica de negocio (shortsBridge, shortsAi, renderManager, learnAnalyzer...)
├── pipeline/              # Herramientas Python (yt_download, gen_image, gen_voice, mix_sfx, mix_music...)
├── remotion/              # Motor único Remotion 4.0.538 (React 19)
│   ├── SpotifyLyricsComposition.tsx
│   ├── shorts/            # Motor Motion Graphics v2 (safeZones, presets, motion, scenes, StardustShort)
│   └── legacy-shots/      # Archivo preservado de composiciones artesanales previas
├── songs/                 # Esquema compartido de Song Bundles (manifest.schema.json)
└── types/                 # Contratos TypeScript
```

---

## 🧰 Stack Principal

- **Web & UI:** Next.js `16.5.1` (App Router, Turbopack), React `19.3.0`, Tailwind CSS v4, `@ui-sdk/react`, Lucide React.
- **Video & Motion Graphics:** Remotion `4.0.538` (`@remotion/player`, `@remotion/transitions`, `@remotion/paths`, `@remotion/shapes`, `@remotion/noise`, `@remotion/cli`).
- **IA & Audio Pipeline:** Google Gemini (`@google/genai`), ElevenLabs (TTS word-timestamps + SFX + beds), FFmpeg, `bin/yt-dlp.exe`.
