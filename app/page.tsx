'use client';

import { useState, useMemo, useCallback } from 'react';
import type { GenerateResponse } from '@/lib/types';

// ─── Types ───────────────────────────────────────────────────────────────────

type LengthOption = 'short' | 'medium' | 'long';

type ParsedYouTube = {
  videoId: string;
  embedUrl: string;
  watchUrl: string;
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function parseYouTubeUrl(input: string): ParsedYouTube | null {
  if (!input.trim()) return null;
  try {
    const url = new URL(input.trim());
    if (url.hostname.includes('youtu.be')) {
      const videoId = url.pathname.slice(1).split('?')[0];
      if (!videoId) return null;
      return {
        videoId,
        embedUrl: `https://www.youtube.com/embed/${videoId}`,
        watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
      };
    }
    if (
      url.hostname.includes('youtube.com') ||
      url.hostname.includes('m.youtube.com')
    ) {
      const videoId = url.searchParams.get('v');
      if (!videoId) return null;
      return {
        videoId,
        embedUrl: `https://www.youtube.com/embed/${videoId}`,
        watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
      };
    }
    return null;
  } catch {
    return null;
  }
}

// ─── Small UI atoms ───────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block px-2 py-0.5 rounded-md bg-slate-700 text-slate-300 text-xs font-mono">
      {children}
    </span>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
      {children}
    </section>
  );
}

function CardHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="space-y-1">
      <h2 className="text-lg font-semibold text-white">{title}</h2>
      <p className="text-sm text-slate-400">{description}</p>
    </div>
  );
}

function FieldLabel({
  htmlFor,
  children,
}: {
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <label
      className="block text-sm font-medium text-slate-300"
      htmlFor={htmlFor}
    >
      {children}
    </label>
  );
}

