import { NextResponse } from 'next/server';
import { getShortJob } from '@/lib/shortsBridge';

export async function GET(
  _req: Request,
  context: { params: Promise<{ jobId: string }> }
) {
  const { jobId } = await context.params;
  const job = getShortJob(jobId);
  if (!job) {
    return NextResponse.json({ error: 'Job no encontrado.' }, { status: 404 });
  }
  return NextResponse.json({ job });
}
