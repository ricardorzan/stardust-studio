# Brand — Identidad visual y guía de estilo del canal

> Contrato de estilo para cada short que produce este repositorio. Las skills (`make-short`,
> `vidtsx-2d-generator`, `suggest-sfx`, `make-vox`) leen este archivo para que todos los videos se
> reconozcan al instante como `@stardustletras`. **La fuente única de verdad compartida con
> `stardust-studio` vive en `../stardust-letras/brand/tokens.json` y `../stardust-letras/brand/BRAND.md`;
> cualquier cambio debe editarse allá y aplicarse con `node ../stardust-letras/brand/sync-brand.mjs`
> para regenerar `remotion/src/brand.ts` y `stardust-studio/app/brand-tokens.css`.**

## 1. Identidad, idioma y voz

- **Idioma y mercado:** **Español** (formato explicativo con motion graphics limpios).
- **Atmósfera:** **Nocturna, íntima y editorial** (*late-night indie / lo-fi*). Evitar neones
  saturados y evitar fondos negros puros (`#000000`).
- **Textura sutil:** Grano suave (*film grain* al **3–5%** de opacidad) y un campo de estrellas
  minimalista (estático o con parpadeo muy lento) en el fondo para conectar con la identidad de
  marca.
- **Composición:** Mucho espacio negativo arriba y abajo (respetando zonas seguras de
  Shorts/Reels/TikTok) para mantener la sensación de calma del cielo nocturno.
- **Voz y tono:** Directo, íntimo y claro, sin relleno ni clichés de hype. Evitar rayas largas
  (`—`) en textos en pantalla.
- **Voz fija (ElevenLabs):** Voice ID `hpp4J3VqNfWAUOO0d1Us`, modelo `eleven_multilingual_v2`
  (configurado como default en `tools/gen_voice.py`). El pipeline cachea por `(index, text-hash)`
  para no regenerar ni re-cobrar líneas sin cambios ante correcciones menores.

## 2. Paleta de colores base (HEX exacto)

Usa nombres de tokens estándar en todo el código de Remotion (`remotion/src/brand.ts`):

| Token | HEX | Rol en los shorts |
|---|---|---|
| `background` | `#09191E` | Fondo principal (cielo nocturno profundo). |
| `surface` | `#112830` | Tarjetas, contenedores de letras, piano y gráficas. |
| `border` | `#1E3A44` | Líneas divisorias, bordes de tarjetas y rejillas sutiles. |
| `textPrimary` | `#F2F6F7` | Títulos, subtítulos principales y letras destacadas. |
| `textSecondary` | `#9BB2B8` | Etiquetas, créditos, notas de pie y texto de apoyo. |
| `primary` | `#F3D37A` | Acento principal (palabras clave, barra de progreso, foco). |
| `secondary` | `#5AC2B0` | Acento secundario (acordes activos, datos secundarios, badges). |
| `muted` | `#247B7B` | Sombras de color, estados inactivos o resaltados suaves. |

**Gradiente nocturno sutil:** `#09191E → #112830 → #247B7B` para fondos con profundidad suave, y
`#F3D37A → #5AC2B0` para líneas de progreso o acentos puntuales.

## 3. Tipografía

| Rol | Fuente | Pesos | Uso |
|---|---|---|---|
| **Editorial / Títulos destacados** | **Instrument Serif** (`FONT_SERIF`) | 400 | Títulos con personalidad, letras destacadas, citas |
| **Display / Sans geométrica** | **Plus Jakarta Sans** (`FONT_DISPLAY`) | 500 / 600 / 700 | Encabezados limpios, subtítulos principales |
| **Cuerpo / UI** | **Inter** (`FONT_BODY`) | 400 / 500 / 600 | Etiquetas, notas de pie, texto de apoyo |
| **Datos / Acordes / Timestamps** | **JetBrains Mono** (`FONT_MONO`) | 400 / 500 / 700 | Acordes, timestamps, código, métricas |

Todas se cargan desde `@remotion/google-fonts` (ver `remotion/src/fonts.ts`).

## 4. Forma, textura y profundidad

- **Radios:** ~14–16px (tarjetas/paneles), 10px (ventanas/contenedores de datos), píldoras
  completamente redondeadas (`999`).
- **Profundidad:** Bordes finos de `1px solid #1E3A44` (`border`) y sombras suaves teñidas con
  `#09191E` / `#247B7B` (`0 10px 36px rgba(9, 25, 30, 0.45)`).
- **Textura de fondo:** Overlay de grano fílmico al `0.03–0.05` de opacidad + campo de estrellas
  minimalista (`1–2px`, baja opacidad, parpadeo muy lento o estático).
- **Evitar:** Sombras duras desplazadas (`4px 4px 0 #000`), bordes negros gruesos, neones
  saturados o estética caricaturesca.

