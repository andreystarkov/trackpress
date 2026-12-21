<p align="center">
  <img src="build/icons/icon.svg" width="88" height="88" alt="">
</p>

<h1 align="center">Trackpress</h1>

<p align="center">
  Edit music tags and artwork in batches, then drag the finished tracks into Telegram Desktop.
</p>

<p align="center">
  <a href="#prepare-your-first-batch">Quick start</a> ·
  <a href="#run-from-source">Run from source</a> ·
  <a href="#desktop-builds">Desktop builds</a> ·
  <a href="https://github.com/andreystarkov/trackpress/actions/workflows/build.yml">Build status</a>
</p>

Trackpress runs on macOS, Windows and Linux. You can give a whole album the same cover and artist while keeping each track’s title. Preview the first selected track, then export new MP3 or FLAC files. Your originals stay untouched.

Local editing works offline. Trackpress never uploads your source audio or sends messages. You decide what to share in Telegram.

## Prepare your first batch

1. **Add tracks.** Drop files into the window or press **Ctrl/Cmd + O**. Trackpress accepts MP3, FLAC, WAV, AIFF, M4A, Ogg, Opus and [other audio formats](src/contracts/constants.ts). You can also paste a SoundCloud track URL if you have permission to download it.
2. **Select and edit.** Use checkboxes, **Ctrl/Cmd** or **Shift** to select tracks. Edit **Title**, **Artist** or **Comment** and drop in a cover image. Fields marked **Different values** keep each track’s original value until you edit them.
3. **Check the preview.** Each track needs a title, artist and cover. Trackpress can fill missing tags from filenames like `Artist - Title.wav`. The preview approximates how Telegram will display the track.
4. **Export.** Choose MP3 or FLAC, then export the selection or the whole queue. Trackpress checks each file with FFprobe and adds a suffix if the destination name already exists.
5. **Share.** Drag **Ready to send** into Telegram Desktop and send the files as music. The handle includes only successful exports from the latest batch. Use **Show in folder** to find them on disk.

**Export before closing the window.** The queue and pending edits live in memory. Cancelling an export keeps completed files on disk. Removing a downloaded track or closing the app clears its temporary audio file.

### Import tags and artwork

Paste a SoundCloud or Bandcamp link below the preview and press **Enter**. To choose which fields to replace, open **Import options** with **Ctrl/Cmd + I**.

| Source | What Trackpress applies |
| --- | --- |
| SoundCloud or Bandcamp track | Available title, artist and artwork |
| SoundCloud playlist | Artwork only |
| Multi-track Bandcamp album | Artist and artwork, preserving individual titles |
| Local audio files | Selected fields from the source files |

Use one source for the entire selection or supply one per track in queue order. Paste multiple links one per line and check the mapping before applying. Imports preserve comments and any fields missing from the source.

### Export quality

- **MP3** — Original MP3 audio stays in MP3 and is copied without re-encoding, even in a mixed selection. Other audio converted to MP3 uses 320 kbps, 44.1 kHz stereo.
- **FLAC** — Matching FLAC streams are copied. Conversion preserves the decoded audio, including any loss of quality from earlier encoding.
- **Artwork** — Trackpress crops the front cover to a 320 × 320 JPEG and embeds it in ID3v2.3 or FLAC metadata. It also removes trailing audio extensions from artist and title tags.

### Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| Ctrl/Cmd + O | Add audio files |
| Ctrl/Cmd + I | Open import options |
| ↑ / ↓ | Move through the queue |
| Shift + click | Select a range |
| Ctrl/Cmd + A | Select all tracks in the queue |
| Delete / Backspace | Open the removal dialog |

Trackpress follows your system appearance by default. You can also choose a light or dark theme. The interface uses the first supported language in your system preferences, English or Russian, with English as the fallback.

## Run from source

Use Node.js 22.22 and npm 11.

```sh
git clone https://github.com/andreystarkov/trackpress.git
cd trackpress
npx --yes npm@11 ci
npm run tools
npm run dev
```

The tools script downloads FFmpeg, FFprobe and yt-dlp for your platform, verifies their pinned SHA-256 digests and stores them in `vendor/<os>-<arch>`. Development can also find missing tools on `PATH`. Packaged builds use the bundled executables. Electron downloads its runtime on first use.

### Development and tests

