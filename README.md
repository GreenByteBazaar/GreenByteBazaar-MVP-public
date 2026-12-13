# GreenByteBazaar MVP

The current web application for the GreenByteBazaar graduation project. This
repository contains the project's main-branch source; it is an MVP and is not
presented as a production service.

## Stack

- Next.js 15, React 19, and TypeScript
- Prisma with PostgreSQL
- Google OAuth and email verification

## Local development

Use Node.js and pnpm 10.8.0. Copy `.env.example` to `.env` and set the values
for your local development services before running the application:

```powershell
Copy-Item .env.example .env
pnpm install
pnpm prisma db push
pnpm dev
```

`pnpm prisma db push` changes the configured database schema. Point it only at a
local or disposable development database. The `pnpm build` script also runs
`prisma db push`; do not run it against a production database.

## Configuration

`.env.example` lists the environment variables used by the app. It contains
placeholders only. Keep real credentials in your local `.env` file and never
commit them.

## Attribution and license

This project is based on the [ChadNext](https://github.com/moinulmoin/chadnext)
starter. The upstream MIT license and copyright notice are retained in
[`LICENSE`](LICENSE).
