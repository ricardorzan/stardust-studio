# vox-11-creep — "Creep" (Radiohead)

- **Formato:** Vox artesanal (`make-vox` + `brand.md §9`), 1080×1920 @30, ~50s. Cero plantillas; vinilo `<AlbumVinylCover />` obligatorio.
- **Idioma:** Español · **Voz fija:** `hpp4J3VqNfWAUOO0d1Us` (`eleven_multilingual_v2`)
- **Palabras VO:** ~118 (+ 1 swell musical ~5s)
- **Estado:** 🛑 GATE DE GUION — pendiente de tu lectura en voz alta. No se ha generado voz ni capas.
- **Datos verificados:** *Creep* · single 1992 / álbum *Pablo Honey* (1993) · grabado con los productores Sean Slade y Paul Kolderie (Chipping Norton Studios, Oxfordshire) · Jonny Greenwood, molesto con la canción, golpeó las cuerdas con fuerza (los dos "chug-chug" justo antes del coro) y los productores decidieron conservarlo. Se cuenta como anécdota de estudio; en el guion va con "cuentan / según la historia" para no afirmar su intención como hecho.

---

## Guion completo (leer en voz alta)

> El guitarrista de Radiohead odiaba tanto esta canción que intentó sabotearla en el estudio… y creó su momento más icónico.
>
> Es 1992. Radiohead graba *Creep* y Jonny Greenwood está harto: para él, es una balada demasiado suave.
>
> Así que, justo antes del coro, golpea las cuerdas dos veces. Chug. Chug. Dos golpes secos, ásperos, feos a propósito. Pura frustración.
>
> Pero los productores lo escuchan y lo entienden al instante: ese ruido era justo lo que le faltaba. Lo dejan en la toma.
>
> Porque esos dos golpes convierten un susurro en un estallido. Escucha cómo entra el coro.
>
> **[SWELL ~5s: "…chug-chug" → "But I'm a creep" — alinear contra song.mp3]**
>
> Quiso arruinarla… y la volvió inmortal.

---

## Capas previstas (`media/projects/vox-11-creep/layers/`)
1. `cover.jpg` — portada real del single/*Pablo Honey*, dentro de `<AlbumVinylCover />` (vinilo obligatorio; nunca a pantalla completa). **La aportas tú o la descargo de fuente pública; no se genera con IA.**
2. `studio_room.png` — foto 35mm, sala de grabación pequeña en penumbra, cabina de control con consola (NO text).
3. `guitar_close.png` — cutout: guitarra eléctrica en mano, cuerdas en primer plano (isolated on white).
4. `console_vu.png` — consola/medidores VU, luz ámbar (NO text).
5. `song.mp3` — **necesario para el swell; debes proveerlo** (mismo flujo que vox-10).

## Escenas (metáfora a medida, `SAFE_PIVOT`, zoom 1.00–1.025)

1. **Gancho (0–7s):** <AlbumVinylCover /> (portada + vinilo girando) desde f0, sin ocupar nunca todo el encuadre; seis cuerdas SVG cruzan el tablero y vibran en "sabotearla". Chip `RADIOHEAD · 1992`.
2. **Estudio / hartazgo (7–15s):** `studio_room.png` bajo la portada; `guitar_close` cae con rebote; medidor VU en reposo. Chip `JONNY GREENWOOD`, `"demasiado suave"` tachado con marcador.
3. **Chug. Chug. (15–26s):** dos golpes sincronizados a las palabras exactas: cada "chug" = sacudida de cámara ≤12px, cuerdas SVG que se rompen en zigzag, medidor VU que pega al rojo; sello `CHUG` cae sobre el tablero (sin SFX de más; thuds en `place`).
4. **Productores (26–35s):** dos chips `PRODUCTORES` aprueban con palomita dibujada sobre `console_vu`; la cinta REC se mantiene — "lo dejan en la toma".
5. **Swell (35–45s):** silencio de VO, entra `song.mp3`: línea de onda monótona (susurro) → los dos chug como picos → estallido de la onda al coro; tipografía cantada palabra por palabra desde `lyrics.gen.ts` (`align_song_lyrics.py`, lead-in ≥0.25s).
6. **Cierre/loop (45–50s):** la onda se aquieta, cuerdas se retensan, vuelve exacto al frame 0.

---

## Siguiente paso (bloqueado por ti)
1. Lee el guion en voz alta y dime si está bien o qué cambiar (¿tono? ¿quitar "según la historia"?).
2. Dame `song.mp3` de *Creep* (o dime la ruta) y confirma portada.
3. Con eso: capas → TSX → frames QA (te los muestro y espero tu aprobación) → voz → render → SFX/música → verificación `--verify-mp4`.
