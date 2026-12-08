import { NextResponse } from 'next/server';
import {
  createShortProject,
  listShortProjects,
} from '@/lib/shortsBridge';

export async function GET() {
  try {
    const projects = listShortProjects();
    return NextResponse.json({ projects });
  } catch (err: unknown) {
    const e = err as Error;
    return NextResponse.json({ error: e.message || 'Error listando proyectos' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body?.title || !body?.artist) {
      return NextResponse.json({ error: 'Se requiere título y artista.' }, { status: 400 });
    }
    const project = await createShortProject({
      title: String(body.title),
      artist: String(body.artist),
      year: body.year ? Number(body.year) : undefined,
      youtubeUrl: body.youtubeUrl ? String(body.youtubeUrl) : undefined,
      coverUrl: body.coverUrl ? String(body.coverUrl) : undefined,
      mode: body.mode === 'artisan' ? 'artisan' : 'modular',
    });
    return NextResponse.json({ project });
  } catch (err: unknown) {
    const e = err as Error;
    return NextResponse.json({ error: e.message || 'Error creando proyecto' }, { status: 500 });
  }
}
