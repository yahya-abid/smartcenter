# SmartCenter

SmartCenter is an education-management prototype for organizing students, teachers, groups, enrollments, attendance and payments. Its dashboard summarizes activity and exports student, payment and attendance reports to PDF or Excel.

**Status:** Implemented prototype. Hosted deployment and production operation are unverified.

## Stack and architecture

- Next.js 16 App Router, React 19, TypeScript, Tailwind CSS and Recharts.
- Prisma 7 with PostgreSQL. Clerk handles authentication. ExcelJS and pdf-lib generate reports on the server.
- The repository also contains Stripe and Clerk webhook handlers, BullMQ/Redis queues and workers, and an S3 client. These integrations require separate configuration and verification.

| Path | Responsibility |
|---|---|
| `src/app/dashboard/` | Dashboard pages, reporting and operational workflows |
| `src/app/api/` | Route handlers, reporting/export endpoints and webhooks |
| `src/lib/` | Database adapter, center lookup and integration clients |
| `src/jobs/` | Queue definitions and receipt/reminder worker modules |
| `prisma/` | PostgreSQL data model and migration history |

Authenticated requests resolve a center membership, then read or update center-scoped records. Report requests query PostgreSQL and format downloadable files server-side.

## Local setup

Use Node.js 24 LTS, npm, a local PostgreSQL database and a Clerk development instance. Use a local Redis instance when checking the payment and receipt queue path. Keep development credentials in `.env.local`.


```bash
git clone https://github.com/yahya-abid/smartcenter.git
cd smartcenter
npm ci
cp .env.example .env.local
```

In `.env.local`, set `DATABASE_URL`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` and the local app and sign-in/sign-up URLs. For database provisioning through Clerk, configure the Clerk webhook and its signing secret. Organization events create center and membership records. A signed-in account needs a matching membership to use center-scoped features. Use test credentials, synthetic records and optional integration settings from `.env.example`.


```bash
npx prisma generate
npx prisma migrate deploy
npm run dev
```

Open [localhost:3000](http://localhost:3000). Use `npm run lint` and `npm run build` for local checks. The repository has worker modules, but `package.json` has no worker startup script. Treat queue processing, object storage and billing as separate integration checks. Setup was checked against the repository files and scripts. End-to-end execution remains to be verified.

## Demo

With a development center and synthetic data, open `/dashboard/reports` and check both export formats. A public demo or screenshot is pending.

## Yahya Abid’s contributions

- [Reporting statistics, dashboard work and server-side PDF/Excel exports](https://github.com/yahya-abid/smartcenter/commit/daefdb29df7d2701be42acc571a73f634a6dda23).
- [Connected groups, enrollments, attendance and payments across dashboard pages and API routes](https://github.com/yahya-abid/smartcenter/commit/07403919a686637b330b599d509fd742a76c3e0d).
