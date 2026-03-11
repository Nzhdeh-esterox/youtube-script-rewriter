import { YoutubeTranscript } from 'youtube-transcript';

/**
 * Parse a YouTube URL string and extract the video ID.
 * Supports youtube.com, m.youtube.com and youtu.be formats.
 */
export function parseYouTubeUrl(input: string): string | null {
  if (!input.trim()) return null;
  try {
    const url = new URL(input.trim());
    if (url.hostname.includes('youtu.be')) {
      const id = url.pathname.slice(1);
      return id || null;
    }
    if (
      url.hostname.includes('youtube.com') ||
      url.hostname.includes('m.youtube.com')
    ) {
      return url.searchParams.get('v');
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Fetch the full transcript for a YouTube video and return it as plain text.
 * Throws if the transcript cannot be retrieved.
 */
export async function fetchTranscript(videoId: string): Promise<string> {
  const segments = await YoutubeTranscript.fetchTranscript(videoId);
  if (!segments || segments.length === 0) {
    throw new Error('No transcript available for this video.');
  }
  return segments.map((s) => s.text).join(' ');
}

