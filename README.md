# Explainer Studio (`Drfrostys/youtube`)

Pure-code, deterministic YouTube explainer, 3D developer launch, CLI demo, and 9:16 Shorts video template studio—with zero AI generation cost, zero uploads, and full offline execution.

## Live Demo & Offline Downloads

- **Live Public Demo (GitHub Pages):** https://drfrostys.github.io/youtube/
- **Standalone Offline HTML (`v1.0.0`):** https://github.com/Drfrostys/youtube/releases/download/v1.0.0/explainer-studio-offline.html
- **SHA-256 Checksum (`v1.0.0`):** https://github.com/Drfrostys/youtube/releases/download/v1.0.0/SHA256SUMS.txt
- **All GitHub Releases:** https://github.com/Drfrostys/youtube/releases

Verify the standalone offline bundle before opening via `file://`:

```bash
sha256sum -c SHA256SUMS.txt
```

## Rendered Sample Frames (Pure Code)

| 3D Developer Launch (`#001`) | CLI & Terminal Demo (`#033`) |
| --- | --- |
| ![3D Stack Release deterministic frame](docs/showcase-3d.png) | ![CLI Scaffold Demo deterministic frame](docs/showcase-cli.png) |

## What Is Included

- **132 deterministic templates across 6 categories** (`src/templates/catalog.ts`):
  - **32** `3D Launches` (`3d-launch`) — isometric & perspective 3D cuboids, monolith stacks, orbiting microservice clusters, and rising benchmark pillars (`src/engine/math3d.ts`)
  - **24** `CLI Demos` (`cli-demo`) — typing command runners, test suite passes, slim container builds, latency traces, and live code diffs
  - **24** `Shorts (9:16)` (`shorts`) — vertical hook stacks, Myth vs Fact cards, speed countdowns, and developer workflow tips
  - **20** `Data & Charts` (`data-viz`) — horizontal bar races, draw-on growth curves, and animated donut ratios
  - **20** `Explainers & Diagrams` (`explainer`) — animated node packet graphs and paper/marker editorial callouts
  - **12** `Hooks & End Cards` (`thumbnail`) — bold diagonal opener slates and metric reveals
- **Zero AI generation cost**: Every frame `renderSceneFrame(ctx, w, h, template, props, progress)` is computed deterministically in pure TypeScript + HTML5 Canvas 2D with seeded pseudo-random math (`src/engine/math.ts`) and zero `Math.random()` or external APIs.
- **Interactive Live Studio**: Edit headlines, subtitles, badges, metrics, CLI commands, item lists, colors, playback speed (`0.5x–2.0x`), and aspect ratio (`16:9` or `9:16`) in real time.
- **Local In-Memory Exports**:
  - Export exact current frame as `.png`
  - Record animated loop locally as `.webm` (via `canvas.captureStream` + `MediaRecorder` where supported by browser)
  - Export deterministic scene configuration as `.json`
- **Trilingual with Full Arabic RTL**: Instant language switching between **English (`EN`)**, **French (`FR`)**, and **Arabic (`عربي`, full `dir="rtl"` layout)**.

## Offline Build and Usage

Requirements: Node.js 22+ and npm.

```bash
npm install
npm run build
```

This generates two offline outputs in `dist/`:
1. **Standalone single-file offline studio**: `dist/explainer-studio-offline.html` (open directly via `file://` in any modern browser)
2. **Static web build**: `dist/index.html` + `dist/assets/` (serve locally with `npm run preview` on `http://127.0.0.1:4174`)

## Test and CI Commands

```bash
# TypeScript strict check + Vitest unit tests (catalog counts, determinism, 3D math, EN/FR/AR i18n)
npm test

# Production web build + standalone offline HTML bundle
npm run build

# Desktop & mobile Playwright E2E verification (132 template filtering, deterministic frame checks,
# Arabic RTL layout, PNG/JSON export verification via pngjs, zero network requests, and file:// test)
npm run test:e2e
```

GitHub Actions workflows in `.github/workflows/`:
- [ci.yml](.github/workflows/ci.yml): Typecheck, unit tests, production + offline build, and desktop/mobile Playwright checks.
- [pages.yml](.github/workflows/pages.yml): Automated deployment to GitHub Pages (`https://drfrostys.github.io/youtube/`).
- [release.yml](.github/workflows/release.yml): Reproducible tag-triggered (`v*`) build, E2E verification, SHA-256 checksum generation, and GitHub Release publication.

## Limitations

- Browser `MediaRecorder` WebM recording availability and supported codecs depend on the user's browser environment; deterministic PNG frame and JSON preset export work across modern browsers.
- Templates are rendered using local system UI, serif, and monospace fonts so zero remote fonts are requested.

## License

[MIT](LICENSE)
