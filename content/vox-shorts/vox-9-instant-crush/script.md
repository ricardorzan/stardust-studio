# vox-9-instant-crush — "Instant Crush" (Daft Punk ft. Julian Casablancas)

- **Formato:** Documental Nocturno artesanal estilo Vox (`make-vox` + `brand.md §9`, cero plantillas compartidas; único prop reutilizado: `<AlbumVinylCover />` de `remotion/src/lib/vinyl.tsx`)
- **Idioma:** Español · **Voz fija:** `hpp4J3VqNfWAUOO0d1Us` (`eleven_multilingual_v2`)
- **Palabras VO:** 112 palabras (~50–54s incluyendo los dos *swells* musicales de la canción)
- **Zonas seguras y cámara:** `SAFE = { top: 150, bottom: 500, right: 160, left: 60 }` · `CollageBoard` con `pivot={SAFE_PIVOT}` (`{ x: 490, y: 680 }`) · `driftX = 0` · Subtítulos en `y = 1280`
- **Metadatos verificados:** Álbum *Random Access Memories* (2013) · Track 05 · `05:37` · `110 BPM` · Tonalidad `Bbm` · Demo instrumental original guardada desde **2010** (época de *Tron: Legacy*) · Voz de Julian Casablancas (The Strokes) procesada deliberadamente con **vocoder**

---

## Guion completo (para leer en voz alta antes de generar audio)

> Instant Crush nació de una demo instrumental que Daft Punk tuvo guardada durante años antes de enseñársela al vocalista de The Strokes.
>
> **[swell #1 ~2.6s: pulso sintético nostálgico inicial de "Instant Crush"]**
>
> Esa base llevaba archivada desde 2010 hasta que el dúo francés invitó a Julian Casablancas al estudio para Random Access Memories. Al escucharla, escribió de golpe una historia sobre un flechazo que nunca se concreta por miedo a romper la ilusión.
>
> Para cantar ese miedo, decidieron pasar su voz por un vocoder a propósito: no para esconderla, sino para que sonara frágil, vulnerable y distante al mismo tiempo. Escucha cómo se quiebra en el coro.
>
> **[swell #2 ~4.0s: coro con vocoder "And we will never be alone again / 'Cause it doesn't happen every day"]**
>
> Una demo olvidada, un amor sin tocar y la voz robótica más humana del pop.

---

## Disección artesanal por metáfora (cero plantillas compartidas — `brand.md §9`)

### Capas previstas en `media/projects/vox-9-instant-crush/layers/`
1. `cover.jpg` — Portada oficial de *Random Access Memories* (`420×420` desde frame 0 dentro de `<AlbumVinylCover />`).
2. `tape_vault.png` — Foto nocturna 35mm (teal/ámbar): cinta maestra / archivo analógico de estudio en penumbra (`NO text, no labels`).
3. `glass_reflection.png` — Foto nocturna 35mm (teal/ámbar): siluetas o reflejo nocturno a través de un cristal / ventana lluviosa (`NO text, no labels`).
4. `vocoder_console.png` — Foto nocturna 35mm (teal/ámbar): sintetizador / micrófono de estudio iluminado en oscuridad (`NO text, no labels`).

---

### Escena 1 — Gancho + Swell #1 (0–7.5s)
- **Metáfora visual:** El casco partido de *Random Access Memories* emerge desde el **frame 0** con `<AlbumVinylCover />` (`420×420`, vinilo asomando y girando) flotando sobre ondas finas de sintetizador en SVG que cobran amplitud cuando arranca el *swell #1*. Sin tarjetas ni cabecera genérica: título directo en `Instrument Serif` y una línea de progreso mínima estrictamente monótona (`interpolate(..., CLAMP)`, cero `%`).
- **Cámara (`SAFE_PIVOT`):** `x: 490, y: 680`, `zoom: 1.00 → 1.018`.

### Escena 2 — La bóveda de la demo (2010 → 2013) y el cruce con The Strokes (7.5–17s)
- **Metáfora visual:** Una cinta/expediente sellado `"DEMO · 2010"` inicialmente atenuado se **desbloquea y desliza físicamente hacia afuera** sobre `tape_vault.png`. Luego dos polos gráficos (`DAFT PUNK · PARÍS` a la izquierda y `JULIAN CASABLANCAS · THE STROKES` a la derecha) **se desplazan físicamente uno hacia el otro** hasta chocar en un destello ámbar cuando entran las palabras *"Random Access Memories"*.
- **Cámara:** `x: 490, y: 676`, `zoom: 1.015`.

### Escena 3 — El flechazo que nunca se toca (miedo a romper la ilusión) (17–24s)
- **Metáfora visual:** Sobre `glass_reflection.png` oscurecida en profundidad, **dos órbitas luminosas** (una cálida ámbar `#F3D37A`, otra fría teal `#5AC2B0`) se acercan milímetro a milímetro mientras la voz dice *"un flechazo"*. Justo al oír *"miedo a romper la ilusión"*, **se frenan a centímetros sin tocarse y una grieta de cristal en SVG se traza verticalmente entre las dos**, congelando la distancia para no romper el sueño.
- **Cámara:** `x: 490, y: 682`, `zoom: 1.02`.

### Escena 4 — El prisma del vocoder: vulnerable y distante a la vez (24–36s)
- **Metáfora visual:** Una **onda vocal humana orgánica** (curva continua cálida en ámbar) viaja desde la izquierda, atraviesa una **compuerta/prisma vertical de vocoder** en el centro del lienzo (`x = 490`), y emerge a la derecha **fragmentada en columnas armónicas geométricas** (en teal `#5AC2B0`) sobre `vocoder_console.png` difuminada en el fondo. Las palabras *"frágil"*, *"vulnerable"* y *"distante"* aparecen ancladas a cada lado del filtro en el instante exacto de la voz.
- **Cámara:** `x: 490, y: 678`, `zoom: 1.02`.

### Escena 5 — El coro con vocoder + Swell #2 (36–40s)
- **Metáfora visual:** Tipografía cinética a medida (`"And we will never be alone again / 'Cause it doesn't happen every day"`) revelándose palabra por palabra sobre las barras del vocoder latiendo en el fondo, con una sutil línea de fractura dorada al compás exacto del coro y código de tiempo real sincronizado (cero `%`).
- **Cámara:** `x: 490, y: 674`, `zoom: 1.025`.

### Escena 6 — Cierre / Loop limpio a Frame 0 (40–52s)
- **Metáfora visual:** Las bandas armónicas del vocoder se repliegan suavemente hacia el centro devolviendo el `<AlbumVinylCover />` de *Random Access Memories* exactamente a la postura y encuadre del frame 0 (`frame 0 == último frame`).
- **Cámara:** Regreso suave a `x: 490, y: 680`, `zoom: 1.00`.
