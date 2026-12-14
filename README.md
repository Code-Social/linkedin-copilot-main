# LinkedIn Copilot

A workspace for planning, drafting, and scheduling LinkedIn posts. Capture ideas, write drafts, organize your content on a calendar, and understand your writing style through your own past posts.

**No AI. No API keys. No accounts.** Your data stays in your own database.

<p align="center">
  <a href="https://nextjs.org/">
    <img src="https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js" />
  </a>
  <a href="https://react.dev/">
    <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  </a>
  <a href="https://www.typescriptlang.org/">
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  </a>
  <a href="https://tailwindcss.com/">
    <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  </a>
  <a href="https://www.postgresql.org/">
    <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
  </a>
  <a href="https://www.sqlite.org/">
    <img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite" />
  </a>
</p>

---

## Table of Contents

- [What's Inside](#whats-inside)
- [Application Preview](#application-preview)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Database Configuration](#database-configuration)
- [Deployment](#deployment)
- [Project Structure](#project-structure)
- [Contributing](#contributing)
- [Troubleshooting](#troubleshooting)
- [License](#license)
- [Disclaimer](#disclaimer)

## What's Inside

LinkedIn Copilot helps you manage your content workflow, from capturing ideas to planning posts and understanding your writing style.

| Feature | Description |
| --- | --- |
| **Dashboard** | See what's ready or scheduled, what you're working on, your open ideas, and a snapshot of your writing statistics. |
| **Ideas** 💡 | Organize ideas with status, category, priority, hooks, tags, links, notes, and planned dates. Turn an idea into a draft in one click. |
| **Drafts** | Write and manage posts with a 3,000-character counter, status, category, and post date. Compare your word count with your usual length and get warnings when a draft resembles something you've already posted. |
| **Calendar** | View ideas, drafts, ready posts, and published posts in a monthly calendar. Drag to schedule, explore posting themes, and spot when one topic dominates your content. |
| **My Voice** | Explore writing statistics based on your samples, including words per post and sentence, paragraph length, emoji, em dash and hashtag usage, question endings, common words, and opening phrases. Compare posts rated ❤️ with the rest. |
| **Writing Samples** | Add past posts individually or paste multiple samples at once. Rate each sample as ❤️ exactly like me, 👍 like, or 👎 not me. |

Press **`i`** anywhere in the workspace to capture a quick idea.

## Application Preview

Explore the workspace and see how LinkedIn Copilot helps you manage your content.

### Dashboard

Get an overview of your ideas, drafts, scheduled posts, and writing statistics.

<p align="center">
  <img src="docs/screenshots/dashboard.png" alt="LinkedIn Copilot dashboard showing content overview and writing statistics" width="100%" />
</p>

### Ideas

Capture and organize post ideas with categories, priorities, tags, notes, and planned dates.

<p align="center">
  <img src="docs/screenshots/ideas.png" alt="Ideas page showing organized LinkedIn post ideas" width="100%" />
</p>

### Drafts

Write and manage posts with a character counter, word count, and draft status.

<p align="center">
  <img src="docs/screenshots/drafts.png" alt="Draft editor for writing and managing LinkedIn posts" width="100%" />
</p>

### Calendar

Plan your content, manage post dates, and organize your publishing schedule.

<p align="center">
  <img src="docs/screenshots/calendar.png" alt="Calendar view for planning LinkedIn content" width="100%" />
</p>

### My Voice

Understand your writing style through statistics about your writing samples, sentence length, word usage, emojis, and more.

<p align="center">
  <img src="docs/screenshots/my-voice.png" alt="My Voice writing style analysis dashboard" width="100%" />
</p>

### Writing Samples

Add previous LinkedIn posts and rate how closely they represent your writing style.

<p align="center">
  <img src="docs/screenshots/writing-samples.png" alt="Writing samples page for reviewing and rating past posts" width="100%" />
</p>

## Tech Stack

<p align="center">
  <a href="https://nextjs.org/">
    <img src="https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js" />
  </a>
  <a href="https://react.dev/">
    <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  </a>
  <a href="https://www.typescriptlang.org/">
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  </a>
  <a href="https://tailwindcss.com/">
    <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  </a>
  <a href="https://www.postgresql.org/">
    <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
  </a>
  <a href="https://www.sqlite.org/">
    <img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite" />
  </a>
</p>

- **Framework:** Next.js 15 (App Router)
- **UI:** React 19
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Database:** PostgreSQL or SQLite
- **PostgreSQL providers:** Neon / Netlify DB
- **Local database:** Node.js built-in `node:sqlite`

## Getting Started

### Prerequisites

Make sure you have **Node.js 22.13 or later** installed.

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/Code-Social/linkedin-copilot-main.git
   ```

2. Navigate to the project directory:

   ```bash
   cd linkedin-copilot-main
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start both the backend API server (port `4000`) and frontend client (port `3000`):

   ```bash
   npm run dev
   ```

   Or run them in separate terminals:

   ```bash
   npm run dev:server
   npm run dev:client
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

No database setup is required for local development. By default, data is stored in `./data/copilot.db`.

## Environment Configuration

LinkedIn Copilot runs as two separate workspaces: `server/` (REST API + database) and `client/` (Next.js frontend).

| Variable | Scope | Required | Description |
| --- | --- | --- | --- |
| `DATABASE_URL` | `server` | Required for serverless / Postgres | PostgreSQL connection string, such as one from Neon or Netlify DB. When set, PostgreSQL is used instead of SQLite. |
| `NETLIFY_DATABASE_URL` | `server` | Automatically detected on Netlify | Netlify DB connection string. |
| `DATABASE_PATH` | `server` | Optional | Custom location for the SQLite database file. Defaults to `./data/copilot.db` when PostgreSQL is not configured. |
| `PORT` | `server` | Optional | Port for the backend API server. Defaults to `4000`. |
| `CORS_ORIGIN` | `server` | Optional | Allowed browser origin for direct CORS requests. Defaults to `http://localhost:3000`. |
| `SERVER_URL` | `client` | Optional | Backend server URL used by Next.js SSR and `/api/*` rewrites. Defaults to `http://localhost:4000`. |
| `NEXT_PUBLIC_API_URL` | `client` | Optional | Direct backend URL for browser fetches if bypassing the Next.js `/api/*` rewrite proxy. |

When using a local SQLite database, no additional environment variables are needed.

## Deployment

### Separate Client & Server Hosting

1. **Deploy `server/`** to any Node.js 22.13+ host (Railway, Render, Fly.io, VPS, or serverless container):
   - Build with `npm run build --workspace=server` and start with `npm run start --workspace=server`.
   - Set `DATABASE_URL` (for PostgreSQL) or `DATABASE_PATH` (on a persistent disk), plus `CORS_ORIGIN` pointing to your frontend URL.
2. **Deploy `client/`** to Vercel, Netlify, or any Next.js host:
   - Set the root directory to `client` (or build with `npm run build --workspace=client`).
   - Set `SERVER_URL` (and optionally `NEXT_PUBLIC_API_URL`) to your deployed `server/` URL.

### Important Security Note

There is no login or authentication system. Anyone who can access your deployment can read and edit its data.

Keep your deployment URL private or protect it with your hosting provider's access controls.

## Project Structure

```text
├── client/                       # Next.js 15 frontend workspace
│   ├── public/                   # Static assets
│   └── src/
│       ├── app/                  # App Router pages & layout (calls server via HTTP)
│       ├── components/           # Client React components
│       └── lib/                  # Frontend API client, SSR backend fetcher, types & parsers
├── server/                       # Standalone Node.js REST API workspace
│   └── src/
│       ├── index.ts              # HTTP server entrypoint
│       ├── router.ts             # Route matching & CORS middleware
│       ├── http.ts               # Request parsing & error handling
│       ├── db.ts                 # PostgreSQL / SQLite drivers & schema
│       ├── schemas.ts            # Zod request validation schemas
│       ├── types.ts              # Backend domain interfaces
│       ├── voice.ts              # Repeat detection & writing stats
│       ├── repositories/         # Parameterized SQL data access & row mapping
│       └── services/             # Business rules & aggregations
├── docs/                         # Project documentation & screenshots
├── data/                         # Local SQLite database (auto-created)
└── package.json                  # npm workspaces root scripts
```

## Contributing

Contributions are welcome! Whether you're fixing a bug, improving the interface, or adding a feature, your help is appreciated.

### Quick Start

1. Fork the repository.
2. Clone your fork and create a feature branch.
3. Install dependencies with `npm install`.
4. Run the project locally with `npm run dev`.
5. Make your changes and test them.
6. Open a pull request with a clear description of your changes.

Please read the [Contributing Guide](docs/CONTRIBUTING.md) before submitting a pull request.

Also make sure to follow the [Code of Conduct](docs/CODE_OF_CONDUCT.md).

For security-related issues, please refer to the [Security Policy](docs/SECURITY.md).

## Troubleshooting

### Node.js version error

Make sure you're using **Node.js 22.13 or later**.

Check your installed version:

```bash
node --version
```

### Port 3000 is already in use

Stop the process using port 3000, or start the development server on another available port:

```bash
npm run dev:client -- --port 3001
```

Then open [http://localhost:3001](http://localhost:3001).

### Database configuration issues

- For local development, SQLite is used by default.
- For serverless deployments, configure a PostgreSQL connection string.
- Make sure `DATABASE_URL` or `NETLIFY_DATABASE_URL` is correctly configured when using PostgreSQL.
- If using SQLite on a server, ensure the database path points to persistent storage.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.

## Disclaimer

This is an independent project and is not affiliated with, endorsed by, or sponsored by LinkedIn Corporation.

"LinkedIn" is a trademark of LinkedIn Corporation. This application does not connect to LinkedIn or use its API.