const inputCls =
  'w-full rounded-lg bg-slate-800 border border-slate-700 px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition';

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function HomePage() {
  // Source material
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [transcript, setTranscript] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractError, setExtractError] = useState('');

  // Creative brief
  const [topic, setTopic] = useState('');
  const [style, setStyle] = useState('');
  const [audience, setAudience] = useState('');
  const [guidance, setGuidance] = useState('');
  const [length, setLength] = useState<LengthOption>('medium');

  // Generation state
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const [output, setOutput] = useState<GenerateResponse | null>(null);

  // Copy state
  const [copied, setCopied] = useState(false);

  const parsedVideo = useMemo(() => parseYouTubeUrl(youtubeUrl), [youtubeUrl]);

  // ── Extract transcript ──────────────────────────────────────────────────────

  const handleExtract = useCallback(async () => {
    if (!parsedVideo) return;
    setIsExtracting(true);
    setExtractError('');
    try {
      const res = await fetch('/api/transcript', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ videoId: parsedVideo.videoId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setExtractError(data.error ?? 'Failed to extract transcript.');
      } else {
        setTranscript(data.transcript);
      }
    } catch {
      setExtractError('Network error while extracting transcript.');
    } finally {
      setIsExtracting(false);
    }
  }, [parsedVideo]);

  // ── Generate script ────────────────────────────────────────────────────────

  const handleGenerate = useCallback(async () => {
    setError('');
    setOutput(null);
    setIsGenerating(true);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          youtubeUrl,
          transcript,
          topic,
          style,
          audience,
          guidance,
          length,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Something went wrong. Please try again.');
      } else {
        setOutput(data as GenerateResponse);
      }
    } catch {
      setError('Network error. Please check your connection and try again.');
    } finally {
      setIsGenerating(false);
    }
  }, [youtubeUrl, transcript, topic, style, audience, guidance, length]);

  // ── Copy script ────────────────────────────────────────────────────────────

  const handleCopy = useCallback(() => {
    if (!output) return;
    navigator.clipboard.writeText(output.generatedScript).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [output]);

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 px-4 py-12">
      <div className="max-w-3xl mx-auto space-y-8">

        {/* ── Hero ─────────────────────────────────────────────────────────── */}
        <header className="text-center space-y-4">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold tracking-widest uppercase bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
            AI Scriptwriting Agent
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold text-white leading-tight">
            YouTube Script Generator
          </h1>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            Paste a source video, describe your angle, and get a fully original
            script tailored to your channel&apos;s voice and audience.
          </p>
        </header>

        {/* ── Card 1 · Source Material ──────────────────────────────────────── */}
        <Card>
          <CardHeader
            title="Source Material"
            description="Provide the YouTube video whose structure will inspire the new script."
          />

          {/* YouTube URL */}
          <div className="space-y-1.5">
            <FieldLabel htmlFor="youtube-url">YouTube URL</FieldLabel>
            <input
              id="youtube-url"
              type="url"
              value={youtubeUrl}
              onChange={(e) => {
                setYoutubeUrl(e.target.value);
                setExtractError('');
              }}
              placeholder="https://www.youtube.com/watch?v=..."
              className={inputCls}
            />
          </div>

          {/* Embed preview */}
          {parsedVideo && (
            <div className="space-y-1.5">
              <p className="text-xs text-slate-500 font-mono">
                Video ID: {parsedVideo.videoId}
              </p>
              <div className="relative w-full rounded-xl overflow-hidden bg-black aspect-video border border-slate-700">
                <iframe
                  src={parsedVideo.embedUrl}
                  title="YouTube preview"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full"
                />
              </div>
            </div>
          )}

          {/* Transcript */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <FieldLabel htmlFor="transcript">Transcript</FieldLabel>
              {parsedVideo && (
                <button
                  type="button"
                  onClick={handleExtract}
                  disabled={isExtracting}
                  className="text-xs font-medium text-indigo-400 hover:text-indigo-300 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  {isExtracting ? 'Extracting…' : '⬇ Auto-extract'}
                </button>
              )}
            </div>
            <textarea
              id="transcript"
              rows={7}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="Paste the video transcript here, or use Auto-extract if available…"
              className={`${inputCls} resize-none`}
            />
            {extractError && (
              <p className="text-xs text-red-400 mt-1">{extractError}</p>
            )}
            <p className="text-xs text-slate-600">
              Auto-extract works for most public videos with captions. Manual paste always works as a fallback.
            </p>
          </div>
        </Card>

        {/* ── Card 2 · Creative Direction ───────────────────────────────────── */}
        <Card>
          <CardHeader
            title="Creative Direction"
            description="Shape the tone, angle, and scope of the generated script."
          />

          {/* New Topic */}
          <div className="space-y-1.5">
            <FieldLabel htmlFor="topic">New Topic <span className="text-red-400">*</span></FieldLabel>
            <input
              id="topic"
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. How compound interest actually works"
              className={inputCls}
            />
          </div>

          {/* Channel Voice / Style */}
          <div className="space-y-1.5">
            <FieldLabel htmlFor="style">Channel Voice / Style</FieldLabel>
            <input
              id="style"
              type="text"
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              placeholder="e.g. Conversational, data-driven, no fluff"
              className={inputCls}
            />
          </div>

          {/* Target Audience */}
          <div className="space-y-1.5">
            <FieldLabel htmlFor="audience">Target Audience</FieldLabel>
            <input
              id="audience"
              type="text"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              placeholder="e.g. Young professionals new to investing"
              className={inputCls}
            />
          </div>

          {/* Additional Guidance */}
          <div className="space-y-1.5">
            <FieldLabel htmlFor="guidance">Additional Guidance</FieldLabel>
            <textarea
              id="guidance"
              rows={3}
              value={guidance}
              onChange={(e) => setGuidance(e.target.value)}
              placeholder="Any extra context, key points to include, things to avoid…"
              className={`${inputCls} resize-none`}
            />
          </div>

          {/* Desired Length */}
          <div className="space-y-1.5">
            <FieldLabel htmlFor="length">Desired Length</FieldLabel>
            <select
              id="length"
              value={length}
              onChange={(e) => setLength(e.target.value as LengthOption)}
              className={`${inputCls} appearance-none cursor-pointer`}
            >
              <option value="short">Short · ~3–5 min</option>
              <option value="medium">Medium · ~7–10 min</option>
              <option value="long">Long · ~12–15 min</option>
            </select>
          </div>

          {/* Generate button */}
          <button
            type="button"
            disabled={isGenerating}
            onClick={handleGenerate}
            className="w-full mt-1 py-3 rounded-xl font-semibold text-sm bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white transition flex items-center justify-center gap-2"
          >
            {isGenerating ? (
              <>
                <svg
                  className="animate-spin h-4 w-4 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8H4z"
                  />
                </svg>
                Generating…
              </>
            ) : (
              'Generate Script'
            )}
          </button>
        </Card>

        {/* ── Card 3 · Generated Output ─────────────────────────────────────── */}
        <Card>
          <div className="flex items-start justify-between gap-4">
            <CardHeader
              title="Generated Output"
              description="Your script will appear here once generated."
            />
            {output && (
              <div className="flex gap-2 flex-shrink-0">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-700 hover:bg-slate-600 text-slate-200 transition"
                >
                  {copied ? (
                    <>
                      <svg className="w-3.5 h-3.5 text-green-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                      Copied!
                    </>
                  ) : (
                    <>
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-4 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      Copy Script
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white transition"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Regenerate
                </button>
              </div>
            )}
          </div>

          {/* Error state */}
          {error && (
            <div className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3">
              <svg className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm text-red-300">{error}</p>
            </div>
          )}

          {/* Empty state */}
          {!output && !error && (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 bg-slate-800/40 py-16 text-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-slate-400"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
                  />
                </svg>
              </div>
              <p className="text-sm text-slate-500 font-medium">No script generated yet</p>
              <p className="text-xs text-slate-600 max-w-xs">
                Fill in the fields above and click{' '}
                <span className="text-slate-400 font-medium">Generate Script</span> to get started.
              </p>
            </div>
          )}

          {/* Output sections */}
          {output && (
            <div className="space-y-6">

              {/* Source Summary */}
              <div className="space-y-2">
                <SectionLabel>Source Summary</SectionLabel>
                <p className="text-sm text-slate-300 leading-relaxed">{output.sourceSummary}</p>
              </div>

              {/* Source Structure */}
              <div className="space-y-2">
                <SectionLabel>Source Structure</SectionLabel>
                <ol className="space-y-1.5">
                  {output.sourceStructure.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                      <span className="flex-shrink-0 w-5 h-5 rounded-full bg-slate-700 text-slate-400 text-xs flex items-center justify-center font-medium mt-0.5">
                        {i + 1}
                      </span>
                      {item}
                    </li>
                  ))}
                </ol>
              </div>

              <div className="border-t border-slate-800" />

              {/* Generated Title */}
              <div className="space-y-2">
                <SectionLabel>Generated Title</SectionLabel>
                <p className="text-base font-semibold text-white">{output.generatedTitle}</p>
              </div>

              {/* Generated Hook */}
              <div className="space-y-2">
                <SectionLabel>Hook · First 30–60 sec</SectionLabel>
                <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {output.generatedHook}
                </p>
              </div>

              {/* Generated Outline */}
              <div className="space-y-2">
                <SectionLabel>Outline</SectionLabel>
                <ol className="space-y-1.5">
                  {output.generatedOutline.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                      <span className="flex-shrink-0 w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 text-xs flex items-center justify-center font-medium mt-0.5">
                        {i + 1}
                      </span>
                      {item}
                    </li>
                  ))}
                </ol>
              </div>

              {/* Full Script */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <SectionLabel>Full Script</SectionLabel>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="text-xs text-indigo-400 hover:text-indigo-300 transition"
                  >
                    {copied ? 'Copied ✓' : 'Copy'}
                  </button>
                </div>
                <div className="relative rounded-xl bg-slate-800 border border-slate-700 p-4">
                  <pre className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap font-sans overflow-x-auto">
                    {output.generatedScript}
                  </pre>
                </div>
              </div>

            </div>
          )}
        </Card>

      </div>
    </div>
  );
}
