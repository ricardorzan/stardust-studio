# vox-8-chamber-of-reflection — "Chamber of Reflection" (Mac DeMarco)

- **Formato:** Documental Nocturno estilo Vox (`make-vox` refactorizado + `remotion/src/lib/collage.tsx` + `brand.md §9`)
- **Idioma:** Español · **Voz fija:** `hpp4J3VqNfWAUOO0d1Us` (`eleven_multilingual_v2`, reutilizada sin regenerar)
- **Palabras VO:** 129 palabras (~64.0s incluyendo los dos *swells* musicales de la canción)
- **Lienzo y cámara:** Tablero abierto `1080×1920` con pivote natural `(540, 960)`, viaje de cámara (`zoom` `1.00–1.34`, desplazamientos `80–240px`) y paralaje multi-plano (`depth` `-0.04` a `0.12`). Subtítulos en `y = 1280` (suprimidos durante Swell #2).
- **Metadatos verificados:** Álbum *Salad Days* (2014) · Track 09 · `03:51` · `131 BPM` · Melodía basada en *"The Word II"* (1975) de Shigeo Sekito (*Special Sound Series, Vol. 2: The Word*) · Título tomado de la *Cámara de Reflexión* masónica.

---

## Guion completo (reutilizado intacto)

> El título de la canción más famosa de Mac DeMarco es en realidad un cuarto oscuro de la masonería.
>
> **[swell #1 ~2.5s: melodía hipnótica de sintetizador inicial de "Chamber of Reflection", song 6.80–9.30s]**
>
> En la masonería existe la Cámara de Reflexión: una habitación pequeña y sin luz donde el iniciado se encierra a solas para meditar sobre su propia vida antes de renacer en otra etapa.
>
> Pero el secreto musical viene de otro mundo. Esa melodía hipnótica que hizo famoso a Salad Days en 2014 está tomada casi intacta de The Word II, un tema instrumental japonés grabado en 1975 por el organista Shigeo Sekito.
>
> Mac la ralentizó con sintetizador desafinado en cinta hasta volverla un trance solitario, y sobre ella escribió exactamente ese encierro. Escucha el verso.
>
> **[swell #2 ~5.0s: verso alineado por Scribe "Getting ready for the day / you're born again", song 41.18–46.18s]**
>
> Un cuarto masónico, un órgano japonés de 1975 y el himno definitivo de la soledad.

---

## Inventario de capas (`media/projects/vox-8-chamber-of-reflection/layers/`)

1. `[REAL]` `cover.jpg` — Portada oficial de *Salad Days* (Mac DeMarco, 2014, 1000×1000).
2. `[REAL]` `mac_demarco.jpg` — Fotografía real en vivo de Mac DeMarco (Wikimedia Commons, CC BY 2.0, 1117×1285).
3. `[REAL]` `sekito_cover.jpg` — Portada oficial de *Special Sound Series, Vol. 2: The Word* (Shigeo Sekito, 1975, iTunes 1000×1000).
4. `[REAL]` `masonic_engraving.jpg` — Grabado histórico de tablero masónico (1850–1900, Wikimedia Commons, dominio público, 1117×758).
5. `[AI]` `dark_chamber.png` — Vela solitaria en cuarto nocturno oscuro (4:3, sin texto).
6. `[AI]` `japanese_organ.png` — Órgano electrónico vintage de doble teclado (4:3, sin texto).
7. `[AI]` `lofi_synth_tape.png` — Grabadora de cinta analógica de carrete abierto (4:3, sin texto).
8. `[SVG]` `SketchArrow` — Flechas y rutas punteadas dibujadas en vivo en TSX.

---

## Disección de escenas (CollageBoard abierto + paralaje real)

### Escena 1 — Gancho + Swell #1 (`f0–274`, `0.00–9.13s`)
- **Cámara:** `(540, 960, z=1.00)` → empuje suave a `(500, 790, z=1.16)` durante Swell #1.
- **Capas:**
  - Frame 0 compuesto: `<AlbumVinylCover />` (`[REAL] cover.jpg`, `depth=0.08`) + `[REAL] masonic_engraving.jpg` (`ArchivalPhoto`, `depth=0.01`) + `<SerifStatement backing>` `"Chamber of Reflection"`.
  - `f67` ("Mac DeMarco"): `ArchivalPhoto` `[REAL] mac_demarco.jpg` (`enter="slide-l"`, `depth=0.12`).
  - `f121` ("cuarto oscuro"): `ArchivalPhoto` `[AI] dark_chamber.png` (`enter="place"`, `depth=0.11`).
  - `f154` ("masonería"): `RubberStamp` `"MASONERÍA"` + `[SVG] SketchArrow` conectando portada y grabado.
  - `f192–267` (Swell #1): `LabelChip` `"♪ Sintetizador inicial"` (`kicker="SWELL #1 · 00:06"`).

### Escena 2 — La Cámara de Reflexión Masónica (`f270–646`, `9.00–21.53s`)
- **Cámara:** paneo a `(550, 820, z=1.05)` → acercamiento a `(485, 760, z=1.24)` en `"meditar"` → asentamiento `(515, 790, z=1.12)` en `"renacer"`.
- **Capas:**
  - `f270`: `ArchivalPhoto` `[REAL] masonic_engraving.jpg` (`w=800`, `depth=-0.02`, sepia).
  - `f314`: `ArchivalPhoto` `[AI] dark_chamber.png` (`w=540`, `depth=0.10`, `enter="slide-r"`).
  - `f405` ("sin luz"): `LabelChip` `"Habitación pequeña y sin luz"`.
  - `f465` ("se encierra a solas"): `[SVG] SketchArrow` señalando la vela.
  - `f503` ("meditar"): `LabelChip` `"Meditar sobre su propia vida"`.
  - `f574` ("renacer"): `<SerifStatement backing>` `"Antes de renacer"`.

### Escena 3 — El Secreto Japonés de 1975 (`f642–1192`, `21.40–39.73s`)
- **Cámara:** paneo derecho `(600, 840, z=1.04)` → empuje hacia *Salad Days* `(415, 730, z=1.20)` → recorrido hacia Shigeo Sekito `(610, 770, z=1.22)` → apertura `(520, 820, z=1.05)`.
- **Capas:**
  - `f642`: `ArchivalPhoto` `[AI] japanese_organ.png` (`w=740`, `depth=0.01`) + `LabelChip` `"Otro mundo musical"`.
  - `f806` ("Salad Days"): `ArchivalPhoto` `[REAL] cover.jpg` (`w=350`, `depth=0.07`, `enter="slide-l"`).
  - `f937` ("The Word II"): `ArchivalPhoto` `[REAL] sekito_cover.jpg` (`w=410`, `depth=0.12`, `enter="place"`) + `[SVG] SketchArrow` punteada `1975 → 2014`.
  - `f1043` ("1975"): `RubberStamp` `"1975"`.
  - `f1126` ("Shigeo Sekito"): `<SerifStatement backing>` `"The Word II · Shigeo Sekito"`.

### Escena 4 — Trance en Cinta Lo-Fi (`f1188–1523`, `39.60–50.77s`)
- **Cámara:** `(515, 810, z=1.05)` → empuje a los carretes `(575, 740, z=1.26)` en `"cinta"` → apertura `(500, 815, z=1.10)`.
- **Capas:**
  - `f1188`: `ArchivalPhoto` `[AI] lofi_synth_tape.png` (`w=760`, `depth=0.03`).
  - `f1207` ("ralentizó"): `LabelChip` `"01 · Ralentizó la melodía"`.
  - `f1232` ("sintetizador"): `ArchivalPhoto` `[REAL] mac_demarco.jpg` (`w=310`, `depth=0.11`, `enter="slide-l"`).
  - `f1278` ("cinta"): `LabelChip` `"02 · Sintetizador desafinado"`.
  - `f1324` ("trance"): `[SVG] SketchArrow` de Mac hacia la cinta.
  - `f1440` ("encierro"): `<SerifStatement backing>` `"Un trance solitario"`.
  - `f1476` ("Escucha el verso"): `LabelChip` `"Escucha el verso →"`.

### Escena 5 — Swell #2: Letra Cinética Sincronizada (`f1522–1673`, `50.73–55.77s`)
- **Subtítulos VO:** suprimidos para que la tipografía cantada domine la pantalla.
- **Cámara:** empuje íntimo `(520, 830, z=1.06)` → `(505, 790, z=1.24)` en `"born again"`.
- **Capas:**
  - Fondo tenue `[AI] dark_chamber.png` (`depth=-0.04`) + `[REAL] masonic_engraving.jpg` en esquina superior derecha (`depth=0.05`).
  - Tipografía cantada palabra por palabra desde `lyrics.gen.ts` (`SWELL2_WORDS`, alineación Scribe con `0.28s` de *lead-in*, cero palabras fuera de `[41.18, 46.18]`), subrayado orgánico en `"born again"` y código de tiempo honesto (`00:41 → 00:46`).

### Escena 6 — Tríada Final + Loop Cinético (`f1670–1920`, `55.67–64.00s`)
- **Sin clonar Escena 1:** reúne los tres motivos (`dark_chamber.png`, `sekito_cover.jpg`, `<AlbumVinylCover />` de *Salad Days*) + `<SerifStatement backing>` `"El himno de la soledad"`, y en los últimos 42 frames (`f1878–1919`) despeja los laterales y retorna la cámara a `(540, 960, z=1.00)` con continuidad visual directa hacia Frame 0.
