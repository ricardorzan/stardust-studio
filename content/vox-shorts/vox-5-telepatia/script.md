# vox-5-telepatia — "telepatía" (Kali Uchis)

- **Formato:** Documental Nocturno estilo Vox (`make-vox` + `remotion/src/lib/music.tsx` + `brand.md §9`)
- **Idioma:** Español · **Voz fija:** `hpp4J3VqNfWAUOO0d1Us` (`eleven_multilingual_v2`)
- **Palabras VO:** 129 palabras (~50–54s incluyendo los dos *swells* musicales de la canción)
- **Zonas seguras y cámara:** `SAFE = { top: 150, bottom: 500, right: 160, left: 60 }` · `SAFE_PIVOT = { x: 490, y: 680 }` · Subtítulos en `y = 1280`
- **Metadatos verificados:** Álbum *Sin Miedo (del Amor y Otros Demonios) ∞* (2020) · Track 08 · `84 BPM` · Si menor (`Bm`) · Producción: Tainy, Manuel Lara y Albert Hype

---

## Guion completo (para leer en voz alta antes de generar audio)

> Esta canción cambia de idioma en medio del mismo verso, y no es un adorno.
>
> **[swell #1 ~2.5s: coro hipnótico inicial de "telepatía"]**
>
> En 2020, Kali Uchis lanzó telepatía dentro de Sin Miedo, un disco pensado para escucharse de madrugada. Lo brillante no es solo que mezcle inglés y español, sino para qué usa cada idioma.
>
> Cuando habla de distancia física, de vuelos y de kilómetros, canta en inglés: "You know I'm just a flight away". Pero justo en la línea siguiente cruza al español para volver a la piel y a la mente. Escucha ese salto.
>
> **[swell #2 ~3.5s: salto exacto de "flight away / private plane" a "A kilómetros estamos conectando"]**
>
> Ese cambio sin pausa refuerza el contraste: el inglés marca la distancia real y el español sostiene la intimidad nocturna sobre un pulso lento de ochenta y cuatro golpes por minuto.
>
> Dos idiomas, una misma noche y cero distancia mental.

---

## Disección de escenas (estándar `brand.md §9` — Grilla de 3 Bandas, micro-eventos ≤ 3.0s)

### Capas previstas en `media/projects/vox-5-telepatia/layers/`
1. `cover.jpg` — Portada oficial de *Sin Miedo (del Amor y Otros Demonios) ∞* (430×430 desde frame 0 + miniatura en `NowPlayingHeader`).
2. `night_window.png` — Capa IA nocturna: ventana con neblina y luces cálidas de madrugada (`NO text, no labels`).
3. `night_flight.png` — Capa IA nocturna: pista aérea nocturna / luces lejanas vistas desde ventanilla (`NO text, no labels`).
4. `moon_bedroom.png` — Capa IA nocturna: luna llena iluminando cortinas y habitación en penumbra (`NO text, no labels`).

---

### Escena 1 — Gancho + Swell #1 (0–7s)
- **VO:** "Esta canción cambia de idioma en medio del mismo verso, y no es un adorno." → **[swell #1 ~2.5s]**
- **Cámara (`SAFE_PIVOT`):** `x: 490, y: 680`, `zoom: 1.00 → 1.02` (sin desplazamiento a la izquierda).
- **Capas:** `NocturnalBackdrop` + `HeroCoverCard` visible al 100% desde el **frame 0** con portada real de *Sin Miedo* (`430×430`), vinilo asomando a la derecha, título `telepatía` en `Instrument Serif`, gancho en `#F3D37A` y barra de reproductor activa desde `f = 0` que se ilumina durante el *swell* inicial.

### Escena 2 — El álbum nocturno y la arquitectura bilingüe (7–17s)
- **VO:** "En 2020, Kali Uchis lanzó telepatía dentro de Sin Miedo, un disco pensado para escucharse de madrugada. Lo brillante no es solo que mezcle inglés y español, sino para qué usa cada idioma."
- **Cámara:** `x: 490, y: 676`, `zoom: 1.015`.
- **Capas (3 Bandas):**
  - **Banda A:** `NowPlayingHeader` con mini portada, `telepatía · Kali Uchis` y chip `02 / 06 · SIN MIEDO`.
  - **Banda B:** `NocturnalPhoto` (`night_window.png`, `driftX = 0`) + tarjeta lateral de ficha (`SIN MIEDO · 2020 · TRACK 08`) + chip secundario `ESPAÑOL / INGLÉS` entrando antes de los 3s.
  - **Banda C:** `TrackTimelineDeck` (`skin="oscilloscope"`) marcando el inicio bilingüe de la estructura.

### Escena 3 — Anatomía del salto bilingüe (17–28s)
- **VO:** "Cuando habla de distancia física, de vuelos y de kilómetros, canta en inglés: 'You know I'm just a flight away'. Pero justo en la línea siguiente cruza al español para volver a la piel y a la mente. Escucha ese salto."
- **Cámara:** `x: 490, y: 682`, `zoom: 1.02`.
- **Capas (3 Bandas):**
  - **Banda A:** `NowPlayingHeader` (`03 / 06 · CAMBIO DE IDIOMA`).
  - **Banda B:** `AnnotatedLyricNotebook` mostrando la transición entre `"You know I'm just a flight away"` (subrayado orgánico en ámbar `#F3D37A`) y `"A kilómetros estamos conectando"` (teal `#5AC2B0`), con dos tarjetas de notas al margen entrando en cascada (≤ 2.5s entre eventos).
  - **Banda C:** `TrackTimelineDeck` (`skin="oscilloscope"`) avanzando hacia la marca `★ CRUCE` de la línea de tiempo.

### Escena 4 — El salto en vivo + Swell #2 (28–38s)
- **VO:** **[swell #2 ~3.5s: salto exacto de "flight away / private plane" a "A kilómetros estamos conectando"]**
- **Cámara:** `x: 490, y: 674`, `zoom: 1.025` (máximo permitido).
- **Capas (3 Bandas):**
  - **Banda A:** `NowPlayingHeader` (`04 / 06 · CRUCE EN VIVO`).
  - **Banda B:** `NocturnalPhoto` (`night_flight.png`, `driftX = 0`) + tarjetas divididas contrastando `INGLÉS · DISTANCIA FÍSICA` (ámbar) frente a `ESPAÑOL · CONEXIÓN MENTAL` (teal) con `SketchArrow` conectando el cambio justo en la palabra exacta del *swell*.
  - **Banda C:** `TrackTimelineDeck` (`skin="oscilloscope"`) cambiando de color ámbar a teal en el segundo exacto en que entra el español.

### Escena 5 — Intimidad nocturna a 84 BPM (38–48s)
- **VO:** "Ese cambio sin pausa refuerza el contraste: el inglés marca la distancia real y el español sostiene la intimidad nocturna sobre un pulso lento de ochenta y cuatro golpes por minuto."
- **Cámara:** `x: 490, y: 680`, `zoom: 1.015`.
- **Capas (3 Bandas):**
  - **Banda A:** `NowPlayingHeader` (`05 / 06 · 84 BPM`).
  - **Banda B:** `NocturnalPhoto` (`moon_bedroom.png`, `driftX = 0`) + tarjeta de producción (`84 BPM · SI MENOR (Bm)`) y créditos de producción (`Tainy · Manuel Lara · Albert Hype`) entrando escalonadamente.
  - **Banda C:** `TrackTimelineDeck` (`skin="tape-reels"` o pulso `84 BPM` sincronizado).

### Escena 6 — Cierre / Loop a Frame 0 (48–54s)
- **VO:** "Dos idiomas, una misma noche y cero distancia mental."
- **Cámara:** Regreso suave a `x: 490, y: 680`, `zoom: 1.00`.
- **Capas:** Retorno limpio al `HeroCoverCard` de *Sin Miedo* con el cierre tipográfico para garantizar un **loop continuo (`frame 0 == último frame`)**.
