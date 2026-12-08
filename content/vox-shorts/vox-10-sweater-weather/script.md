# vox-10-sweater-weather — "Sweater Weather" (The Neighbourhood)

- **Formato:** Documental Nocturno artesanal estilo Vox (`make-vox` + `brand.md §9`, cero plantillas compartidas; único prop reutilizado: `<AlbumVinylCover />` de `remotion/src/lib/vinyl.tsx`)
- **Idioma:** Español · **Voz fija:** `hpp4J3VqNfWAUOO0d1Us` (`eleven_multilingual_v2`)
- **Palabras VO:** 122 palabras (~50–54s incluyendo los dos *swells* musicales de la canción)
- **Zonas seguras y cámara:** `SAFE = { top: 150, bottom: 500, right: 160, left: 60 }` · `CollageBoard` con `pivot={SAFE_PIVOT}` (`{ x: 490, y: 680 }`) · `driftX = 0` · Subtítulos en `y = 1280`
- **Metadatos verificados:** Álbum *I Love You.* (2013; sencillo debut 2012) · Track 04 · `04:00` · `~124 BPM` (pulso principal antes del freno rítmico del tramo final) · Primera canción compuesta por la banda en una sesión informal en casa de los padres de Zach Abels (Thousand Oaks, California), grabada al vuelo cuando Jesse Rutherford escuchó el riff

---

## Guion completo (para leer en voz alta antes de generar audio)

> Sweater Weather nació casi por accidente en una tarde de improvisación y se volvió el himno nocturno de toda una generación.
>
> **[swell #1 ~2.8s: riff de guitarra y pulso inicial de "Sweater Weather"]**
>
> Fue la primera canción que compusieron en The Neighbourhood: Zach Abels tocaba un riff sin pretensiones en casa de sus padres cuando Jesse Rutherford lo frenó para grabarlo al instante.
>
> Su letra retrata una intimidad fría y nostálgica: dos manos buscando calor dentro de un suéter mientras la noche cae. Pero el verdadero golpe emocional llega casi al final.
>
> De pronto, la canción frena en seco su propio pulso: se desacelera de golpe y cambia la euforia juvenil por melancolía pura. Escucha justo ese quiebre.
>
> **[swell #2 ~4.5s: cambio brusco de ritmo y desaceleración melancólica final de "Sweater Weather"]**
>
> Una improvisación casual, un abrazo en el frío y el freno más triste del indie moderno.

---

## Disección artesanal por metáfora (cero plantillas compartidas — `brand.md §9`)

### Capas previstas en `media/projects/vox-10-sweater-weather/layers/`
1. `cover.jpg` — Portada oficial de *I Love You.* (`420×420` desde frame 0 dentro de `<AlbumVinylCover />`).
2. `garage_amp.png` — Foto nocturna 35mm (teal/ámbar): guitarra eléctrica y amplificador en penumbra de estudio casero (`NO text, no labels`).
3. `cold_coast.png` — Foto nocturna 35mm (teal/ámbar): ventana fría empañada o costa con neblina nocturna (`NO text, no labels`).
4. `night_highway.png` — Foto nocturna 35mm (teal/ámbar): luces nocturnas desenfocadas en niebla fría para el tramo desacelerado (`NO text, no labels`).

---

### Escena 1 — Gancho + Swell #1 (0–~10s)
- **Metáfora visual:** La portada monocroma de *I Love You.* aparece al 100% desde el **frame 0** en `<AlbumVinylCover />` (`420×420`, vinilo asomando y girando) rodeada de **cuerdas de guitarra en SVG** que vibran físicamente al arrancar el riff del *swell #1*. Sin tarjetas ni cabecera clonada: título directo en `Instrument Serif` y una línea de progreso estrictamente monótona (`interpolate(..., CLAMP)`, cero `%`).
- **Cámara (`SAFE_PIVOT`):** `x: 490, y: 680`, `zoom: 1.00 → 1.018`.

### Escena 2 — La improvisación accidental y el botón `REC` (~10–21s)
- **Metáfora visual:** Sobre `garage_amp.png` en penumbra, una **onda cruda de guitarra** se dibuja en tiempo real como un borrador libre (`evolvePath`). Justo al oír *"lo frenó para grabarlo al instante"*, cae un **marcador físico `● REC` con cabezal de cinta** que detiene y encuadra ese fragmento (`ZACH ABELS · RIFF` → `JESSE RUTHERFORD · REC`).
- **Cámara:** `x: 490, y: 676`, `zoom: 1.015`.

### Escena 3 — Intimidad fría y nostálgica (refugio de calor) (~21–31s)
- **Metáfora visual:** Sobre `cold_coast.png` teñida de bruma fría en los bordes, **dos núcleos cálidos en ámbar** se aproximan y funden en el centro formando un bolsillo de calor mientras partículas suaves de vaho frío caen por fuera del círculo, acompañando *"dos manos buscando calor dentro de un suéter"*.
- **Cámara:** `x: 490, y: 682`, `zoom: 1.02`.

### Escena 4 — El freno brusco de ritmo: euforia → melancolía (~31–40s)
- **Metáfora visual:** Un **péndulo/metrónomo y riel de pulsos SVG** oscilan con ritmo rápido y comprimido en ámbar brillante (`EUFORIA JUVENIL`). Al instante exacto en que la voz dice *"frena en seco"* y *"se desacelera de golpe"*, **los intervalos del pulso se estiran físicamente al doble de distancia**, el péndulo pierde velocidad con inercia pesada y el color vira a azul-teal profundo (`MELANCOLÍA PURA`).
- **Cámara:** `x: 490, y: 678`, `zoom: 1.02`.

### Escena 5 — El quiebre final + Swell #2 (~40–46s)
- **Metáfora visual:** Sobre `night_highway.png` y el pulso desacelerado respirando lento al fondo, **tipografía cinética a medida** sincronizada palabra por palabra con el tramo real del cambio de ritmo de *"Sweater Weather"* (los segundos exactos del quiebre y la letra se calibrarán directamente contra `song.mp3` en producción), con barra de progreso lineal sin `%` y cero SFX durante el *swell*.
- **Cámara:** `x: 490, y: 674`, `zoom: 1.025`.

### Escena 6 — Cierre / Loop limpio a Frame 0 (~46–53s)
- **Metáfora visual:** Las líneas estiradas del tempo lento vuelven a tensarse suavemente como cuerdas de guitarra devolviendo el `<AlbumVinylCover />` de *I Love You.* exactamente al estado del frame 0 (`frame 0 == último frame`).
- **Cámara:** Regreso suave a `x: 490, y: 680`, `zoom: 1.00`.
