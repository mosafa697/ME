# Mostafa Magdy — Portfolio

A personal portfolio built with Next.js, TypeScript, and Tailwind CSS. The site is configured for static export, so its production build can be hosted on any static web host.

## Getting started

Use Node.js 20.9 or newer, then install dependencies and start the development server:

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Contentful

Contentful access is isolated to `lib/contentful.ts` and runs on the server. The home page loads one published `Profile` and all published `Project` entries from the Content Delivery API at build time. Project descriptions, context, decisions, architecture layers, outcomes, technology lists, and valid HTTP(S) links are rendered from the entries. BlogPost remains optional and is not fetched unless the blog is added later.

Copy `.env.example` to `.env.local` and fill in the Space ID and Delivery API token. The draft required Content Type IDs are `profile` and `project`; create the Contentful models with those IDs or change the environment values to match. `CONTENTFUL_BLOG_POST_CONTENT_TYPE_ID` is optional and is only needed if blog content is added later. `CONTENTFUL_ENVIRONMENT` defaults to `master`. Keep `.env.local` private, never prefix the token with `NEXT_PUBLIC_`, and configure the same required variables in the build environment. Static content updates when the site is rebuilt.

The approved draft schema is:

- `Profile`: `name`, `title`, `company`, `location`, `statement`, `yearsExperience` (short text, e.g. `5+`), `email`, optional `githubUrl`, `linkedinUrl`, and `cvFile` (asset).
- `Project`: `title`, `slug`, `description` (Rich Text), `cover` (asset), `links` (Object), plus `context` (Rich Text), `role` (short text), `decisions` (Rich Text), `architecture` (Object), `stack` (short-text list), and `outcome` (Rich Text).
- `SkillGroup`: `title` (short text), `items` (short-text list), and `order` (integer).
- `Education`: `degree`, `institution`, `startYear`, `endYear`, and optional `detail` (short text).
- `Certificate`: `title` (short text).
- Optional `BlogPost` (only when publishing blogs): `title`, `slug`, `date` (date), and `body` (Rich Text).

Step 7 content types are optional until entries are published. Configure
`CONTENTFUL_SKILL_GROUP_CONTENT_TYPE_ID`, `CONTENTFUL_EDUCATION_CONTENT_TYPE_ID`,
and `CONTENTFUL_CERTIFICATE_CONTENT_TYPE_ID` when those draft models are created.
When the Profile `cvFile` links to a PDF asset, the build resolves its Contentful
asset URL and enables the CV link; the PDF opens in a new tab for viewing or
downloading.

Rich Text, assets, links, and architecture are preserved as Contentful JSON by the client. Architecture field values must contain only components and paths confirmed by Mostafa.

See [PORTFOLIO-ROADMAP.md](./PORTFOLIO-ROADMAP.md) for the step-by-step implementation checklist.

## Checks and deployment

```bash
npm run lint
npm run build
```

The build creates a static site in `out/`. Deploy the contents of that directory to your static hosting provider. This project uses `output: "export"` and unoptimized `next/image` so it does not require a Next.js server or image optimization service at runtime.

Features that require a server at request time, such as dynamic routes without generated parameters, are not available in this static-export setup.
