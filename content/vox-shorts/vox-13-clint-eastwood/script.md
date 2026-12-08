# vox-13-clint-eastwood — "Clint Eastwood" (Gorillaz)

- **Instagram Plan ID:** `REEL-013` (TUE Dec 8 · `plan.md`) · **Pillar:** `Datos Curiosos / Producción` (Proof) · **Formula:** `#18 Cold Open Demo` + Named-Song Technical Origin
- **Anti-repeat:** Verificado contra `~/.claude/instagram/log.md` (`REEL-001`–`REEL-007`) y `vox-8`–`vox-12`.
- **Formato:** Vox artesanal (`make-vox` + `brand.md §9`), 1080×1920 @30, ~51–53s (<60s por `voice.md`). Cero plantillas; `<AlbumVinylCover />` + `<OnScreenTrack />` obligatorios.
- **Idioma:** Español (bilingüe EN/ES en el swell) · **Voz fija:** `hpp4J3VqNfWAUOO0d1Us` (`eleven_multilingual_v2`)
- **Palabras VO:** 113 (~42–48s, `beats.py --wpm 140` OK · loop `"de fábrica"` → `"de fábrica"`) + 1 swell musical (~7s)
- **Estado:** 🛑 **GATE 1 DE GUION** — pendiente de tu lectura en voz alta. No se ha descargado canción ni generado capas, TSX ni voz.
- **Datos verificados:** *Clint Eastwood* · Gorillaz (álbum debut *Gorillaz*, 2001, con Del the Funky Homosapien) · el ritmo y bajo base es literalmente el preset de fábrica **"Rock 1"** de una **Suzuki Omnichord** (línea de arpa electrónica lanzada por Suzuki en 1981, usada por Damon Albarn en el modelo OM-300) · Damon sumó encima una melódica, acordes oscuros y el rap de Del.

---

## On-Screen Cards (`<OnScreenTrack />` · `IG_SAFE`: `x 60..850`, `y 230..1215`, ≤ 6 palabras)

| Cue | Variante | Kicker | Texto en pantalla | Duración |
| --- | --- | --- | --- | --- |
| **Frame 0** (`0.0s`) | `hook` | `GORILLAZ · 2001` | `ERA UN PRESET DE FÁBRICA` | ~3.0s (`90f`) |
| **Escena 2** (`~4.5s`) | `beat` | `INSTRUMENTO DE 1981` | `SUZUKI OMNICHORD` | ~2.8s (`84f`) |
| **Escena 3** (`~12.0s`) | `beat` | `UN SOLO BOTÓN` | `PRESET: ROCK 1` | ~3.2s (`96f`) |
| **Escena 4** (`~24.0s`) | `beat` | `LAS CAPAS ENCIMA` | `PRESET + MELÓDICA + RAP` | ~3.0s (`90f`) |

---

## Guion completo (leer en voz alta)

> *Clint Eastwood* usa un preset de fábrica.
>
> Es 2001. Damon Albarn prepara el debut de Gorillaz con un instrumento raro de los 80: una Suzuki Omnichord.
>
> No programó la batería desde cero. Solo presionó un botón llamado *Rock 1*.
>
> Ese ritmo que millones reconocen al instante venía grabado de fábrica para tocarlo en casa.
>
> Encima de ese botón, Damon sumó una melódica sombría, acordes oscuros y las rimas de Del the Funky Homosapien.
>
> Escucha cómo un preset de 1981 se vuelve un clásico de Gorillaz.
>
> **[SWELL ~7s: `"I ain't happy, I'm feeling glad / I got sunshine in a bag"` — alinear contra `song.mp3` con `align_song_lyrics.py`, tipografía bilingüe: español interpretado arriba + inglés original abajo]**
>
> Producir no es inventar cada sonido. Es escuchar un clásico en un botón de fábrica.

---

## Capas previstas (`media/projects/vox-13-clint-eastwood/`)

1. `song.mp3` — descargada con `python tools/yt_download.py <id|url> --mode audio --audio-format mp3 --project vox-13-clint-eastwood --name song`.
2. `layers/cover.jpg` — portada oficial del álbum *Gorillaz* (2001), dentro de `<AlbumVinylCover />` (vinilo girando; nunca a pantalla completa).
3. `layers/omnichord_cutout.png` — cutout (`cutout.py` con `rembg`): sintetizador/arpa electrónica retro estilo Suzuki Omnichord beige/crema de los 80 con placa táctil plateada y botones de colores apagados (isolated on white, NO text).
4. `layers/melodica_studio.png` — foto 35mm nocturna: melódica vintage y mezcladora analógica sobre mesa de estudio en penumbra cálida (NO text).
5. `layers/drum_machine_desk.png` — foto 35mm nocturna: escritorio de productor con samplers, cables y cintas en luz ámbar/teal (NO text).

---

## Escenas (metáfora a medida: **el panel táctil `ROCK 1` que enciende capas una por una hasta armar el clásico**, `SAFE_PIVOT`, zoom `1.00–1.025`)

1. **Gancho (0–3.2s):** `<OnScreenCard />` en **Frame 0** (`ERA UN PRESET DE FÁBRICA`, kicker `GORILLAZ · 2001`) + `<AlbumVinylCover />` (*Gorillaz* 2001) + secuenciador SVG de 8 pasos encendiendo el patrón rítmico hipnótico (`168 BPM` half-time).
2. **Suzuki Omnichord 1981 (3.2–12.0s):** `omnichord_cutout.png` aterriza en el tablero con rebote suave; flecha SVG (`SketchArrow`) señala la placa táctil; tarjeta `SUZUKI OMNICHORD`.
3. **El botón `ROCK 1` (12.0–24.0s):** botón físico SVG **`[ ROCK 1 ]`** se presiona con destello LED ámbar (`COLORS.primary`); al hundirse, se enciende el loop de batería/bajo paso a paso sobre `drum_machine_desk.png` mientras aparece la tarjeta `PRESET: ROCK 1`.
4. **Capas sobre el preset (24.0–36.0s):** sobre `melodica_studio.png`, un apilador vertical de **4 pistas de consola SVG** se va encendiendo al compás de las palabras exactas: `01 · ROCK 1 (PRESET)` → `02 · MELÓDICA` → `03 · ACORDES OSCUROS` → `04 · DEL (RAP)`, con tarjeta `PRESET + MELÓDICA + RAP`.
5. **Swell bilingüe (36.0–44.5s):** silencio de VO; entra `song.mp3` sincronizado con `lyrics.gen.ts` (`align_song_lyrics.py`, lead-in ≥0.25s). Las 4 pistas pulsan al unísono debajo mientras arriba corre el coro palabra por palabra: **español interpretado (Bold Italic)** arriba + **inglés original (Italic)** abajo.
6. **Cierre y loop limpio (44.5–52.0s):** las 4 pistas se repliegan al botón `ROCK 1` y regresa exacto al Frame 0 (`"de fábrica"` enlaza con el gancho).

---

## Siguiente paso (🛑 GATE 1 — bloqueado por ti)

1. Lee el guion en voz alta y dime si apruebas o quieres ajustar alguna frase o tarjeta en pantalla.
2. Con tu OK paso a Stage 2–4: descargo `song.mp3` (`yt_download.py`) + portada oficial de *Gorillaz* + capas → `Vox13ClintEastwood.tsx` → te muestro los **frames de QA** (Gate 2) antes de generar voz o render final.
