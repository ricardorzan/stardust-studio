import { NextResponse } from 'next/server';
import {
  getShortProject,
  hydrateModularSpecFromLegacy,
  saveShortProject,
} from '@/lib/shortsBridge';

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const project = getShortProject(slug);
  if (!project) {
    return NextResponse.json({ error: 'Proyecto no encontrado.' }, { status: 404 });
  }
  return NextResponse.json({ project });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  try {
    const body = await req.json();
    if (body.action === 'hydrate_modular') {
      const spec = hydrateModularSpecFromLegacy(slug);
      if (!spec) {
        return NextResponse.json({ error: 'Proyecto no encontrado.' }, { status: 404 });
      }
      const hydrated = getShortProject(slug);
      return NextResponse.json({ project: hydrated, scenes: spec });
    }
    const project = saveShortProject(slug, {
      scriptMd: body.scriptMd,
      beats: body.beats,
      scenes: body.scenes,
      sfxPlan: body.sfxPlan,
      mode: body.mode,
      youtubeUrl: body.youtubeUrl,
      musicBed: body.musicBed,
      hookOptions: body.hookOptions,
    });
    if (!project) {
      return NextResponse.json({ error: 'Proyecto no encontrado.' }, { status: 404 });
    }
    return NextResponse.json({ project });
  } catch (err: unknown) {
    const e = err as Error;
    return NextResponse.json({ error: e.message || 'Error guardando proyecto' }, { status: 500 });
  }
}
