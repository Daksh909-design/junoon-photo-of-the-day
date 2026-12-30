# Junoon — Photo of the Day

A minimal, responsive web application built for **Junoon — The Photography Club of NSUT** recruitment task.

## Features

- **Dynamic Photo of the Day**: Computes daily editions strictly relative to today (`src/data/photos.ts` & `/api/photo-of-the-day`) so **Today** is always the latest edition number, displaying its photograph, title, description, location, photographer credit, and camera EXIF metadata.
- **Community Gallery & Next-Day Contest**: Visitors can switch to **Gallery** mode, upload multiple photos at once (compressed client-side with `canvas` and saved in `localStorage`), filter by category, sort by votes or newest, upvote favorites, and use **Society Pick Mode** to select tomorrow's featured photograph.
- **Edition Switcher & Thumbnail Strip**: Switch seamlessly between Today, Yesterday, and Archive editions using either the top tab switcher or the thumbnail strip beneath the frame, with smooth fade transitions.
- **Interactive Full-Frame Lightbox**: Inspect photographs fullscreen with Previous/Next navigation buttons and keyboard controls (`←`, `→`, `Esc`).
- **Per-Photo Feedback Form & Reflections**: Visitors can rate each frame (1–5), select a highlight tag (`Composition`, `Lighting`, `Storytelling`, `Color & Tone`, `Framing`), mark reflections as Helpful, and post feedback with inline validation and `localStorage` persistence.
- **Official Junoon Branding**: Uses the official Junoon wordmark (clickable to return home to Today's feature) and shutter emblem across the navbar, footer, and favicon.

## Tech Stack

- **Next.js** (App Router)
- **TypeScript**
- **Tailwind CSS**

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Build for Production

```bash
npm run build
npm start
```
