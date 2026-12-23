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

Contentful access is isolated to `lib/contentful.ts` and runs on the server. The helper supports `Profile`, `Project`, and `BlogPost` entries and uses the Content Delivery API with build-time caching, ready for static export. The current page does not call Contentful yet; the next portfolio step will connect its content.

Copy `.env.example` to `.env.local` and fill in the Space ID, Delivery API token, and each model's actual Content Type ID. `CONTENTFUL_ENVIRONMENT` defaults to `master`. Keep `.env.local` private, never prefix the token with `NEXT_PUBLIC_`, and configure the same variables in the build environment before enabling CMS-backed pages. Static content updates when the site is rebuilt.

`Profile` field names and the exact `Project.cover`, `Project.links`, and rich-text field shapes were not specified, so the client preserves those values as Contentful JSON rather than guessing. The current `Project` model also lacks the requested case-study fields (role, architecture, decisions, stack, and outcome); confirm those fields before adding them.

See [PORTFOLIO-ROADMAP.md](./PORTFOLIO-ROADMAP.md) for the step-by-step implementation checklist.

## Checks and deployment

```bash
npm run lint
npm run build
```

The build creates a static site in `out/`. Deploy the contents of that directory to your static hosting provider. This project uses `output: "export"` and unoptimized `next/image` so it does not require a Next.js server or image optimization service at runtime.

Features that require a server at request time, such as dynamic routes without generated parameters, are not available in this static-export setup.
