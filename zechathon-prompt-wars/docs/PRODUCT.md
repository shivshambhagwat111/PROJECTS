# Zechathon Prompt Wars: product scope

**Problem.** Students and finance professionals have no zero-cost, hands-on way to practise prompting LLMs on real finance tasks.

**Answer.** A gamified practice platform: write a prompt for a finance task, have a free LLM answer it, get judged, compare.

## Four personas

| Persona | Who | Goal | Pain point |
|---|---|---|---|
| Student learner (primary) | 13–25, school or university | Learn AI, build skills, explore careers | Dull theory with no practical application |
| Tech enthusiast | 25–45, tech-adjacent | Experiment with many models | Access and cost |
| Finance professional | 30–55, financial sector | Use AI in day-to-day finance work | Steep learning curve, few domain examples |
| Educator | 30–60, teacher or trainer | An engaging teaching tool | Limited resources and budget |

## Twelve user stories and the MVP line

The MVP is four features: **battles, judging, profiles, leaderboard**.

| # | As a… I want… | MVP feature | Status |
|---|---|---|---|
| 1 | Student, to set up a battle with a category, difficulty and model, so I can practise a specific skill | Battles | Shipped |
| 2 | Tech enthusiast, to browse and compare models, so I can pick a suitable one | Battles | Shipped (simplified: search and compare) |
| 3 | Student, to track my learning progress, so I can see improvement | Profiles | Simplified: record, history and achievements, no certificates |
| 4 | Student, to write a prompt against a clock and see the answer, so I learn by doing | Battles | Shipped |
| 5 | Finance professional, to get a score broken down by criterion, so I know what to improve | Judging | Shipped |
| 6 | Student, to see where I rank, so I stay motivated | Leaderboard | Shipped (vs-AI results) |
| 7 | Educator, to author challenges, so I can teach my own material | Cut | Not built |
| 8 | Any player, to manage my profile, so my results are tied to me | Profiles | Shipped (simplified) |
| 9 | Student, to follow a skill path, so I know what to learn next | Cut | Post-MVP: three lesson paths |
| 10 | Player, to join tournaments, so I can compete at set times | Cut | Post-MVP: scheduled events, no brackets |
| 11 | Player, to share results, so I can show my skill | Cut | Post-MVP: copy-to-clipboard only |
| 12 | Any user, to report problems and get help | Cut | Post-MVP: FAQ and support page |

## Acceptance criteria for the four MVP features

- **Battles:** choose a model and finance category, write a prompt within the time limit, see the model's answer and the opponent's.
- **Judging:** prompt clarity, response clarity, usefulness and depth at 25 points each, with a short explanation. A failed judgement is marked unjudged, never scored as real.
- **Profiles:** sign up and log in, edit name and username, see level, wins and history.
- **Leaderboard:** ranked by wins, then average score; your own rank is highlighted; unjudged rounds are excluded.

## Workstreams and where they live

| Track | In the repository |
|---|---|
| Frontend | `src/pages`, `src/components` (React, Vite, Tailwind) |
| Backend | `supabase-schema.sql`, `supabase-profiles.sql`, `src/context` (auth, presence, invites) |
| AI | `src/lib/modelClient.js`, `src/lib/models.js`, `src/lib/battle.js` |
| UX | Personas above, setup and battle flows, `src/pages/LearnPage.jsx` |
| DevOps | `tests/`, `.github/workflows/ci.yml`, `vercel.json`, `public/_redirects` |

## Key trade-offs

- **One shared model client** for every battle mode, with backoff retries on free-tier rate limits and a free-router fallback. One place to fix, one judging rubric.
- **No custom server.** The browser talks to Supabase and the model API directly, which keeps infrastructure cost at zero and means any built-in API key would be public. Each user adds their own free key.
- **Free models only** by default. Free line-ups change, so the catalogue is a single file.
