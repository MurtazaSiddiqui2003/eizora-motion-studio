# Eizora Motion Studio

A browser-based motion graphics editor by Eizora Labs.

**Build 0.1.0 — Foundation**

The first foundation release establishes the editor shell and a working local composition workflow:
- 16:9 composition canvas with selectable text, shape, and imported-image layers
- Layer inspector for names, text, colors, position, visibility, and timing
- Timeline with clips, playhead scrubbing, playback, and adjustable duration
- Local project export as a portable `.eizora.json` file
- Current-frame PNG export

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Product direction

Eizora Motion Studio aims to become a practical, browser-based motion design tool with a scene canvas, layers, timeline, keyframe animation, preview, and media export. The current build is an early functional foundation, not a finished video editor.

## Stack

- React + TypeScript
- Vite
- CSS
- Lucide icons

No paid APIs or backend services are required for the foundation.
