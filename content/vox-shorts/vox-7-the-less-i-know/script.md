# vox-7-the-less-i-know — "The Less I Know the Better" (Tame Impala)

- **Formato:** Documental Nocturno estilo Vox (`make-vox` + `remotion/src/lib/music.tsx` + `brand.md §9`)
- **Idioma:** Español · **Voz fija:** `hpp4J3VqNfWAUOO0d1Us` (`eleven_multilingual_v2`)
- **Palabras VO:** 127 palabras (~50–55s incluyendo los dos *swells* musicales de la canción)
- **Zonas seguras y cámara:** `SAFE = { top: 150, bottom: 500, right: 160, left: 60 }` · `SAFE_PIVOT = { x: 490, y: 680 }` · Subtítulos en `y = 1280`
- **Metadatos verificados:** Álbum *Currents* (2015) · Track 07 · `03:36` · `117 BPM` · Tonalidad `C#m / E` · Escrita y producida por Kevin Parker · El riff principal se grabó con guitarra + pedal de octava

---

## Guion completo (para leer en voz alta antes de generar audio)

> El riff de bajo más famoso del indie moderno estuvo a punto de quedar fuera del disco porque a su creador le daba vergüenza.
>
> **[swell #1 ~2.6s: el riff inicial hipnótico de "The Less I Know the Better"]**
>
> Cuando Kevin Parker grabó The Less I Know the Better para Currents en 2015, pensó que sonaba demasiado disco y comercial. Ni siquiera era un bajo real: lo tocó con guitarra y un pedal de octava, y casi lo descarta del álbum.
>
> Sobre ese groove bailable escondió celos reales en tono casi sarcástico, convirtiendo a Trevor en el villano más odiado del indie. Así suena esa mezcla de despecho y pista de baile.
>
> **[swell #2 ~3.8s: verso exacto "She was holding hands with Trevor / Not the greatest feeling ever"]**
>
> La canción que le daba pena por sonar demasiado pop terminó convirtiéndose en el mayor éxito de toda su carrera.
>
> Un riff prohibido, un tal Trevor y un himno accidental.

---

## Disección de escenas (estándar `brand.md §9` — Grilla de 3 Bandas, micro-eventos ≤ 3.0s)

### Capas previstas en `media/projects/vox-7-the-less-i-know/layers/`
1. `cover.jpg` — Portada oficial de *Currents* (`430×430` desde frame 0 + miniatura en `NowPlayingHeader`).
2. `octave_guitar.png` — Capa fotográfica nocturna (4:3, gradación 35mm teal/ámbar): guitarra eléctrica y pedal analógico en estudio nocturno (`NO text, no labels`).
3. `disco_floor.png` — Capa fotográfica nocturna (4:3, gradación 35mm teal/ámbar): bola de espejos y destellos cálidos sobre pista nocturna (`NO text, no labels`).
4. `vinyl_currents.png` — Capa fotográfica nocturna (4:3, gradación 35mm teal/ámbar): tocadiscos / consola de estudio bajo iluminación nocturna cálida (`NO text, no labels`).

---

### Escena 1 — Gancho + Swell #1 (0–7.5s)
- **VO:** "El riff de bajo más famoso del indie moderno estuvo a punto de quedar fuera del disco porque a su creador le daba vergüenza." → **[swell #1 ~2.6s]**
- **Cámara (`SAFE_PIVOT`):** `x: 490, y: 680`, `zoom: 1.00 → 1.02`.
- **Capas:** `NocturnalBackdrop` + `HeroCoverCard` visible al 100% desde el **frame 0** con portada real de *Currents* (`430×430`), vinilo asomando, título `The Less I Know the Better` en `Instrument Serif`, gancho `"Casi queda fuera por sonar demasiado disco"` y barra de reproductor activa desde `f = 0` latiendo durante el riff inicial.

### Escena 2 — El truco del pedal de octava y el miedo al "disco" (7.5–21s)
- **VO:** "Cuando Kevin Parker grabó The Less I Know the Better para Currents en 2015, pensó que sonaba demasiado disco y comercial. Ni siquiera era un bajo real: lo tocó con guitarra y un pedal de octava, y casi lo descarta del álbum."
- **Cámara:** `x: 490, y: 676`, `zoom: 1.015`.
- **Capas (3 Bandas):**
  - **Banda A:** `NowPlayingHeader` (`02 / 06 · CURRENTS · 2015`).
  - **Banda B:** `NocturnalPhoto` (`octave_guitar.png`, `driftX = 0`) + sello editorial `DEMASIADO DISCO · CASI DESCARTADA` + cadena de señal animada `GUITARRA → PEDAL OCTAVA → RIFF` + `SketchArrow`.
  - **Banda C:** `TrackTimelineDeck` (`skin="oscilloscope"`).

### Escena 3 — Expediente "Trevor": groove bailable vs. celos sarcásticos (21–33s)
- **VO:** "Sobre ese groove bailable escondió celos reales en tono casi sarcástico, convirtiendo a Trevor en el villano más odiado del indie. Así suena esa mezcla de despecho y pista de baile."
- **Cámara:** `x: 490, y: 682`, `zoom: 1.02`.
- **Capas (3 Bandas):**
  - **Banda A:** `NowPlayingHeader` (`03 / 06 · EXPEDIENTE TREVOR`).
  - **Banda B:** `NocturnalPhoto` (`disco_floor.png`, `driftX = 0`) + ficha editorial `TREVOR · VILLANO #1 DEL INDIE` + tarjetas paralelas `MÚSICA: GROOVE DISCO` vs `LETRA: CELOS + SARCASMO` + `SketchArrow`.
  - **Banda C:** `TrackTimelineDeck` (`skin="waveform"`).

### Escena 4 — El verso de Trevor + Swell #2 (33–37s)
- **VO:** **[swell #2 ~3.8s: verso exacto "She was holding hands with Trevor / Not the greatest feeling ever"]**
- **Cámara:** `x: 490, y: 674`, `zoom: 1.025` (máximo permitido).
- **Capas (3 Bandas):**
  - **Banda A:** `NowPlayingHeader` (`04 / 06 · LA LETRA`).
  - **Banda B:** `AnnotatedLyricNotebook` mostrando `"She was holding hands with Trevor / Not the greatest feeling ever"` con subrayado orgánico en ámbar `#F3D37A` y notas al margen destacando el contraste entre el despecho real y el humor seco.
  - **Banda C:** `TrackTimelineDeck` (`skin="waveform"`) latiendo con el pulso del riff y la voz.

### Escena 5 — De vergüenza en estudio a himno masivo (37–47s)
- **VO:** "La canción que le daba pena por sonar demasiado pop terminó convirtiéndose en el mayor éxito de toda su carrera."
- **Cámara:** `x: 490, y: 680`, `zoom: 1.015`.
- **Capas (3 Bandas):**
  - **Banda A:** `NowPlayingHeader` (`05 / 06 · HIMNO ACCIDENTAL`).
  - **Banda B:** `NocturnalPhoto` (`vinyl_currents.png`, `driftX = 0`) + tarjetas de contraste `2015: VERGÜENZA POR SONAR DISCO` → `HOY: MAYOR ÉXITO DE SU CARRERA`.
  - **Banda C:** `TrackTimelineDeck` (`skin="tape-reels"`).

### Escena 6 — Cierre / Loop a Frame 0 (47–54s)
- **VO:** "Un riff prohibido, un tal Trevor y un himno accidental."
- **Cámara:** Regreso suave a `x: 490, y: 680`, `zoom: 1.00`.
- **Capas:** Retorno limpio al `HeroCoverCard` de *Currents* para cerrar en loop continuo (`frame 0 == último frame`).
