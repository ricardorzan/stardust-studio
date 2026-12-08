# Song Bundles (`songs/`)

Cada subcarpeta `songs/<slug>/` concentra los insumos compartidos de una canción para evitar descargar `song.mp3`, `cover.jpg` o traducir versos por duplicado entre **Stardust Studio** y **FaceLess Shorts**.

## Ejemplo de `songs/ode-to-the-mets/manifest.json`

```json
{
  "slug": "ode-to-the-mets",
  "title": "Ode to the Mets",
  "artist": "The Strokes",
  "year": 2020,
  "bpm": 92,
  "paths": {
    "audio": "./audio/song.mp3",
    "cover": "./cover.jpg",
    "lyrics": "./lyrics.json",
    "translation": "./translation.es.json"
  },
  "outputs": {
    "youtubeStudio": "stardust-nocturnal",
    "shortVox": "vox-2-ode-to-the-mets",
    "learnSlug": "The+Strokes/Ode+to+the+Mets"
  }
}
```

> Nota: Las carpetas `songs/*/audio/` y `songs/*/output/` están excluidas en `.gitignore` para mantener el hub ligero.
