# Makrana Premium: website and Admin CMS

## Start it on this computer

1. Start MongoDB (the address is `MONGODB_URI` in `.env.local`).
2. First time only: `npm.cmd run admin:create`. It asks for a username and password, and creates `SESSION_SECRET` if it is missing.
3. `npm.cmd run dev`, then open http://localhost:3000 (website) or http://localhost:3000/login (admin).

The first login adds the CMS pages, FAQs and testimonials to the database. It only adds what is missing and never overwrites or deletes existing records.

Other commands: `npm.cmd run lint`, `npm.cmd run build`, `npm.cmd run start`.

## Architecture

| Part | Technology | Where |
|---|---|---|
| Website and admin | Next.js 16 App Router, React 19, TypeScript, Tailwind 4 | `src/app`, `src/components` |
| Database | MongoDB through Mongoose 9 | `src/lib/models.ts`, `src/cms/server/models.ts` |
| Login | Signed session cookie (jose), bcrypt passwords | `src/lib/session.ts`, `src/cms/server/auth.ts` |
| Images | Cloudinary, or the database when Cloudinary is not configured | `src/cms/server/media.ts` |
| Enquiry emails | Resend or SMTP | `src/cms/server/notify.ts` |

### How content reaches the website

1. An admin form is drawn from field definitions in `src/cms/*.ts`.
2. The API checks the login, role, request origin and the same field definitions, then saves to MongoDB.
3. The website cache is cleared, so the next visit shows the new content. Pages also refresh by themselves every 5 minutes.
4. Pages are rendered on the server, so titles, schema and text are in the HTML that Google reads.

### Where to change things

| To add | Edit |
|---|---|
| A field on products, collections, FAQ and so on | `src/cms/resources.ts` (and the Mongoose schema) |
| A page builder section | `src/cms/blocks.ts` and `src/components/blocks/index.tsx` |
| A setting | `src/cms/settings.ts` |
| An SEO field | `src/cms/seo.ts` and `buildMetadata` in `src/cms/server/seo.ts` |
| A sidebar item | `src/components/admin/cms/nav.ts` |
| What a role may open | `src/cms/permissions.ts` |

### Collections in the database

Existing: `categories` (shown as Collections), `products`, `blogs`, `visitors`.

Added: `adminusers`, `pages` (with their sections, SEO and unpublished draft), `testimonials`, `faqs`, `redirects`, `settings` (header, footer, business, SEO, schema, integrations), `media`, `leads` (with notes and history), `activitylogs`, `pageviews`, `counters`, `ratelimits`, `migrations`.

### Roles

| Role | Access |
|---|---|
| Super Admin | Everything |
| Content Manager | Pages, header, footer, products, collections, blogs, media, analytics |
| SEO Manager | SEO, schema, redirects, media, analytics |
| Lead Manager | Enquiries only |

## Before going live

- Set these privately on the hosting service: `MONGODB_URI`, `SESSION_SECRET`, `CLOUDINARY_*`, and `RESEND_API_KEY` or the `SMTP_*` values. See `.env.example`.
- Back up the live database first.
- If the host limits upload size (Vercel allows about 4.5 MB per request), use smaller files or YouTube links for videos.
- Run `npm.cmd run admin:create` against the live database, or keep the existing `ADMIN_USER` and `HASHED_PASSWORD`: that account becomes the first Super Admin when it signs in.
