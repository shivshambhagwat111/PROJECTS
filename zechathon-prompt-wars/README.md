# Zechathon Prompt Wars

A gamified AI-prompting platform for students and finance professionals: practise prompting LLMs on real finance tasks at zero cost. Built with ZeTheta Algorithms.

## MVP
- **Battles:** solo, vs-AI, team and model-vs-model, on tasks in financial analysis, valuation, risk and personal finance
- **Judging:** an LLM judge scores four criteria (prompt clarity, response clarity, usefulness, depth), 25 points each
- **Profiles:** Supabase auth, editable profile, record, history and achievements
- **Leaderboard:** ranked by vs-AI wins and average judge score

Five free LLMs through OpenRouter (Gemma 4 31B and 26B, Nemotron 3 Ultra, GLM 5.3, Liquid LFM 3) plus the free router; Cohere optional. Extras beyond the MVP include friend invites, lessons, quizzes and scheduled events.

Personas, user stories and scope decisions: [docs/PRODUCT.md](docs/PRODUCT.md).

## Architecture
All model calls go through one module, `src/lib/modelClient.js`:
- `src/lib/models.js`: the model catalogue. Adding a model is a one-line change. If a free model is withdrawn or busy, the call falls back to `openrouter/free`.
- `generateResponse(prompt, model, options)`: one entry point for every battle mode.
- `scoreResponse(prompt, response)`: the shared judge and rubric (4 criteria x 25 = 100).
- Rate limits (HTTP 429) are retried with exponential backoff. If the judge still fails, is rate limited, or returns unreadable output, the result is zeros flagged `judged: false` with an explanation, so a failed judgement is never mistaken for a real score.

## Run locally
```bash
# In Supabase SQL Editor run supabase-schema.sql, then supabase-profiles.sql
npm install
cp .env.example .env   # add your Supabase and OpenRouter values
npm run dev
```

## Test and deploy
```bash
npm test        # unit tests: model client, judge, leaderboard, content
npm run build   # static site in dist/
```
`.github/workflows/ci.yml` runs both in GitHub Actions when this folder is the repository root. The build deploys to any static host's free plan; `vercel.json` and `public/_redirects` handle page routing on Vercel and Netlify. Set the two `VITE_SUPABASE_*` variables there. Leave `VITE_OPENROUTER_API_KEY` unset on a public site: it would be visible to every visitor, and users can add their own key in Settings.

## Configuration
Keys are read from environment variables (`VITE_OPENROUTER_API_KEY`, optionally `VITE_COHERE_API_KEY`) or pasted in Settings (kept in the browser). They are not stored in this repo.

## Known limitations
- Model calls are made from the browser, so any key you add is visible to users. Move `src/lib/modelClient.js` behind a small server proxy to fix this.
- Free-tier models are rate limited; the app retries, then shows a message.
- The leaderboard counts solo and vs-AI battles against the AI (the `vsai` table). Team, friend and model-vs-model results, presets, event registrations and learning progress are kept in the browser only.
- Database policies are development grade: tighten `vsai`, `battles` and `friend_invites` before a public launch.
- Team matches are played on one device; online friend battles are one against one.
- Judge scores come from a single free-tier model and can vary between runs.
