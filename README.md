# Preparator 2

A desktop editor for preparing music for Telegram. Preparator reads audio locally, edits a queue of tracks, and writes new MP3 or FLAC files. It never sends a message or uploads your source audio. The Telegram preview approximates the receiving client.

## Workflow

1. Drag one or more files into the window or press **Ctrl/Cmd + O**. MP3, FLAC, WAV, AIFF, M4A, Ogg, Opus and other FFmpeg-readable formats are supported. You can also import an accessible SoundCloud track from a URL. Use audio you have permission to download.
2. Select rows with checkboxes, **Ctrl/Cmd** or **Shift**. In the queue, arrow keys move the selection, **Ctrl/Cmd + A** selects all and **Delete** opens the removal dialog. A mixed field keeps each track’s original value until you edit that field.
3. Edit **Title**, **Artist** and **Comment**. Choose a cover or drop an image into the window. File names in the form `Artist - Title` supply missing tags. The app removes trailing audio extensions from artist and title on export.
4. Paste a SoundCloud or Bandcamp URL below the preview and press **Enter** to apply metadata to the selection. A SoundCloud playlist supplies artwork. A multi-track Bandcamp album supplies the artist and artwork and leaves the track titles intact. Missing fields are preserved. Comments are never overwritten by tag import.
5. For a selective import, open **Import options** with **Ctrl/Cmd + I**. Choose audio files or paste links, one per line. Use a single source for the whole selection or match sources in queue order. Check the mapping and select which fields to replace.
6. Choose MP3 or FLAC. Original MP3 files stay MP3 even in a mixed selection. Matching codecs use stream copy. MP3 conversion uses 320 kbps, 44.1 kHz stereo. FLAC preserves the decoded audio, including any previous loss of fidelity.
7. Export the selection or the whole queue. Each item needs a title, artist and cover. A front cover is cropped to a 320 × 320 JPEG and embedded in ID3v2.3 or FLAC. FFprobe verifies the result before the file appears in the destination. Duplicate names receive a suffix and existing files stay intact.
8. Drag the **Ready to send** handle to Telegram Desktop or open the destination folder. The handle includes only successful outputs from the latest export batch. Cancelling leaves completed files on disk. Send them as music. Telegram controls the final display.

Edits and the queue live in memory until you close the window. Export before closing. Temporary SoundCloud downloads are removed when the track leaves the queue or the app closes. Appearance follows your system by default and can be overridden. The interface uses the first supported language in system preferences, English or Russian, with an English fallback.

## Development

Use Node.js 22.22 and npm 11. From this directory run

```sh
npx --yes npm@11 ci
npm run tools
npm run dev
```

`npm run tools` downloads FFmpeg, FFprobe and yt-dlp for the current host and verifies the files against pinned SHA-256 digests. The tools live under `vendor/<os>-<arch>`. Development falls back to PATH for missing executables. Packaged apps use only bundled executables. Electron downloads its runtime on first use.

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check imports, formatting, typed rules, React hooks and Zustand usage. Run separately from `check`. |
| `npm run lint:fix -- src/renderer/app/App.tsx` | Apply ESLint fixes and Prettier to the listed files. Omitting paths targets the whole project. |
| `npm run test:lint` | Run regression tests for the ESLint configuration and local Zustand rule. |
| `npm run lint:fix -- <paths>` | Apply ESLint and Prettier to the files being edited, following [AGENTS.md](AGENTS.md). |
| `npm run lint -- --max-warnings 0` | Lint the project using the same threshold as CI. |
| `npm run test:lint` | Test the ESLint rules for React, imports and Zustand access. |
| `npm run check` | TypeScript and offline Vitest suites. Make FFmpeg and FFprobe available on PATH or set `FFMPEG_PATH` and `FFPROBE_PATH`. |
| `npm run build` | Type check and build Electron main, preload and renderer into `out`. |
| `npm run start` | Launch the last production build. |
| `npm run smoke` | Run the built app in a temporary Electron profile with generated audio. Exercises file drops, batch editing, import, validation, export and drag scope. Run tools and build first. |
| `node scripts/check-package.mjs .` | Import a WAV, export both formats, and read the files back through the desktop bridge. Replace `.` with an executable or a macOS app path to test a package. |
| `npm run package:dir` | Build an unpacked app for the current OS under `release`. |
| `npm run package` | Build local distributables without publishing. |

Set `METADATA_LIVE=1` for opt-in provider tests in Vitest and the UI smoke test. To include a download in Vitest, also set `METADATA_DOWNLOAD_URL` to an accessible, short SoundCloud track. These tests contact public providers and can fail if a track is unavailable or changes.

## Architecture

| Layer | Responsibility |
| --- | --- |
| `src/contracts` | TypeScript contracts, IPC channels and shared tag normalization. |
| `src/main` | Electron window, native file dialogs, opaque file handles, cancellation and work directory lifecycle. |
| `src/main/audio` | FFmpeg/FFprobe process runner, artwork, codec selection, output verification and safe publication. |
| `src/main/metadata` | Provider URL validation, Axios requests, SoundCloud oEmbed, Bandcamp structured data and yt-dlp integration. |
| `src/preload` | Typed context bridge. Renderer components have no Node or raw IPC access. |
| `src/renderer/app` | React root, QueryClient, theme and global styles. |
| `src/renderer/pages/workspace` | Composes the queue, editor, import actions, progress and export bar. |
| `src/renderer/features` | Vertical slices for intake, queue, tag editing, tag import and export. |
| `src/renderer/entities/library` | Zustand track state, selection, batch scope, selectors and pure transformations. |
| `src/renderer/shared` | Desktop API, translations, task coordination, design tokens and controls. |

Each slice exposes a public `index.ts`. Component folders contain JSX, tagged Emotion styles and any local types or utilities. Named hooks own interaction and platform behavior. Shared state lives in Zustand. TanStack Query handles metadata caching, in-flight deduplication and mutations. Axios runs in the main process. One job at a time owns progress and cancellation. The editor remains usable offline with local files.

The design system uses `@emotion/styled`, a typed Emotion theme, Inter Variable, Lucide icons and polished color utilities. Spacing, typography, control sizing, artwork, palettes, elevation and motion are defined in `src/renderer/shared/theme`. The theme honors reduced motion.

## Desktop builds

| Platform | Output |
| --- | --- |
| macOS Apple Silicon and Intel | App bundle, DMG and ZIP |
| Windows x64 | NSIS installer |
| Linux x64 | AppImage and tar.gz |

The GitHub Actions workflow checks ESLint, runs tests, builds on native runners, checks the packaged audio round trip and uploads artifacts. Cross-target packaging requires the matching tools, for example `npm run tools -- win32 x64` before `./node_modules/.bin/electron-builder --win nsis zip --x64 --publish never`. Use a native runner to verify each release. The tool manifest also includes Linux ARM64.

Mac artifacts use ad-hoc signing. Windows artifacts are unsigned. Public distribution requires a separate signing and release process. Review the licenses and source distribution obligations for the particular FFmpeg, yt-dlp, Electron, font and dependency builds before redistribution. The FFmpeg license and build README for each target ship alongside the executables. No publisher credentials or automatic release steps are configured.
