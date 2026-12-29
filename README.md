# Pocket Shop

A small demo store built to practice a complete QA process on a real, changing product.
Nothing is really for sale, payments are simulated, and nobody should enter real personal data.

## Structure

| Folder | What it holds |
| --- | --- |
| `apps/web` | React and Vite. `components` are shared pieces, `features` are parts of the store, `api` holds the calls to the back end. |
| `apps/api` | Node.js and Hono. `routes` receive requests. Every path starts with `/api`. |
| `packages/shared` | Types that both sides must agree on. |

Web and API are separate programs that share one address. Locally, Vite forwards `/api` to the API.
On Vercel, `vercel.json` does the same with [Services](https://vercel.com/docs/services), which are in beta.

## Run it

Requires Node.js 22.12 or later.

```bash
npm install
npm run dev
```

Open http://localhost:5173. The API runs at http://localhost:3001/api/health.

The first run creates a local Postgres database in `apps/api/.data` with 12 sample products. There is nothing to install or configure.

Before opening a pull request:

```bash
npm run lint
npm run typecheck
npm run build
```

## Database

| Where | Database |
| --- | --- |
| Your computer | Postgres inside the API process. `npm run db:reset` rebuilds it with the sample products. Stop `npm run dev` first. |
| Pull request preview | A Neon branch copied from production, so testing never touches real data. |
| QA | Its own Neon database. Reset it from `/admin` in QA. |
| Production | The main Neon branch. |

To change the tables, edit `apps/api/src/db/schema.ts`, run `npm run db:generate` and commit the new file in `apps/api/migrations`.
Every Vercel build applies pending migrations before the new version goes live, so the previous version must keep working with the new tables.

## Admin

The admin manages products and reads orders at `/admin`. Sign-in uses one password, `ADMIN_PASSWORD`:

- On your computer it is `local-admin-only`, unless you set another one.
- On Vercel, set your own with at least 12 characters, a different one for Preview and for Production, then deploy again. Until then nobody can sign in. The development password is refused.

Changing the password ends every open session. After 5 failed attempts from the same network address, sign-in waits 15 minutes.

## How changes ship

1. Every change starts from a ticket and lives in its own branch, such as `ENG-5-project-setup`.
2. A pull request describes what changed and what to check.
3. Vercel builds a preview for the pull request.
4. Merging to `main` publishes to QA, where changes are tested together.
5. A pull request from `main` to `production` publishes to customers. Use a merge commit, never a squash.

| Environment | Vercel project | Publishes | `APP_ENV` |
| --- | --- | --- | --- |
| QA | `pocket-shop-qa` | `main` | `qa` |
| Production | `pocket-shop` | `production` | Not set |

Each project has its own database and its own `ADMIN_PASSWORD`. `/api/health` names the environment, version and commit.

Released versions and their known issues are in the [changelog](CHANGELOG.md).

The footer shows the version, plus the commit when the site runs on Vercel. Include both in every bug report.

## Tests

There are none yet, on purpose. Testing starts after version 1.0, as it often does in real products.
