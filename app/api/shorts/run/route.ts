import { NextResponse } from 'next/server';
import {
  startGate1QaJob,
  startGate2RenderJob,
  startRenderVideoJob,
  startRerollImageJob,
} from '@/lib/shortsBridge';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const slug = String(body.slug || '');
    const action = String(body.action || '');

    if (!slug) {
      return NextResponse.json({ error: 'Falta slug del proyecto.' }, { status: 400 });
    }

    if (action === 'gate1_qa') {
      const job = startGate1QaJob(slug, {
        youtubeUrl: body.youtubeUrl,
        imageModel: body.imageModel === 'pro' ? 'pro' : 'fast',
        forceImages: Boolean(body.forceImages),
      });
      return NextResponse.json({ job });
    }

    if (action === 'reroll_image') {
      const job = startRerollImageJob(slug, {
        sceneId: String(body.sceneId || ''),
        prompt: String(body.prompt || ''),
        model: body.model === 'pro' ? 'pro' : 'fast',
      });
      return NextResponse.json({ job });
    }

    if (action === 'render_video') {
      const origin = new URL(req.url).origin;
      const job = startRenderVideoJob(slug, { origin });
      return NextResponse.json({ job });
    }

    if (action === 'gate2_render' || action === 'generate_voice') {
      const origin = new URL(req.url).origin;
      const job = startGate2RenderJob(slug, {
        musicBed: body.musicBed !== undefined ? String(body.musicBed) : undefined,
        origin,
      });
      return NextResponse.json({ job });
    }

    return NextResponse.json({ error: `Acción no reconocida: ${action}` }, { status: 400 });
  } catch (err: unknown) {
    const e = err as Error;
    return NextResponse.json({ error: e.message || 'Error iniciando job' }, { status: 500 });
  }
}
