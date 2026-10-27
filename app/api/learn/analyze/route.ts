import { NextResponse } from 'next/server';
import { getOrGenerateSongAnalysis } from '@/lib/learnAnalyzer';
import { fetchLyricsFromLRCLIB, parseLRC, generateEstimatedTimings } from '@/lib/lyricsScraper';
import { fetchGeniusLyrics } from '@/lib/geniusClient';
import { LyricLine } from '@/types/lyrics';
import path from 'path';
import fs from 'fs';
import { execFile } from 'child_process';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

async function tryDownloadAudio(artist: string, title: string): Promise<string | undefined> {
  const downloadDir = path.join(process.cwd(), 'public', 'downloads', 'audios');
  if (!fs.existsSync(downloadDir)) {
    fs.mkdirSync(downloadDir, { recursive: true });
  }

  const safeArtist = (artist || '').trim().replace(/[\\/:*?"<>|]/g, '').slice(0, 50);
  const safeTitle = (title || 'audio').trim().replace(/[\\/:*?"<>|]/g, '').slice(0, 60);
  const fileBaseName = safeArtist ? `${safeArtist} - ${safeTitle}` : safeTitle;

  // 1. Verificar si ya existe en disco
  try {
    const existing = fs.readdirSync(downloadDir);
    const directMatch = existing.find(
      (f) =>
        f.toLowerCase().includes(safeTitle.toLowerCase()) &&
        (!safeArtist || f.toLowerCase().includes(safeArtist.toLowerCase().split(' ')[0]))
    );
    if (directMatch) {
      return `/downloads/audios/${directMatch}`;
    }
  } catch {}

  const ytdlpPath = path.join(process.cwd(), 'bin', 'yt-dlp.exe');
  if (!fs.existsSync(ytdlpPath)) return undefined;

  try {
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

    const { stdout } = await execFileAsync(ytdlpPath, baseArgs, { timeout: 60000 });
    const lines = stdout.trim().split('\n').map((l) => l.trim()).filter((l) => l.length > 0);
    const downloadedFilePath = lines.pop();

    if (downloadedFilePath && fs.existsSync(downloadedFilePath)) {
      const fileName = path.basename(downloadedFilePath);
      return `/downloads/audios/${fileName}`;
    }
  } catch (err) {
    console.warn('Audio background download failed in learn/analyze:', err);
  }
  return undefined;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      title,
      artist,
      geniusUrl,
      coverUrl,
      audioUrl: directAudioUrl,
      lyrics: directLyrics,
    } = body;

    if (!title) {
      return NextResponse.json(
        { error: 'Debes proporcionar al menos el título de la canción.' },
        { status: 400 }
      );
    }

    let resolvedLyrics: LyricLine[] = Array.isArray(directLyrics) ? directLyrics : [];
    let resolvedAudioUrl = directAudioUrl;

    // 1. Si no se pasaron letras pre-cargadas, buscarlas en LRCLIB / Genius
    if (resolvedLyrics.length === 0) {
      const lrclibRes = await fetchLyricsFromLRCLIB(title, artist || '');
      if (lrclibRes?.syncedLyrics) {
        resolvedLyrics = parseLRC(lrclibRes.syncedLyrics);
      } else if (lrclibRes?.plainLyrics) {
        resolvedLyrics = generateEstimatedTimings(lrclibRes.plainLyrics.split('\n'));
      } else if (geniusUrl) {
        const geniusRaw = await fetchGeniusLyrics(geniusUrl);
        if (geniusRaw) {
          resolvedLyrics = generateEstimatedTimings(geniusRaw.split('\n'));
        }
      }
    }

    if (resolvedLyrics.length === 0) {
      return NextResponse.json(
        { error: 'No se pudieron recuperar las letras para esta canción.' },
        { status: 404 }
      );
    }

    // 2. Si no hay audio aún, intentar descargarlo en segundo plano si está yt-dlp disponible
    if (!resolvedAudioUrl && artist && title) {
      resolvedAudioUrl = await tryDownloadAudio(artist, title);
    }

    // 3. Generar o recuperar análisis lingüístico desde caché o Gemini
    const analysis = await getOrGenerateSongAnalysis(
      title,
      artist || 'Unknown Artist',
      resolvedLyrics,
      resolvedAudioUrl,
      coverUrl
    );

    return NextResponse.json({
      success: true,
      analysis,
    });
  } catch (error) {
    console.error('Error en /api/learn/analyze:', error);
    return NextResponse.json(
      { error: 'Error al procesar el análisis lingüístico de la canción.' },
      { status: 500 }
    );
  }
}