## 5. Lenguaje de movimiento — orgánico y nocturno

- **Entradas:** `fade + slide corto` (`opacity 0→1` y `translateY 10–20px→0`) sincronizadas con la
  voz, usando easing orgánico (`EASINGS.easeOut` / `EASINGS.easeInOut`). Sin rebotes exagerados.
- **Salidas:** `fade + slide` corto, ligeramente más rápido que la entrada.
- **Énfasis:** Resaltado suave en `primary` (`#F3D37A`) o `secondary` (`#5AC2B0`); escala máxima
  `1.03–1.05`.
- **Stagger:** 3–4 frames entre elementos de una lista o versos.

## 6. Especificaciones de entrega y Zonas Seguras (Safe Zones)

- **Lienzo:** `1080×1920` (vertical), **30 fps**, ~38–42s.
- **Zonas seguras (estándar estricto centro-alto):**
  `SAFE = { top: 150, bottom: 500, right: 160, left: 60 }`.
  - Mantener **todas las gráficas, tarjetas y subtítulos** fuera de los `500px` inferiores
    (`y >= 1420`, que cubre el ~20–26% inferior tapado por descripción/handle en Shorts, Reels y
    TikTok) y fuera de los `160px` derechos (botones de like/comentarios/compartir).
  - **Subtítulos (`Captions`):** centrados por defecto en **`y = 1280`** (rango `1260–1320`,
    centro-alto), con `left: 60` y `right: 160`, texto `#F2F6F7` y palabra activa en `primary`
    (`#F3D37A`).
- **Frame 0 es el thumbnail:** compuesto desde el primer frame, sin fade desde negro.

## 7. Diseño sonoro — SFX

Misma energía que el movimiento: **íntimo, orgánico y nunca por encima de la voz.**

| Función | Sonido | Trabajo | Sub-tipos recomendados |
|---|---|---|---|
| **Movimiento** | whoosh | transición suave entre ideas | `whoosh-soft`, `whoosh-wind` |
| **Tensión** | riser | anticipar un cambio o acorde | `riser-soft` |
| **Énfasis** | impact / pop | aterrizar un concepto clave | `impact-soft`, `impact-deep-soft`, `pop-reveal` |
| **Detalle** | click | micro-interacción limpia | `ui-click-soft`, `ui-toggle-on` |

- **Siempre debajo de la voz.** Silencio intencional como parte de la mezcla.
- **Sincronización exacta:** usar tiempos reales de palabra/frame de `beats.json`.
- **Biblioteca compartida:** `media/library/sfx/` (`catalog.json` + `clips/`). Reutilizar antes de
  generar nuevos clips con ElevenLabs Sound Effects API.

## 8. Reglas editoriales y de ritmo (obligatorias por video)

Estas 5 reglas aplican a **cada short** sin excepción:

1. **Edita el guion antes de renderizar (gate obligatorio):**
   - Longitud objetivo: **110–150 palabras (~45–55 segundos)**.
   - Antes de generar voz en ElevenLabs o animar en Remotion, entregar `script.md` para que el
     usuario lo lea en voz alta y apruebe/acorte frases que cuesten leer o suenen robóticas.
2. **Gancho inmediato (0–2 segundos):**
   - Prohibidos saludos, intros y logos.
   - Arrancar directo con una afirmación contraintuitiva, un error común o una pregunta directa,
     acompañada de movimiento y composición completa desde el **frame 0**.
3. **Ritmo guiado por la voz (`vo.gen.ts` primero):**
   - Generar siempre `vo.gen.ts` con `tools/gen_voice.py --emit-ts ...` **antes** de afinar la
     animación en TSX.
   - Sincronizar entradas, resaltados y cambios visuales con los timestamps exactos de cada palabra.
4. **Regla de los 3 segundos:**
   - Ninguna pantalla puede quedarse estática más de **3 segundos**.
   - Alternar zooms sutiles, resaltados de texto, apariciones de elementos o cambios de escena en
     `beats.json`.
5. **Capas de audio (SFX + música):**
   - Nunca entregar solo voz seca. Usar `/suggest-sfx` + `tools/mix_sfx.py` + `tools/mix_music.py`
     para añadir clics suaves, *whooshes* en transiciones y una pista de fondo baja desde
     `media/library/music/`.

## 9. Principios visuales para shorts musicales (animación artesanal, cero plantillas)

1. **Usar siempre el vinilo (`<AlbumVinylCover />`):**
   - Todo short sobre una canción o álbum debe mostrar la portada **dentro del vinilo**
     (`remotion/src/lib/vinyl.tsx`: carátula + disco girando), con la portada en
     `media/projects/<proj>/layers/cover.jpg`.
   - **Ninguna imagen puede ocupar el 100% del encuadre** (ni portada, ni foto, ni capa): siempre
     debe verse papel/tablero alrededor y la portada nunca va a pantalla completa.

