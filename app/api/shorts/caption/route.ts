import { NextResponse } from 'next/server';
import { generateSocialCopy } from '@/lib/shortsAi';
import {
  appendInstagramLog,
  getShortProject,
} from '@/lib/shortsBridge';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const action = String(body.action || 'generate');
    const slug = String(body.slug || '');
    const project = getShortProject(slug);
    if (!project) {
      return NextResponse.json({ error: 'Proyecto no encontrado.' }, { status: 404 });
    }

    if (action === 'log') {
      const hookCard = project.scenes?.onScreenCards?.[0]?.text || '';
      const res = appendInstagramLog({
        slug,
        title: project.title,
        artist: project.artist,
        hookFormula: body.hookFormula || project.hookOptions?.[0]?.formula,
        onScreenHook: body.onScreenHook || hookCard,
      });
      return NextResponse.json(res);
    }

    const social = await generateSocialCopy({
      title: project.title,
      artist: project.artist,
      scriptMd: project.scriptMd,
      hookCard: project.scenes?.onScreenCards?.[0]?.text,
    });
    return NextResponse.json({ social });
  } catch (err: unknown) {
    const e = err as Error;
    return NextResponse.json(
      { error: e.message || 'Error generando copy social' },
      { status: 500 }
    );
  }
}
