# vox-12-pumped-up-kicks — "Pumped Up Kicks" (Foster the People)

- **Instagram Plan ID:** `REEL-009` (FRI Dec 4 · `plan.md`) · **Pillar:** `Análisis de Letra / Contraste` (Teach) · **Formula:** `#22 Contrarian Flip`
- **Anti-repeat:** Verificado contra `~/.claude/instagram/log.md` (`REEL-001`–`REEL-007` + `vox-11-creep`).
- **Formato:** Vox artesanal (`make-vox` + `brand.md §9`), 1080×1920 @30, ~52–54s (<60s por `voice.md`). Cero plantillas; `<AlbumVinylCover />` + `<OnScreenTrack />` obligatorios.
- **Idioma:** Español (bilingüe EN/ES en el swell) · **Voz fija:** `hpp4J3VqNfWAUOO0d1Us` (`eleven_multilingual_v2`)
- **Palabras VO:** 119 (~46–51s, `beats.py --wpm 140` OK · gancho 2.6s · loop `"Silbaste"` → `"silbaste"`) + 1 swell musical (~5.5s)
- **Estado:** 🛑 **GATE 1 DE GUION** — pendiente de tu lectura en voz alta. No se ha descargado canción ni generado capas, TSX ni voz.
- **Datos verificados:** *Pumped Up Kicks* · Foster the People · demo escrita y grabada por Mark Foster en ~5 horas (cuando trabajaba escribiendo jingles publicitarios en Mophonics) · lanzada gratis en línea en 2010 y luego en el álbum *Torches* (2011) · letra narrada desde la perspectiva de un chico llamado Robert; `"pumped up kicks"` es jerga en inglés para tenis caros/de moda.

---

## On-Screen Cards (`<OnScreenTrack />` · `IG_SAFE`: `x 60..850`, `y 230..1215`, ≤ 6 palabras)

| Cue | Variante | Kicker | Texto en pantalla | Duración |
| --- | --- | --- | --- | --- |
| **Frame 0** (`0.0s`) | `hook` | `FOSTER THE PEOPLE · 2010` | `NO DICE LO QUE CREES` | ~2.8s (`84f`) |
| **Escena 2** (`~12.5s`) | `beat` | `MARK FOSTER` | `ESCRITA EN 5 HORAS` | ~2.6s (`78f`) |
| **Escena 3** (`~28.0s`) | `beat` | `EN INGLÉS CALLEJERO` | `"KICKS" = TENIS DE MODA` | ~2.8s (`84f`) |
| **Escena 4** (`~37.0s`) | `beat` | `EL CORO REAL` | `NO ES UNA FIESTA` | ~2.5s (`75f`) |

---

## Guion completo (leer en voz alta)

> Silbaste *Pumped Up Kicks* sin entenderla.
>
> Es 2010. El bajo rebota, el silbido te atrapa y el cuerpo se mueve solo. Por eso sonó en fiestas y playlists de verano.
>
> Pero Mark Foster escribía jingles publicitarios y grabó esta maqueta en solo 5 horas con una trampa.
>
> Disfrazó una historia oscura en pop luminoso.
>
> La letra entra en la mente de Robert, un chico aislado que envidia los tenis caros de los demás. En inglés, "pumped up kicks" son esos tenis de moda.
>
> Y el coro no es una fiesta. Es una amenaza.
>
> Escucha qué dice el coro de 2010 en realidad.
>
> **[SWELL ~5.5s: `"All the other kids with the pumped up kicks / You better run, better run, outrun my gun"` — alinear contra `song.mp3` con `align_song_lyrics.py`, tipografía bilingüe: español interpretado arriba + inglés original abajo]**
>
> Mientras más dulce suena, más frío te deja lo que silbaste.

---

## Capas previstas (`media/projects/vox-12-pumped-up-kicks/`)

1. `song.mp3` — descargada con `python tools/yt_download.py <id|url> --mode audio --audio-format mp3 --project vox-12-pumped-up-kicks --name song`.
2. `layers/cover.jpg` — portada oficial de *Torches* (2011), dentro de `<AlbumVinylCover />` (vinilo girando; nunca a pantalla completa).
3. `layers/summer_radio.png` — foto 35mm: radio portátil retro / escena de verano soleada con luz cálida ámbar, grano analógico (NO text).
4. `layers/studio_desk.png` — foto 35mm: escritorio nocturno de estudio con teclado pequeño, interfaz y libreta (NO text).
5. `layers/sneakers_cutout.png` — cutout (`cutout.py` con `rembg`): par de tenis retro de moda de los 90/2000 con borde sticker limpio (isolated on white).

---

## Escenas (metáfora a medida: **el pop luminoso que se rasga para revelar la sombra**, `SAFE_PIVOT`, zoom `1.00–1.025`)

1. **Gancho (0–3s):** `<OnScreenCard />` en **Frame 0** (`NO DICE LO QUE CREES`, kicker `FOSTER THE PEOPLE · 2010`) + `<AlbumVinylCover />` girando + línea de bajo SVG rebotando en dorado cálido (`COLORS.primary`) mientras el silbido dibuja arcos luminosos.
2. **La trampa del verano (3–13s):** entra `summer_radio.png` (borde archival); onda pop alegre que al decir *"fiestas y playlists de verano"* empieza a teñirse de sombra nocturna desde abajo.
3. **5 horas / la trampa de Mark Foster (13–24s):** el lienzo se parte con una grieta diagonal SVG (arriba pop luminoso / abajo azul nocturno profundo); entra `studio_desk.png`, tarjeta `ESCRITA EN 5 HORAS` y reloj/cronómetro SVG marcando `05:00:00`.
4. **Robert y los "pumped up kicks" (24–37s):** `sneakers_cutout.png` cae con rebote suave; flecha SVG (`SketchArrow`) señala los tenis con tarjeta `"KICKS" = TENIS DE MODA`; el resaltador tacha la palabra *"fiesta"* y dibuja *"amenaza"*.
5. **Swell bilingüe (37–46s):** silencio de VO; entra `song.mp3` sincronizado con `lyrics.gen.ts` (`align_song_lyrics.py`, lead-in ≥0.25s). La línea de bajo bailable pulsa abajo mientras arriba aparecen las letras palabra por palabra: **español interpretado (Bold Italic)** arriba + **inglés original (Italic)** abajo (`voice.md §3`).
6. **Cierre y loop limpio (46–52s):** la grieta se cierra, el pulso vuelve a la onda dorada y regresa exacto al Frame 0 (`"silbaste"` enlaza con `"Silbaste"`).

---

## Siguiente paso (🛑 GATE 1 — bloqueado por ti)

1. Lee el guion en voz alta y dime si apruebas o quieres ajustar alguna frase, el gancho (`"Silbaste Pumped Up Kicks sin entenderla."`) o alguna tarjeta en pantalla.
2. Con tu OK paso a: descargar `song.mp3` (`yt_download.py`) + portada + capas → TSX (`Vox12PumpedUpKicks.tsx`) → frames de QA (te los muestro antes de generar voz y render completo).
