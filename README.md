# Hallederiz AI 🫡

The AI agent that confidently promises to handle anything — and never does.

In Türkiye, *"hallederiz"* ("we'll handle it") is said a lot. Things getting handled is rarer.
Ask Hallederiz AI for anything; it will promise, "work" on it (tea, calling the usta,
a quick round of tavla…), get stuck at 99%, and tell you to come back next week.

## Run

```bash
pnpm install
pnpm dev
```

Build a static bundle with `pnpm build` (output in `dist/`, works from any path).
No backend, no API keys, no actual work done.

## Deploy

Pushes to `master` deploy to GitHub Pages via `.github/workflows/deploy.yml`
(Settings → Pages → Source must be set to **GitHub Actions**).
Live at https://tahavsn.github.io/hallederiz-ai/

## Android / Google Play

The Android app wraps the same web build with [Capacitor](https://capacitorjs.com) (`android/`).

```bash
pnpm build && pnpm exec cap sync android   # copy the web build into the Android project
pnpm exec cap open android                 # open in Android Studio
```

`.github/workflows/android.yml` builds a release bundle (`.aab`) on every PR and `claude/*` branch push (unsigned unless the secrets below are set).
Pushing a `v*` tag (e.g. `v1.0.0`) builds the same bundle, signed for Google Play,
provided these repository secrets are set:

| Secret | Value |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | `base64 -w0 upload.jks` |
| `ANDROID_KEYSTORE_PASSWORD` | keystore password |
| `ANDROID_KEY_ALIAS` | `upload` |
| `ANDROID_KEY_PASSWORD` | key password |

Create the upload keystore once (keep it and its passwords somewhere safe):

```bash
keytool -genkeypair -v -keystore upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
```

Store listing text, graphics and Play Console answers are in [`store/`](store/README.md).
To refresh icons and splash screens after editing `assets/`: `pnpm exec capacitor-assets generate --android`.