2. **Animación a medida por metáfora (prohibido usar plantillas de escena):**
   - **Cada escena se diseña desde cero dentro del `.tsx` del video** para ilustrar físicamente lo
     que dice la narración en ese momento (ej. si habla de partir un álbum en dos, dividir
     físicamente el lienzo o el vinilo; si habla de una habitación oscura, animar la puerta y el
     haz de luz; si habla de un sample de otra época, transformar o trasladar el objeto sonoro).
   - Prohibido reutilizar plantillas completas de diapositiva, encabezados fijos idénticos o
     reproductores clonados entre videos: el contexto narrativo manda sobre la estructura.

3. **Guardrails físicos de zona segura y cámara (solo seguridad, cero layout fijo):**
   - Mantener todo contenido clave dentro de `SAFE = { top: 150, bottom: 500, left: 60, right: 160 }`
     y encima de los subtítulos (`y = 1280`, evitar invadir `y >= 1215` o `x > 920`).
   - `CollageBoard` debe usar como pivote el **centro del área segura (`pivot={SAFE_PIVOT}`,
     `{ x: 490, y: 680 }`)** para que el zoom nunca empuje elementos hacia la izquierda.
   - Límites de cámara por escena: **`zoom` en `[1.00, 1.025]`**, **`camX` en `490 ± 4px`** y
     **`camY` en `680 ± 12px`**. El flotado en reposo (*idle drift*) de fotos/objetos debe ser
     vertical suave (`driftX = 0`, `driftY = Math.sin(f * 0.024) * 3`, máx. `±3px`).

4. **Ritmo vivo y progreso honesto:**
   - Ninguna pantalla puede permanecer sin micro-eventos visuales por más de **3.0 segundos**;
     prohibido dejar cues huérfanos en `CUE`.
   - Si una escena incluye una barra de progreso o *playhead* dibujado a medida, debe avanzar de
     forma estrictamente monótona con `interpolate(..., CLAMP)` sincronizada a los segundos reales
     del audio — **prohibido usar operador módulo (`%`)**.
   - Cerrar regresando limpiamente al estado visual del frame 0 para un loop continuo.

5. **Tipografía cinética cantada guiada por audio real (`lyrics.gen.ts` + compuerta `--verify-mp4`):**
   - **Prohibido hardcodear frames estimados** para letras cantadas dentro de escenas de *swell* o coro.
   - Todo *swell* con tipografía palabra por palabra debe alinearse directamente contra `song.mp3`
     mediante `python tools/align_song_lyrics.py --emit-ts` (`--out-ts remotion/src/shots/<proj>/lyrics.gen.ts`),
     con al menos `0.25s` de *lead-in* antes de la primera palabra y **cero palabras en pantalla que
     queden fuera de `[songStart, songEnd]`**.
   - Cada activación en TSX debe calcularse desde tiempo global real:
     `(swellStartSec + word.relStart) * fps`.
   - Antes de dar por terminado cualquier short musical, ejecutar la compuerta acústica post-mezcla
     `python tools/align_song_lyrics.py --verify-mp4 ... --max-drift 0.12` directamente sobre el MP4 final.

6. **Compuerta de aprobación de QA (regla dura):** tras generar los frames de QA (`node scripts/frames.mjs ...`), MOSTRAR los PNG al usuario y ESPERAR su aprobación explícita antes de generar voz (`gen_voice.py`) y antes de cualquier render completo (`render-all.mjs`). Sin aprobación, no se avanza.

7. **Canción:** siempre con `python tools/yt_download.py <id|url> --mode audio --audio-format mp3 --project <proj> --name song` (resultado: `media/projects/<proj>/song.mp3`); no pedirla al usuario.

8. **Tarjetas en pantalla (`On-Screen Cards` · integración con `instagram-agent-skill`):**
   - El texto en pantalla es un **guion independiente** de los subtítulos hablados (`ig-reel`):
     máximo **6 palabras por tarjeta**, en mayúsculas editoriales y legible sin audio.
   - La **tarjeta de gancho (`from={0}`)** debe ser visible desde el **frame 0** (`opacity: 1`)
     coincidiendo con el campo `On screen:` de `~/.claude/instagram/plan.md`.
   - Usar `<OnScreenCard />` o `<OnScreenTrack />` (`remotion/src/lib/onscreen.tsx`), que fija
     automáticamente la zona segura compartida `IG_SAFE` (`x: 60..850`, `y: 230..1215`: debajo
     de la barra superior de IG, arriba de los subtítulos en `y = 1280` y dejando libres los
     `230px` derechos del carril de iconos de Instagram).
