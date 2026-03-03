# AndroidMusicViewer

A native Android (and desktop) app for the [MusicServer](https://music.jarnomets.com) backend, built with Tauri 2 and Vue 3. Browse your music library, manage playlists, stream tracks, and use a two-deck DJ mixing interface — all from your phone.

## Features

### Library
- Browse all tracks with search, artist, and genre filters
- View track metadata (BPM, key, album, release year, duration)
- Artist browser — list all artists and their tracks
- Playlist viewer — list and play any playlist

### Playback
- Persistent bottom player bar (play/pause, previous/next, seek, shuffle)
- Full track streaming from the MusicServer backend
- Queue management

### DJ Decks
- Two-deck mixing interface (Deck A / Deck B)
- Load tracks onto either deck from the library
- Individual playback controls per deck

### Authentication
- Google OAuth SSO (native Android via `AndroidGoogleSignIn` JNI bridge, browser redirect on desktop)
- JWT session persisted in app state
- Configurable API URL via Settings screen

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Vue 3 · TypeScript · Vite · Pinia · Vue Router |
| Native layer | Tauri 2 (Rust) |
| HTTP client | `reqwest` (rustls-tls, async) |
| Android auth | JNI bridge to native Google Sign-In |
| Build target | Android (APK) · Desktop (Linux/macOS/Windows) |

## Prerequisites

- Node.js 18+
- Rust toolchain (`rustup`)
- Android SDK + NDK
- Android Studio (recommended — sets `JAVA_HOME`)

## Setup

```bash
# Install JS dependencies
npm install

# Set environment (adjust paths for your machine)
export ANDROID_HOME=$HOME/Android/Sdk
export NDK_HOME=$ANDROID_HOME/ndk/<version>
export JAVA_HOME=/opt/android-studio/jbr   # already set in package.json tauri script

# Install Android cross-compilation targets
rustup target add aarch64-linux-android armv7-linux-androideabi i686-linux-android x86_64-linux-android
```

## Development

### Desktop

```bash
npm run tauri dev
```

### Android (connected device or emulator)

```bash
npm run tauri android dev
```

## Building

### Desktop

```bash
npm run tauri build
```

### Android APK

```bash
npm run tauri android build
```

APK output: `src-tauri/gen/android/app/build/outputs/apk/`

## Configuration

- **Default API URL:** `https://music.jarnomets.com/api`
- API URL can be changed in the in-app **Settings** screen (persisted across restarts)

## Google OAuth Setup

1. The app uses the same Google Cloud OAuth project as AndroidNotesApp
2. Register the app's SHA-1 fingerprint in the Google Cloud Console under the Android OAuth client for package `com.androidmusicviewer.app`
3. On Android, authentication flows through the native `AndroidGoogleSignIn` JavaScript interface injected by the Tauri WebView; on desktop it falls back to a standard browser-redirect code flow

## Project Structure

```
AndroidMusicViewer/
├── src/
│   ├── api/              # Tauri invoke wrappers + Google Sign-In helper
│   ├── components/       # PlayerBar, TrackItem, ContextMenu
│   ├── composables/      # usePlayer, useAuth, …
│   ├── config/           # OAuth client config
│   ├── router/           # Vue Router routes
│   ├── stores/           # Pinia stores (auth, music)
│   ├── styles/           # Global CSS
│   ├── types/            # TypeScript interfaces
│   └── views/            # LibraryView, PlaylistView, ArtistView, DecksView, LoginView, SettingsView
├── src-tauri/
│   ├── src/
│   │   ├── api.rs            # Tauri commands — proxies all HTTP calls to MusicServer
│   │   ├── google_signin.rs  # Google OAuth flow (desktop + Android JNI)
│   │   ├── lib.rs            # App setup and command registration
│   │   └── main.rs           # Binary entry point
│   ├── Cargo.toml
│   └── tauri.conf.json
├── package.json
├── vite.config.ts
└── index.html
```

## Tauri Commands

All network calls go through the Rust backend to avoid CORS issues on Android:

| Command | Description |
|---|---|
| `get_google_auth_url` | Get OAuth redirect URL |
| `google_auth_code` | Exchange auth code for JWT |
| `google_auth` (mobile) | Native Android Google Sign-In |
| `get_me` | Get current user |
| `get_music_files` | List tracks (paginated, filterable) |
| `get_all_cached_tracks` | Full track list from cache |
| `get_stream_url` | Resolve streaming URL for a track |
| `get_playlists` / `get_playlist` | Playlist data |
| `get_artists_cached` / `get_artist_music` | Artist data |
| `get_genres` | Genre list |
| `get_streams` | Internet radio streams |
| `set_api_url` / `get_api_url` | Persist API base URL |

## License

MIT
