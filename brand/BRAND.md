# BRAND.md — Stardust (`@stardustletras`) · Nocturnal Archive

> **Single Source of Truth** de identidad visual, tipográfica y sonora para todo el ecosistema Stardust:
> - **Stardust Letras** (`stardust-letras/`): Hub de marca, contratos compartidos y *Song Bundles*.
> - **Stardust Studio** (`stardust-studio/`): Plataforma web (`/`, `/studio`, `/learn`) y renderizador 16:9 / 9:16.
> - **FaceLess Shorts** (`faceless-shorts/`): Fábrica de shorts verticales y storytelling musical estilo Vox.
>
> **Regla de sincronización:** Los tokens viven en [`brand/tokens.json`](./tokens.json). Tras editar cualquier valor, ejecuta:
> ```bash
> node brand/sync-brand.mjs
> ```
> Esto regenera automáticamente `stardust-studio/app/brand-tokens.css` y `faceless-shorts/remotion/src/brand.ts`.

---

## 1. Atmósfera, Voz y Posicionamiento

- **Dirección Visual:** **Nocturnal Archive** (*late-night indie / lo-fi editorial*).
- **Personalidad:** Nocturna, íntima, precisa y artesanal. Evitar neones saturados, estética genérica de IA, sombras duras negras y fondos negros puros (`#000000`).
- **Textura de marca:** Cielo nocturno profundo (`#09191E`), campo de estrellas minimalista (`1–2px` en baja opacidad) y grano fílmico sutil (`3–5%` de opacidad).
- **Firma tipográfica bilingüe en video (`@stardustletras`):**
  - Español (interpretación emocional/cultural) arriba en **Bold Italic** (`#F3D37A` o `#F2F6F7`).
  - Inglés original debajo en **Italic** (`#F2F6F7` / `#9BB2B8`).
- **Tono de voz:** Directo, cálido y editorial; sin clichés de hype ni traducciones literales rígidas.

---

## 2. Paleta Oficial (`Nocturnal Archive`)

| Token | HEX / Valor | Rol en Web (`/`, `/studio`, `/learn`) | Rol en Video (`Shorts` & `Remotion`) |
|---|---|---|---|
| `background` | `#09191E` | Fondo principal (`--ground`) | Cielo nocturno profundo |
| `surface` | `#112830` | Paneles, tarjetas, racks (`--ground-dimmer`) | Tarjetas, piano, gráficas, vinilo |
| `surfaceDeep` | `#061216` | Secciones de contraste profundo (`--ground-deep`) | Viñetas y sombreado de disco |
| `border` | `#1E3A44` | Hairlines y bordes de módulos | Líneas divisorias y rejillas |
| `textPrimary` | `#F2F6F7` | Títulos y lectura principal (`--ink`) | Títulos, subtítulos, letras |
| `textSecondary` | `#9BB2B8` | Subtítulos y descripciones | Etiquetas, créditos, notas |
| `textMuted` | `#6E8A91` | Telemetría y estados secundarios | Notas de pie e inactivos |
| `primary` | `#F3D37A` | CTAs primarios, foco activo (`--signal-accent`) | Palabra activa, barra progreso, foco |
| `primaryHover` | `#F7DF9B` | Hover de botones primarios | — |
| `secondary` | `#5AC2B0` | Señal secundaria, badges, *phrasal verbs* | Acordes activos, beat reactive, badges |
| `muted` | `#247B7B` | Gradientes nocturnos y estados inactivos | Sombras de color |
| `danger` | `#E8879F` | Alertas, errores destructivos | Indicadores de contraste |

---

## 3. Sistema Tipográfico Unificado

| Rol | Familia | Pesos | Uso |
|---|---|---|---|
| **Editorial / Canciones** | `Instrument Serif` | `400` (normal + italic) | Nombres de canciones, títulos editoriales y citas |
| **Display / UI** | `Plus Jakarta Sans` | `500 / 600 / 700 / 800` | Encabezados UI, tarjetas y subtítulos |
| **Cuerpo / Lectura** | `Inter` | `400 / 500 / 600` | Párrafos de apoyo, explicaciones de `/learn` |
| **Datos / Telemetría** | `JetBrains Mono` | `400 / 500 / 600 / 700` | BPM, timestamps, códigos gramaticales, metadata |
| **Collage (Vox)** | `Source Serif 4` | `600 / 700 / 900` | Titulares de collage sobre papel/fotos en `vox-shorts` |

---

## 4. Aplicación por Superficie

1. **Landing (`stardust-studio/`):** Cielo nocturno `#09191E` con campo estelar sutil, wordmark `STARDUST` entrelazado con el brazo de tornamesa iluminado sobre fondo oscuro, secciones técnicas en `#061216` y `#112830` con acentos en oro estelar (`#F3D37A`) y teal (`#5AC2B0`).
2. **Studio (`/studio`):** Consola 60 FPS con el preset por defecto **`stardust-nocturnal`** (`#09191E → #112830 → #1A484E`), acento `#F3D37A`, orden `spanish-top`, polvo estelar activo y exportación 16:9 / 9:16.
3. **Learn (`/learn`):** Estudio lingüístico con categorías diferenciadas sin romper la armonía nocturna:
   - `conditional` / `modal` → acento dorado estelar (`#F3D37A`)
   - `phrasal_verb` / `idiom` → acento teal señal (`#5AC2B0`)
   - `verb_past` / `verb_irregular` / `verb_to_be` / `slang_contraction` → trazos claros de alta legibilidad (`#F2F6F7` / `#9BB2B8`)
4. **Shorts (`faceless-shorts/`):** Lienzo vertical `1080×1920`, `30 fps`, `<AlbumVinylCover />`, `SAFE_PIVOT = { x: 490, y: 680 }`, `IG_SAFE` respetado y compuerta `--verify-mp4` antes de publicar.
