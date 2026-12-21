<h1 align="center">
  <img src="build/icons/icon.svg" width="120" height="120" alt="">
  <br>
  Trackpress
</h1>

<p align="center">
  <strong>Make your Telegram audio posts look&nbsp;like&nbsp;this.</strong><br>
  Even with FLAC files. Minus&nbsp;the&nbsp;pain&nbsp;and&nbsp;suffering.
</p>

<p align="center">
  <strong>Download Trackpress v2.0.4</strong><br>
  <a href="https://github.com/andreystarkov/trackpress/releases/download/v2.0.4/Trackpress-2.0.4-win-x64.exe">Windows x64</a> ·
  <a href="https://github.com/andreystarkov/trackpress/releases/download/v2.0.4/Trackpress-2.0.4-linux-x64.AppImage">Linux x64 (AppImage)</a><br>
  <a href="https://github.com/andreystarkov/trackpress/releases/download/v2.0.4/Trackpress-2.0.4-mac-arm64.dmg">macOS (Apple silicon)</a> ·
  <a href="https://github.com/andreystarkov/trackpress/releases/download/v2.0.4/Trackpress-2.0.4-mac-x64.dmg">macOS (Intel)</a>
</p>

<p align="center">
  <img src="docs/images/telegram-post.webp" width="348" alt="Example Telegram post with seven tracks, each showing its title, artist, duration and matching cover art">
</p>

<p align="center">
  <a href="https://github.com/andreystarkov/trackpress/releases/latest">Latest release</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#run-from-source">Source</a>
</p>

**Trackpress** is a batch audio tag editor for macOS, Windows and Linux. Give a whole set the same cover while keeping each track’s title and artist. Preview the result, then drag the finished files into Telegram Desktop.

**Edit FLAC tags and artwork without re-encoding the audio.** Trackpress works offline with local files, leaves your originals untouched and never uploads your source audio.

## Quick start

1. **Add your tracks.** Drop files into the window or press **⌘ + O** on macOS or **Ctrl + O** on Windows and Linux. Trackpress reads FLAC, MP3, WAV, AIFF, M4A, Ogg, Opus and [other formats](src/contracts/constants.ts).
2. **Select the batch.** Click **Select all** or check individual tracks. Drop a cover onto the selection. Leave fields marked **Different values** alone to keep each track’s own tags.
3. **Arrange and preview the post.** Drag rows to reorder the queue. **In Telegram** shows the entire queue and total duration. Expand the preview to see the post together or click a track to edit it. Each track needs a title, artist and cover. Trackpress can fill missing tags from filenames like `Artist - Title.wav`.
4. **Export copies.** Choose **FLAC** or **MP3**, then export the selection or the whole queue. Trackpress verifies each file and adds a suffix if the name is already taken.
5. **Post to Telegram.** Drag **Ready to send** into a Telegram Desktop chat or channel and send the files as music. The handle includes successful exports from the latest batch. Click it to find the files on disk. Trackpress never sends messages for you.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/editor-dark.png">
  <img src="docs/images/editor-light.png" alt="Trackpress editing seven FLAC tracks together. The titles differ, the artist and cover are shared, and all seven files are ready to send.">
</picture>

> **Export before closing.** The queue and pending edits live in memory. Cancelling an export keeps completed files on disk.

### Import tags and artwork

Paste a SoundCloud or Bandcamp link below the preview and press **Enter**. To pick specific fields or match a list of sources to your tracks, open **Import options**.

| Source | What you can import |
| --- | --- |
| SoundCloud or Bandcamp track | Title, artist and cover |
| SoundCloud playlist | Cover only |
| Bandcamp album with multiple tracks | Artist and cover, keeping individual titles |
| Local audio files | Selected tags and covers from the source files |

For SoundCloud downloads and imports, Trackpress reads `Artist - Title` and `Series > Guest` from the track name before falling back to the uploader. Check the preview when a title contains a spaced dash.

Use one source for the whole selection or one per track in queue order. Paste multiple links one per line and check the matches before applying. Comments and fields missing from the source stay unchanged.

Paste one or more SoundCloud track links you have permission to download. Press Enter to start or Shift + Enter for another line. Trackpress downloads up to two tracks at once while you edit, add files or export. The **Downloads** panel shows individual progress, cancellation and retry controls. Finished tracks join the queue in link order without changing your selection. A failed link does not hold up the others. Retrying puts it at the end. Removing a downloaded track or closing the app clears its temporary audio file.

### Export quality

| Output | What happens to your files |
| --- | --- |
| FLAC | Existing FLAC audio is copied. Other formats are encoded losslessly from the decoded audio. Converting a lossy source cannot restore lost detail. |
| MP3 | Existing MP3s always stay MP3, even in a mixed FLAC batch. Their audio is copied. New MP3 encodes use 320 kbps, 44.1 kHz stereo. |
| Cover and tags | Trackpress crops the cover to a 320 × 320 JPEG, embeds it in ID3v2.3 or FLAC metadata and removes trailing audio extensions from titles and artist names. |

