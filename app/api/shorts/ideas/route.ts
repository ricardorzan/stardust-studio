import { NextResponse } from 'next/server';
import {
  addSongIdea,
  listSongIdeas,
  removeSongIdea,
  suggestSongIdeasWithAi,
} from '@/lib/shortsIdeas';

export async function GET() {
  try {
    const ideas = listSongIdeas();
    return NextResponse.json({ ideas });
  } catch (err: unknown) {
    const e = err as Error;
    return NextResponse.json({ error: e.message || 'Error listando ideas' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (body?.action === 'suggest') {
      const ideas = await suggestSongIdeasWithAi(Number(body.count) || 4);
      return NextResponse.json({ ideas });
    }

    const ideas = addSongIdea({
      title: String(body?.title || ''),
      artist: String(body?.artist || ''),
      year: body?.year ? Number(body.year) : undefined,
      coverUrl: body?.coverUrl ? String(body.coverUrl) : undefined,
      hookHint: body?.hookHint ? String(body.hookHint) : undefined,
    });
    return NextResponse.json({ ideas });
  } catch (err: unknown) {
    const e = err as Error;
    return NextResponse.json({ error: e.message || 'Error guardando idea' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const url = new URL(req.url);
    const id = url.searchParams.get('id') || '';
    if (!id) {
      return NextResponse.json({ error: 'Falta id de la idea.' }, { status: 400 });
    }
    const ideas = removeSongIdea(id);
    return NextResponse.json({ ideas });
  } catch (err: unknown) {
    const e = err as Error;
    return NextResponse.json({ error: e.message || 'Error eliminando idea' }, { status: 500 });
  }
}
