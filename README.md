# MacroPilot 🥗

A MyFitnessPal-style calorie and macro tracker built with Next.js, TypeScript, Tailwind CSS, and SQLite.

## Features

- **Dashboard** — calories remaining ring and protein/carb/fat progress bars for today
- **Food diary** — log foods to breakfast, lunch, dinner, and snacks for any date, edit servings inline, see daily totals
- **Food database** — ~100 seeded common foods with full macros, searchable, plus custom food creation
- **Daily goals** — adjustable calorie and macro targets with a kcal sanity check
- **Weight tracking** — log weigh-ins and see your trend on a chart

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The SQLite database is created and seeded automatically at `data/macropilot.db` on first request.

## Stack

- [Next.js](https://nextjs.org) (App Router) with API route handlers
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) for storage
- [Tailwind CSS](https://tailwindcss.com) for styling

## Project layout

```
app/            pages (dashboard, diary, foods, goals, weight)
app/api/        REST endpoints (foods, diary, goals, weights)
components/     shared UI (nav, calorie ring, macro bars, add-food modal)
lib/            database setup + seed data, shared types, date helpers
data/           SQLite database (gitignored, auto-created)
```