<details>
<summary><strong>Keyboard shortcuts and preferences</strong></summary>

| Shortcut | Action |
| --- | --- |
| ⌘/Ctrl + O | Add audio files |
| ⌘/Ctrl + I | Open import options |
| ↑ / ↓ | Move through the queue |
| ⌘/Ctrl + ↑ / ↓ | Move the focused track or selected group in the queue |
| ⌘/Ctrl + Z | Undo a tag edit, import, cover change, format change or reorder |
| ⌘/Ctrl + Shift + Z | Redo an action |
| Shift + click | Select a range |
| ⌘/Ctrl + click | Toggle an individual track |
| ⌘/Ctrl + A | Select all tracks in the queue |
| Delete / Backspace | Open the removal dialog |

Trackpress keeps up to 50 editing actions in memory. Use the toolbar buttons for batch undo and redo. Text fields keep native keyboard undo while focused. Adding or removing files and writing exports stay outside the edit history. When all tracks are selected, dragging a row moves just that row.

Trackpress follows your system appearance by default. Switch to light or dark mode in the toolbar. The interface uses the first supported language in your system preferences, English or Russian, with English as the fallback.

</details>

## Run from source

Use Node.js 22.22 and npm 11 to match CI.

```sh
git clone https://github.com/andreystarkov/trackpress.git
cd trackpress
npx --yes npm@11 ci
npm run tools
npm run dev
```

The [tools script](scripts/prepare-tools.mjs) downloads FFmpeg, FFprobe and yt-dlp, checks their pinned SHA-256 digests and stores them in `vendor/<os>-<arch>`. Development can fall back to `PATH`. Packaged apps use the bundled executables. Electron downloads its runtime on first use.

<details>
<summary><strong>Development and tests</strong></summary>

| Command | Purpose |
| --- | --- |
| `npm run lint -- --max-warnings 0` | Lint the project with the CI threshold. |
| `npm run lint:fix -- src/renderer/app/App.tsx` | Apply ESLint and Prettier fixes to specific files. |
| `npm run test:lint` | Check the ESLint configuration, Zustand rule and public exports. |
| `npm run check` | Run TypeScript and offline Vitest suites. Provide FFmpeg and FFprobe on `PATH` or set `FFMPEG_PATH` and `FFPROBE_PATH`. |
| `npm run build` | Type-check and build the main process, preload and renderer into `out/`. |
| `npm run start` | Launch the last production build. |
| `npm run smoke` | Test file drops, editing, import, validation, export and dragging in a temporary Electron profile. Run `tools` and `build` first. |
| `node scripts/check-package.mjs .` | Export a WAV to both formats and read the files back. Replace `.` with an executable or macOS app path to test a packaged build. |

Set `METADATA_LIVE=1` for live provider checks in Vitest and the UI smoke test. Set `METADATA_DOWNLOAD_URL` to a short, accessible SoundCloud track to exercise downloads in Vitest.

</details>

<details>
<summary><strong>Architecture and conventions</strong></summary>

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

React hooks own interactions and subscriptions. Zustand holds shared client state. TanStack Query caches metadata, deduplicates requests and coordinates mutations. One foreground job owns file operations. Background SoundCloud downloads use separate progress and cancellation IDs.

The [Emotion theme](src/renderer/shared/theme) defines typography, spacing, colors and motion, including reduced-motion preferences. The UI uses Inter Variable, Lucide icons and polished color utilities. See [AGENTS.md](AGENTS.md) for coding conventions and verification steps.

</details>

## Desktop builds

Run `npm run package:dir` for an unpacked app or `npm run package` for distributable files in `release/`. Neither command publishes a release.

| Platform | Output |
| --- | --- |
| macOS, Apple silicon and Intel | App bundle, DMG and ZIP |
| Windows x64 | NSIS installer |
| Linux x64 | AppImage and tar.gz |

The [build workflow](.github/workflows/build.yml) uses the [packaging workflow](.github/workflows/package.yml) to lint, test and build on native runners. It verifies an audio round trip in each packaged app before uploading the artifacts. [Check build status](https://github.com/andreystarkov/trackpress/actions/workflows/build.yml).

For cross-platform packaging, download the target tools first. For example, run `npm run tools -- win32 x64` before `./node_modules/.bin/electron-builder --win nsis zip --x64 --publish never`. Verify each build on its target platform. The tool manifest also includes Linux ARM64.

macOS builds use ad hoc signing. Windows builds are unsigned. The FFmpeg license and build README for each target ship alongside the executables. Review the licenses and source distribution obligations for the bundled tools, fonts and dependencies before redistribution.

<details>
<summary><strong>Cut a release</strong></summary>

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

</details>
