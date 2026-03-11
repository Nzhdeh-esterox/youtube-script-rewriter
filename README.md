# YouTube Script Generator

An AI-powered scriptwriting tool that takes a YouTube video as source material and generates a completely original script for your own channel — same structure, totally different words.

---

## What it does

Paste any YouTube video URL, drop in its transcript, describe your topic and channel voice, and the app will produce:

- A summary of what the source video is actually about
- A breakdown of how that video was structured
- A brand-new title, hook, outline, and full script tailored to your topic and audience

The AI borrows the *shape* of the source video — the pacing, the hook technique, the section flow — but writes everything from scratch. No plagiarism, just structural inspiration.

---

## Getting started

**1. Clone and install**

```bash
git clone <your-repo-url>
cd youtube-script-rewriter
npm install
```

**2. Add your OpenAI API key**

Create a `.env.local` file in the project root:

```
OPENAI_API_KEY=sk-...
```

**3. Run the dev server**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and you're good to go.

---

## How to use it

1. **Paste a YouTube URL** — the video will preview inline once it's recognised
2. **Get the transcript** — hit *Auto-extract* to pull captions automatically, or paste manually if auto-extract doesn't work (some videos have captions disabled)
3. **Fill in the creative brief** — your new topic, channel voice/style, target audience, any extra guidance, and how long you want the script to be
4. **Click Generate Script** — the output section will populate with a source summary, outline, and full spoken script
5. **Copy and go** — use the Copy Script button to grab the full script to your clipboard

---

## Tech stack

| Layer | Tool |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| AI | OpenAI `gpt-4o` |
| Transcript | `youtube-transcript` |

---

## Project structure

```
app/
  page.tsx                  # Main UI (single page)
  api/
    generate/route.ts       # POST /api/generate — script generation
    transcript/route.ts     # POST /api/transcript — auto-extract captions
lib/
  types.ts                  # Shared TypeScript interfaces
  youtube.ts                # YouTube URL parsing + transcript fetching
```

---

## Notes

- The app does **not** produce a video — it produces a script for a video you'll record yourself.
- Transcript auto-extraction works for most public videos that have captions enabled. Manual paste always works as a fallback.
- Script generation uses `gpt-4o` and typically takes 15–30 seconds depending on the requested length.

