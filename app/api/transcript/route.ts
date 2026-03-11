import { NextRequest, NextResponse } from 'next/server';
import { fetchTranscript } from '@/lib/youtube';

export async function POST(req: NextRequest) {
  try {
    const { videoId } = await req.json();

    if (!videoId || typeof videoId !== 'string') {
      return NextResponse.json(
        { error: 'Missing or invalid videoId.' },
        { status: 400 },
      );
    }

    const transcript = await fetchTranscript(videoId.trim());
    return NextResponse.json({ transcript });
  } catch (err: unknown) {
    const message =
      err instanceof Error
        ? err.message
        : 'Failed to fetch transcript. It may be disabled for this video.';
    return NextResponse.json({ error: message }, { status: 422 });
  }
}