| Command | Purpose |
| --- | --- |
| `npm run lint -- --max-warnings 0` | Check formatting, imports, TypeScript, React hooks and Zustand usage with the CI threshold. |
| `npm run lint:fix -- src/renderer/app/App.tsx` | Apply ESLint and Prettier fixes to the listed files. Omit paths to target the whole project. |
| `npm run test:lint` | Check the ESLint configuration, Zustand rule and public exports. |
| `npm run check` | Run TypeScript and the offline Vitest suites. Put FFmpeg and FFprobe on `PATH` or set `FFMPEG_PATH` and `FFPROBE_PATH`. |
| `npm run build` | Type-check and build the Electron main process, preload and renderer into `out/`. |
| `npm run start` | Launch the last production build. |
| `npm run smoke` | Exercise file drops, editing, import, validation, export and drag behavior with generated audio in a temporary Electron profile. Run `tools` and `build` first. |
| `node scripts/check-package.mjs .` | Import a WAV, export both formats and read them back. Replace `.` with an executable or macOS app path to test a packaged build. |

Set `METADATA_LIVE=1` to include live provider checks in Vitest and the UI smoke test. Set `METADATA_DOWNLOAD_URL` to a short, accessible SoundCloud track to exercise downloads in Vitest. These checks depend on provider availability.

### Architecture

| Module | Responsibility |
| --- | --- |
| [Contracts](src/contracts) | Shared types, IPC channels and tag normalization |
| [Main process](src/main) | Windows, file dialogs, opaque file handles, cancellation and temporary workspaces |
| [Audio](src/main/audio) | FFmpeg and FFprobe, artwork, codec selection, verification and file output |
| [Metadata](src/main/metadata) | URL validation, Axios requests, SoundCloud oEmbed, Bandcamp metadata and yt-dlp |
| [Preload](src/preload) | Typed desktop bridge that keeps Node and raw IPC out of the renderer |
| [App](src/renderer/app) and [workspace](src/renderer/pages/workspace) | React root, QueryClient, theme, queue, editor and export controls |
| [Features](src/renderer/features) | Intake, queue interactions, tag editing, metadata import and export |
| [Library](src/renderer/entities/library) | Zustand track state, selection, batch scope, selectors and state transitions |
| [Shared UI and services](src/renderer/shared) | Desktop API, translations, task coordination, design tokens and controls |

Import components and hooks from the feature that owns them.

```ts
import { DownloadForm, useDownload } from 'feature/intake'
```

Component folders and hook directories expose their public names through `index.ts`. Each feature re-exports them from its own `index.ts`. Keep these files limited to named re-exports. Inside a feature, use relative imports to avoid cycles.

React hooks own interactions and subscriptions. Zustand holds shared client state. TanStack Query caches metadata, deduplicates requests and coordinates mutations. One job at a time owns progress and cancellation.

The [Emotion theme](src/renderer/shared/theme) defines typography, spacing, colors and motion, including reduced-motion preferences. The UI uses Inter Variable, Lucide icons and polished color utilities. See [AGENTS.md](AGENTS.md) for coding conventions and verification steps.

## Desktop builds

Run `npm run package:dir` for an unpacked app or `npm run package` for distributable files in `release/`. Neither command publishes a release.

| Platform | Output |
| --- | --- |
| macOS, Apple Silicon and Intel | App bundle, DMG and ZIP |
| Windows x64 | NSIS installer |
| Linux x64 | AppImage and tar.gz |

The [build workflow](.github/workflows/build.yml) runs lint and tests, builds on native runners, verifies an audio round trip in the packaged app and uploads build artifacts. Published installers and checksums are available on [GitHub Releases](https://github.com/andreystarkov/trackpress/releases).

For cross-platform packaging, download the target tools first. For example, run `npm run tools -- win32 x64` before `./node_modules/.bin/electron-builder --win nsis zip --x64 --publish never`. Verify each build on its target platform. The tool manifest also includes Linux ARM64.

macOS builds use ad hoc signing. Windows builds are unsigned. The FFmpeg license and build README for each target ship alongside the executables. Review the licenses and source distribution obligations for the bundled tools, fonts and dependencies before redistribution.

### Cut a release

Run one command on a clean `main` that includes the latest `origin/main`. Review local commits first. The command updates both package files, commits the version, creates an annotated tag and pushes **all pending main commits and the tag** atomically.

| Command | Example |
| --- | --- |
| `npm run release:patch` | `2.0.0-beta.1` → `2.0.0` or `2.0.0` → `2.0.1` |
| `npm run release:minor` | `2.0.0` → `2.1.0` |
| `npm run release:major` | `2.0.0` → `3.0.0` |
| `npm run release:beta` | `2.0.0` → `2.0.1-beta.1` → `2.0.1-beta.2` |

Follow [Release Trackpress](https://github.com/andreystarkov/trackpress/actions/workflows/release.yml). Stable versions publish automatically after all four builds pass and the packages and checksums are attached. Beta and RC tags create draft prereleases for review.

If the push fails, inspect the local commit and tag before retrying the same push. Run `npm run test:release` to test the release commands against temporary local repositories.

On failure, rerun the workflow for the same tag. It can replace files on an existing draft. For a fix after publication, cut a new version.
