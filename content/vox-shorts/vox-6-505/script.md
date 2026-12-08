# vox-6-505 — "505" (Arctic Monkeys)

- **Formato:** Documental Nocturno estilo Vox (`make-vox` + `remotion/src/lib/music.tsx` + `brand.md §9`)
- **Idioma:** Español · **Voz fija:** `hpp4J3VqNfWAUOO0d1Us` (`eleven_multilingual_v2`)
- **Palabras VO:** 124 palabras (~50–54s incluyendo los dos *swells* musicales de la canción)
- **Zonas seguras y cámara:** `SAFE = { top: 150, bottom: 500, right: 160, left: 60 }` · `SAFE_PIVOT = { x: 490, y: 680 }` · Subtítulos en `y = 1280`
- **Metadatos verificados:** Álbum *Favourite Worst Nightmare* (2007) · Track 12 (cierre) · `04:13` · `140 BPM` · 2 acordes: `Dm ⇄ Em` · Sample de órgano: Ennio Morricone, *El bueno, el malo y el feo* (1966)

---

## Guion completo (para leer en voz alta antes de generar audio)

> Uno de los estallidos más famosos del rock moderno solo usa dos acordes y un órgano de 1966.
>
> **[swell #1 ~2.6s: órgano hipnótico inicial de "505"]**
>
> En 2007, Arctic Monkeys cerró Favourite Worst Nightmare con 505. Ese órgano oscuro del inicio es un sample de Ennio Morricone sacado de El bueno, el malo y el feo, y toda la canción oscila únicamente entre Re menor y Mi menor.
>
> Sobre ese vaivén hipnótico, Alex Turner escribió sobre la urgencia real de volver a la habitación de hotel 505 donde lo esperaba su pareja. Durante más de dos minutos la tensión se aguanta en silencio, hasta que la desesperación estalla así.
>
> **[swell #2 ~3.8s: explosión exacta en "But I crumble completely when you cry"]**
>
> Sin cambiar jamás de acordes, el volumen y la guitarra hacen el resto.
>
> Dos acordes, una puerta de hotel y el clímax perfecto.

---

## Disección de escenas (estándar `brand.md §9` — Grilla de 3 Bandas, micro-eventos ≤ 3.0s)

### Capas previstas en `media/projects/vox-6-505/layers/`
1. `cover.jpg` — Portada oficial de *Favourite Worst Nightmare* (`430×430` desde frame 0 + miniatura en `NowPlayingHeader`).
2. `western_organ.png` — Capa IA nocturna: viejo órgano analógico y consola de cine clásico 1966 en penumbra cálida y teal (`NO text, no labels`).
3. `hotel_corridor.png` — Capa IA nocturna: pasillo de hotel solitario de madrugada con luz ámbar cálida hacia una puerta al fondo (`NO text, no labels`).
4. `stage_climax.png` — Capa IA nocturna: guitarra eléctrica y amplificador bajo luces ámbar intensas en estudio/escenario oscuro (`NO text, no labels`).

---

### Escena 1 — Gancho + Swell #1 (0–7.5s)
- **VO:** "Uno de los estallidos más famosos del rock moderno solo usa dos acordes y un órgano de 1966." → **[swell #1 ~2.6s]**
- **Cámara (`SAFE_PIVOT`):** `x: 490, y: 680`, `zoom: 1.00 → 1.02`.
- **Capas:** `NocturnalBackdrop` + `HeroCoverCard` visible al 100% desde el **frame 0** con portada real de *Favourite Worst Nightmare* (`430×430`), vinilo asomando, título `505` en `Instrument Serif`, gancho `"Solo 2 acordes y un órgano de 1966"` y barra de reproductor activa desde `f = 0` latiendo durante el órgano inicial.

### Escena 2 — El sample de 1966 y el bucle `Dm ⇄ Em` (7.5–21s)
- **VO:** "En 2007, Arctic Monkeys cerró Favourite Worst Nightmare con 505. Ese órgano oscuro del inicio es un sample de Ennio Morricone sacado de El bueno, el malo y el feo, y toda la canción oscila únicamente entre Re menor y Mi menor."
- **Cámara:** `x: 490, y: 676`, `zoom: 1.015`.
- **Capas (3 Bandas):**
  - **Banda A:** `NowPlayingHeader` (`02 / 06 · 1966 → 2007`).
  - **Banda B:** `NocturnalPhoto` (`western_organ.png`, `driftX = 0`) + tarjeta lateral `ENNIO MORRICONE · 1966` + módulo de 2 acordes alternando `Dm ⇄ Em` en vivo + `SketchArrow`.
  - **Banda C:** `TrackTimelineDeck` (`skin="tape-reels"`).

### Escena 3 — Habitación 505 y tensión contenida (21–34s)
- **VO:** "Sobre ese vaivén hipnótico, Alex Turner escribió sobre la urgencia real de volver a la habitación de hotel 505 donde lo esperaba su pareja. Durante más de dos minutos la tensión se aguanta en silencio, hasta que la desesperación estalla así."
- **Cámara:** `x: 490, y: 682`, `zoom: 1.02`.
- **Capas (3 Bandas):**
  - **Banda A:** `NowPlayingHeader` (`03 / 06 · HABITACIÓN 505`).
  - **Banda B:** `NocturnalPhoto` (`hotel_corridor.png`, `driftX = 0`) + etiqueta estilo llavero vintage de hotel `ROOM 505` + `SketchArrow` + tarjeta de tensión contenida (`00:00 → 02:30 · SILENCIO TENSO`).
  - **Banda C:** `TrackTimelineDeck` (`skin="waveform"` en amplitud baja contenida antes del estallido).

### Escena 4 — El estallido final + Swell #2 (34–38s)
- **VO:** **[swell #2 ~3.8s: explosión exacta en "But I crumble completely when you cry"]**
- **Cámara:** `x: 490, y: 674`, `zoom: 1.025` (máximo permitido).
- **Capas (3 Bandas):**
  - **Banda A:** `NowPlayingHeader` (`04 / 06 · EL ESTALLIDO`).
  - **Banda B:** `AnnotatedLyricNotebook` mostrando `"But I crumble completely when you cry."` con subrayado orgánico en ámbar `#F3D37A` y notas al margen de la explosión vocal y de guitarra.
  - **Banda C:** `TrackTimelineDeck` (`skin="waveform"`) disparando la amplitud de las barras en el instante exacto del estallido.

### Escena 5 — Dinámica pura sobre `Dm ⇄ Em` (38–48s)
- **VO:** "Sin cambiar jamás de acordes, el volumen y la guitarra hacen el resto."
- **Cámara:** `x: 490, y: 680`, `zoom: 1.015`.
- **Capas (3 Bandas):**
  - **Banda A:** `NowPlayingHeader` (`05 / 06 · DINÁMICA`).
  - **Banda B:** `NocturnalPhoto` (`stage_climax.png`, `driftX = 0`) + tarjetas comparativas `ACORDES: Dm ⇄ Em (SIN CAMBIOS)` frente a `DINÁMICA: VOLUMEN + GUITARRA`.
  - **Banda C:** `TrackTimelineDeck` (`skin="waveform"`).

### Escena 6 — Cierre / Loop a Frame 0 (48–54s)
- **VO:** "Dos acordes, una puerta de hotel y el clímax perfecto."
- **Cámara:** Regreso suave a `x: 490, y: 680`, `zoom: 1.00`.
- **Capas:** Retorno limpio al `HeroCoverCard` de *Favourite Worst Nightmare* para cerrar en loop continuo (`frame 0 == último frame`).
