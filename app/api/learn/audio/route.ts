import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';
import { execFile } from 'child_process';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { artist, title } = body;

    if (!title) {
      return NextResponse.json({ error: 'Falta título de la canción' }, { status: 400 });
    }

    const downloadDir = path.join(process.cwd(), 'public', 'downloads', 'audios');
    if (!fs.existsSync(downloadDir)) {
      fs.mkdirSync(downloadDir, { recursive: true });
    }

    const safeArtist = (artist || '').trim().replace(/[\\/:*?"<>|]/g, '').slice(0, 50);
    const safeTitle = (title || 'audio').trim().replace(/[\\/:*?"<>|]/g, '').slice(0, 60);
    const fileBaseName = safeArtist ? `${safeArtist} - ${safeTitle}` : safeTitle;

    // 1. Buscar si ya existe un archivo coincidente en disco
    const existing = fs.readdirSync(downloadDir);
    const directMatch = existing.find(
      (f) =>
        f.toLowerCase().includes(safeTitle.toLowerCase()) &&
        (!safeArtist || f.toLowerCase().includes(safeArtist.toLowerCase().split(' ')[0]))
    );

    if (directMatch) {
      const audioUrl = `/downloads/audios/${directMatch}`;
      updateLearnCache(artist, title, audioUrl);
      return NextResponse.json({ success: true, audioUrl });
    }

    // 2. Descargar con yt-dlp usando ba[ext=m4a]/ba[ext=mp3]/ba/b (no requiere ffmpeg)
    const ytdlpPath = path.join(process.cwd(), 'bin', 'yt-dlp.exe');
    if (!fs.existsSync(ytdlpPath)) {
      return NextResponse.json(
        { error: 'Motor de audio yt-dlp no disponible en el servidor.' },
        { status: 500 }
      );
    }

    const outputTemplate = path.join(downloadDir, `${fileBaseName}.%(ext)s`);
    const nodeRuntimeArg = process.execPath ? `node:${process.execPath}` : 'node';
    const query = `ytsearch1:${artist ? artist + ' - ' : ''}${title} audio`;

    const baseArgs = [
      '--js-runtimes',
      nodeRuntimeArg,
      '--no-playlist',
      '-f',
      'ba[ext=m4a]/ba[ext=mp3]/ba/b',
      '-o',
      outputTemplate,
      '--print',
      'after_move:filepath',
      query,
    ];

    const { stdout } = await execFileAsync(ytdlpPath, baseArgs, { timeout: 65000 });
    const lines = stdout.trim().split('\n').map((l) => l.trim()).filter((l) => l.length > 0);
    const downloadedFilePath = lines.pop();

    if (downloadedFilePath && fs.existsSync(downloadedFilePath)) {
      const fileName = path.basename(downloadedFilePath);
      const audioUrl = `/downloads/audios/${fileName}`;
      updateLearnCache(artist, title, audioUrl);
      return NextResponse.json({ success: true, audioUrl });
    }

    return NextResponse.json(
      { error: 'No se pudo descargar la pista de audio oficial.' },
      { status: 404 }
    );
  } catch (err: unknown) {
    const error = err as Error;
    console.error('Error en /api/learn/audio:', error);
    return NextResponse.json(
      { error: error?.message || 'Error al procesar audio' },
      { status: 500 }
    );
  }
}

function updateLearnCache(artist: string, title: string, audioUrl: string) {
  try {
    const safeKey = `${artist || ''}_${title || ''}`.toLowerCase().replace(/[^a-z0-9]/g, '_');
    const cachePath = path.join(process.cwd(), '.cache', 'learn', `${safeKey}.json`);
    if (fs.existsSync(cachePath)) {
      const data = JSON.parse(fs.readFileSync(cachePath, 'utf-8'));
      data.audioUrl = audioUrl;
      fs.writeFileSync(cachePath, JSON.stringify(data, null, 2), 'utf-8');
    }
  } catch (e) {
    console.warn('No se pudo actualizar caché con audioUrl:', e);
  }
}
