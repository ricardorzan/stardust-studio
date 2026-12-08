import { NextResponse } from 'next/server';
import { generateShortDraft } from '@/lib/shortsAi';
import {
  getShortProject,
  saveShortProject,
  slugToCompositionId,
} from '@/lib/shortsBridge';
import type { ModularVoxSpec, SfxPlanJson, ShortBeatsJson } from '@/types/shorts';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const slug = String(body.slug || '');
    const existing = getShortProject(slug);
    if (!existing) {
      return NextResponse.json({ error: 'Proyecto no encontrado.' }, { status: 404 });
    }

    const title = String(body.title || existing.title);
    const artist = String(body.artist || existing.artist);
    const year = body.year ? Number(body.year) : existing.year;
    const angle = body.angle ? String(body.angle) : undefined;

    const draft = await generateShortDraft({ slug, title, artist, year, angle });
    const compId = existing.compositionId || slugToCompositionId(slug);
    const shotFolder = existing.shotFolder;

    const nextBeats: ShortBeatsJson = {
      id: slug,
      title: `${artist} — ${title}`,
      composition: compId,
      format: {
        width: 1080,
        height: 1920,
        fps: 30,
        durationSec: draft.durationSec,
      },
      voicePlan: 'elevenlabs:hpp4J3VqNfWAUOO0d1Us',
      vo: draft.beats,
    };

    const nextScenes: ModularVoxSpec = {
      projectId: slug,
      compositionId: compId,
      title,
      artist,
      year: draft.year || year,
      bpm: draft.bpm || 96,
      durationSec: draft.durationSec,
      coverFile: 'cover.jpg',
      narrativeArc: draft.narrativeArc,
      onScreenCards: draft.onScreenCards,
      scenes: draft.scenes,
      voFallback: draft.beats.map((b) => ({ text: b.text, start: b.start, end: b.end })),
    };

    const nextSfx: SfxPlanJson = {
      master: `remotion/out/${compId}-voiced.mp4`,
      master_fps: 30,
      catalog: 'media/library/sfx/catalog.json',
      render: {
        preview: `remotion/out/${compId}-voiced.mp4`,
        out: `vox-shorts/${slug}/output/${shotFolder}-sfx.mp4`,
        end_s: draft.durationSec,
        duck: false,
      },
      note: 'Generated from Shorts Studio AI draft',
      events: draft.sfxEvents,
    };

    const cardsMd = draft.onScreenCards
      .map((c) => `- ${c.fromSec.toFixed(2)}s [${c.variant}]: ${c.kicker ? `${c.kicker} | ` : ''}${c.text}`)
      .join('\n');
    const beatsMd = draft.beats
      .map((b) => `- **${b.beat}** (${b.start.toFixed(1)}s–${b.end.toFixed(1)}s): ${b.text}`)
      .join('\n');
    const arcSection = draft.narrativeArc
      ? `\n## Arco Narrativo\n${draft.narrativeArc}\n`
      : '';
    const scriptMd = `# ${artist} — ${title}${year ? ` (${year})` : ''}\n${arcSection}\n## On-Screen Cards\n${cardsMd}\n\n## Guion (${draft.wordCount} palabras · ~${draft.durationSec.toFixed(0)}s)\n${beatsMd}\n`;

    const saved = saveShortProject(slug, {
      scriptMd,
      beats: nextBeats,
      scenes: nextScenes,
      sfxPlan: nextSfx,
      musicBed: draft.musicBed,
      hookOptions: draft.hookOptions,
    });

    return NextResponse.json({ draft, project: saved });
  } catch (err: unknown) {
    const e = err as Error;
    console.error('[shorts/generate-script]', e);
    return NextResponse.json(
      { error: e.message || 'Error generando guion con Gemini' },
      { status: 500 }
    );
  }
}
