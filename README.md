# DSA Mastery 300+ — Full-Stack Pattern Architecture & Practice IDE

A complete full-stack web application built around your 300-question serial pattern roadmap (+ 15 curated Master Bonus problems = **315 total**), pre-loaded with your exact 55 completed problems.

## Architecture

- **Frontend (`frontend/index.html`)**: Responsive Tailwind CSS + Chart.js + SVG Interactive Visualizers + Practice IDE with in-browser JS execution, 3-tier progressive hints, 4-language optimal solutions (Python, JS, C++, Java), and Video Walkthrough Studio.
- **Backend (`backend/server.js`)**: Node.js + Express REST API serving the 315-question curriculum (`backend/data/curriculum.json`), persistent user progress (`user_progress.json`), phase analytics (`/api/analytics`), and a timeout-guarded `vm` code execution endpoint (`/api/execute`).

## Quick Start (Local Full-Stack)

```bash
cd backend
npm install
npm start
```

Then open `http://localhost:3000` in your browser.

## REST API Endpoints

- `GET /api/curriculum` — Full 22-phase, 315-question structured dataset
- `GET /api/questions/:id` — Single problem details, lineage, hints, and solutions
- `GET /api/progress` / `PUT /api/progress` — Persist solved status, revision flags, notes, and video embeds
- `GET /api/analytics` — Phase-by-phase mastery statistics
- `POST /api/execute` — Sandboxed server-side JS test runner
