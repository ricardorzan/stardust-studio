import fs from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { resolveSafeAssetPath } from '@/lib/shortsBridge';

const MIME_MAP: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.json': 'application/json; charset=utf-8',
};

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const relPath = searchParams.get('path') || '';
  const diskPath = resolveSafeAssetPath(relPath);

  if (!diskPath) {
    return NextResponse.json({ error: 'Asset no encontrado o ruta no permitida.' }, { status: 404 });
  }

  const ext = path.extname(diskPath).toLowerCase();
  const contentType = MIME_MAP[ext] || 'application/octet-stream';
  const stat = fs.statSync(diskPath);
  const totalSize = stat.size;
  const rangeHeader = req.headers.get('range');

  if (rangeHeader && (ext === '.mp4' || ext === '.mp3' || ext === '.wav')) {
    const match = rangeHeader.match(/bytes=(\d+)-(\d*)/);
    if (match) {
      const start = parseInt(match[1], 10);
      const end = match[2] ? Math.min(parseInt(match[2], 10), totalSize - 1) : totalSize - 1;
      if (start <= end && start < totalSize) {
        const chunkSize = end - start + 1;
        const stream = fs.createReadStream(diskPath, { start, end });
        const webStream = new ReadableStream({
          start(controller) {
            stream.on('data', (chunk) => controller.enqueue(chunk));
            stream.on('end', () => controller.close());
            stream.on('error', (err) => controller.error(err));
          },
          cancel() {
            stream.destroy();
          },
        });
        return new Response(webStream, {
          status: 206,
          headers: {
            'Content-Type': contentType,
            'Content-Range': `bytes ${start}-${end}/${totalSize}`,
            'Accept-Ranges': 'bytes',
            'Content-Length': String(chunkSize),
            'Cache-Control': 'no-store',
          },
        });
      }
    }
  }

  const versionParam = searchParams.get('v');
  const cacheControl = versionParam ? 'private, max-age=60' : 'no-store';

  const stream = fs.createReadStream(diskPath);
  const webStream = new ReadableStream({
    start(controller) {
      stream.on('data', (chunk) => controller.enqueue(chunk));
      stream.on('end', () => controller.close());
      stream.on('error', (err) => controller.error(err));
    },
    cancel() {
      stream.destroy();
    },
  });

  return new Response(webStream, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Content-Length': String(totalSize),
      'Accept-Ranges': 'bytes',
      'Cache-Control': cacheControl,
    },
  });
}
