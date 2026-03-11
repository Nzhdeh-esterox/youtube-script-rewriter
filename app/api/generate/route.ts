import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import type { GenerateRequest, GenerateResponse } from '@/lib/types';

const LENGTH_GUIDE: Record<string, string> = {
  short: '3–5 minutes (~500–800 words)',
  medium: '7–10 minutes (~1 400–2 000 words)',
  long: '12–15 minutes (~2 500–3 500 words)',
};

function buildPrompt(body: GenerateRequest): string {
  const targetLength = LENGTH_GUIDE[body.length] ?? LENGTH_GUIDE.medium;

  return `You are an expert YouTube scriptwriter.

## Your task
Analyse the SOURCE TRANSCRIPT below, extract its structural DNA (topic framing, hook technique, pacing, section order, storytelling devices, call-to-action style), then write a COMPLETELY ORIGINAL new script on the NEW TOPIC described in the CREATIVE BRIEF.

You must NOT copy any sentences, phrases, or unique wording from the source transcript. The new script must be entirely original and adapted to the new topic, audience, and voice.

---
## SOURCE TRANSCRIPT
${body.transcript}

---
## CREATIVE BRIEF
- New topic: ${body.topic}
- Channel voice / style: ${body.style || 'Not specified'}
- Target audience: ${body.audience || 'Not specified'}
- Additional guidance: ${body.guidance || 'None'}
- Desired length: ${targetLength}
- Source video URL: ${body.youtubeUrl || 'Not provided'}

---
## OUTPUT REQUIREMENTS
Respond with ONLY a valid JSON object — no markdown fences, no extra text — matching this exact shape:

{
  "sourceSummary": "<2–4 sentence summary of what the source video covers and its key thesis>",
  "sourceStructure": ["<section label: description>", ...],
  "generatedTitle": "<compelling YouTube title for the new video>",
  "generatedHook": "<first 30–60 seconds of the new script — the hook that grabs viewers>",
  "generatedOutline": ["<section label: one-line description>", ...],
  "generatedScript": "<the full new script, written as spoken dialogue with natural pacing, section breaks labelled in [BRACKETS], and a clear call-to-action at the end>"
}

Rules:
1. sourceStructure should list 4–8 items describing how the source video was structured.
2. generatedOutline should mirror a similar structural pattern adapted to the new topic (4–8 items).
3. generatedScript must be the full spoken script, not bullet points.
4. Maintain the voice and style specified. Do NOT add unsolicited advice.
5. Output valid JSON only.`;
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'OPENAI_API_KEY is not configured on the server.' },
      { status: 500 },
    );
  }

  let body: GenerateRequest;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  if (!body.transcript || !body.transcript.trim()) {
    return NextResponse.json(
      { error: 'Transcript is required. Please paste or extract a transcript before generating.' },
      { status: 400 },
    );
  }

  if (!body.topic || !body.topic.trim()) {
    return NextResponse.json(
      { error: 'New topic is required.' },
      { status: 400 },
    );
  }

  const openai = new OpenAI({ apiKey });

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      response_format: { type: 'json_object' },
      temperature: 0.8,
      messages: [
        {
          role: 'system',
          content:
            'You are an expert YouTube scriptwriter. Always respond with valid JSON only.',
        },
        {
          role: 'user',
          content: buildPrompt(body),
        },
      ],
    });

    const raw = completion.choices[0]?.message?.content ?? '';

    let parsed: GenerateResponse;
    try {
      parsed = JSON.parse(raw) as GenerateResponse;
    } catch {
      return NextResponse.json(
        { error: 'The model returned malformed JSON. Please try again.' },
        { status: 502 },
      );
    }

    return NextResponse.json(parsed);
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'OpenAI request failed.';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

