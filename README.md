# CAT Ascend — Prep Command Center

A futuristic, single-page **CAT exam prep tracker**. Log daily study, record mock results, and get an auto-generated, personalized study plan after every mock. No build step, no backend — pure HTML/CSS/JS.

## Features
- **Dashboard** — weekly study hours, mocks logged, latest vs target percentile, target-progress ring, section-mastery rings, percentile trajectory chart, personal bests, and an AI coach snapshot.
- **Daily Log** — minutes per section (VARC / DILR / QA), topics, energy, notes, with an automatic study streak.
- **Mock Lab** — full mock results (score / attempts / correct / percentile per section + overall).
- **Analysis & Plan** — a post-mock battle plan: verdict, section diagnosis, where you're losing marks, and a weighted 7-day schedule.
- **Goals** — exam-date countdown, target percentile, dream B-schools, plus Export / Import JSON backup.
- **Motivation** — a rotating bank of motivational quotes.
- **Gamification** — Level / XP system and streaks.

## Data & privacy
All data is stored **locally in your browser** via `localStorage`. It persists across visits on the same browser/device, but does **not** sync across devices. Use **Goals → Data Vault → Export** to back up your history to a JSON file (and Import to restore it anywhere).

## Run locally
```bash
python3 -m http.server 8910
# then open http://localhost:8910
```

## Deploy (GitHub Pages)
This repo is static and Pages-ready. In your repo: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `/ (root)`**. Your site will be live at `https://<username>.github.io/<repo>/`.
