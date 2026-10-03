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
