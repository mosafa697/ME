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

- `Profile`: `name`, `title`, `company`, `location`, `statement`, `yearsExperience` (short text, e.g. `5+`), `email`, optional `phone`, `githubUrl`, `linkedinUrl`, and `cvFile` (asset).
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

## Checks

```bash
npm run lint
npm run build
```

## Deploy to Cloudflare Workers Builds

This is a Next.js static export. `npm run build` renders the site into `out/`,
and `wrangler.jsonc` configures an assets-only Worker to serve that directory.
The explicit Wrangler config prevents Next.js framework autoconfiguration from
adding a server adapter that this static site does not need.

In Workers Builds, connect this repository to a Worker named
`mostafa-magdy-portfolio` (it must match the `name` in `wrangler.jsonc`) and set:

- **Build command:** `npm run build`
- **Deploy command:** `npm run deploy`

Add these under **Settings > Build > Build variables and secrets** so Contentful
entries are available during static generation:

- `CONTENTFUL_SPACE_ID`
- `CONTENTFUL_DELIVERY_TOKEN` (mark as a secret)
- `CONTENTFUL_ENVIRONMENT`
- `CONTENTFUL_PROFILE_CONTENT_TYPE_ID`
- `CONTENTFUL_PROJECT_CONTENT_TYPE_ID`
- `CONTENTFUL_SKILL_GROUP_CONTENT_TYPE_ID`
- `CONTENTFUL_EDUCATION_CONTENT_TYPE_ID`
- `CONTENTFUL_CERTIFICATE_CONTENT_TYPE_ID`

Do not set the Delivery API token as a public/runtime variable. Contentful data
is fetched during the build, so the deployed Worker does not need these values
at runtime. Blog content type configuration remains optional.

For a local Cloudflare preview, run `npm run preview`; this builds the export and
serves it with Wrangler locally. The static export can also be hosted by other
static hosting providers; it does not require a Next.js server or image
optimization service at runtime.

Features that require a server at request time, such as dynamic routes without generated parameters, are not available in this static-export setup.

## Refresh after Contentful updates

This site is generated from Contentful during `npm run build`. Publishing or
editing an entry does not change the deployed HTML immediately. To update the
live site automatically:

1. In Cloudflare, open **Workers & Pages > mostafa-magdy-portfolio > Settings > Builds**.
2. Create or copy a Deploy Hook URL.
3. In Contentful, open **Settings > Webhooks**, create a webhook, and set the
   request URL to the Cloudflare Deploy Hook URL.
4. Enable Contentful publish, unpublish, and delete events for the `Profile`,
   `Project`, `SkillGroup`, `Education`, and `Certificate` content types.
5. Use the `application/json` Contentful webhook format and trigger on Entry
   and Asset events.

Each trigger rebuilds and redeploys `out/`, so the new Contentful data replaces
the static HTML. Browser refresh then shows the updated deployment. This is
preferred over a short browser refresh interval because the Delivery API
credentials remain build-only and the visitor site stays static.
