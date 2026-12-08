# DESIGN.md — Stardust Studio (`Nocturnal Archive`)

> **Identidad unificada con `@stardustletras`:** Este proyecto sigue el sistema **Nocturnal Archive** definido en [`../stardust-letras/brand/BRAND.md`](../stardust-letras/brand/BRAND.md) y [`../stardust-letras/brand/tokens.json`](../stardust-letras/brand/tokens.json).
>
> **Regla de sincronización:** Los tokens CSS viven en [`app/brand-tokens.css`](./app/brand-tokens.css) y se regeneran automáticamente ejecutando:
> ```bash
> node ../stardust-letras/brand/sync-brand.mjs
> ```
> **No editar `app/brand-tokens.css` manualmente.**

## Resumen del Sistema Visual

- **Superficies:** Cielo nocturno `#09191E` (`bg-ground`), tarjetas/consola `#112830` (`bg-ground-dimmer`), profundidad `#061216` (`bg-ground-deep`) y hairlines `1px` en `#1E3A44` (`border-hairline`).
- **Tinta y Acentos:** Tiza nocturna `#F2F6F7` (`text-ink`), gris niebla `#9BB2B8` (`text-ink-secondary`), oro estelar `#F3D37A` (`text-signal` / `bg-signal` para CTAs y foco activo) y teal señal `#5AC2B0` (`text-signal-lift` para estado activo, badges y phrasal verbs en `/learn`).
- **Tipografía:** `Instrument Serif` (títulos editoriales y nombres de canción), `Plus Jakarta Sans` (display y UI), `Inter` (lectura) y `JetBrains Mono` (BPM, timestamps y telemetría).
- **Preset de Video Oficial:** `stardust-nocturnal` en [`remotion/SpotifyLyricsComposition.tsx`](./remotion/SpotifyLyricsComposition.tsx) (`#09191E → #112830 → #1A484E`, acento `#F3D37A`, orden `spanish-top`).
