# Mostafa Magdy — Portfolio

A personal portfolio built with Next.js, TypeScript, and Tailwind CSS. The site is configured for static export, so its production build can be hosted on any static web host.

## Getting started

Use Node.js 20.9 or newer, then install dependencies and start the development server:

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Customize the portfolio

- Edit `app/page.tsx` to update the introduction, project cards, about section, and contact link.
- Replace `hello@example.com` with your email address before publishing.
- Update the page title and description in `app/layout.tsx`.
- Adjust colors and typography in `app/globals.css`.

The project cards and about copy contain starter text; replace them with your own projects and background.

## Checks and deployment

```bash
npm run lint
npm run build
```

The build creates a static site in `out/`. Deploy the contents of that directory to your static hosting provider. This project uses `output: "export"` and unoptimized `next/image` so it does not require a Next.js server or image optimization service at runtime.

Features that require a server at request time, such as dynamic routes without generated parameters, are not available in this static-export setup.
