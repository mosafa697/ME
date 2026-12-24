# Portfolio delivery checklist

Work through one step at a time. For each step: implement only its scope, run the relevant checks, review the diff and preview, commit the change, then mark the step done here with its commit hash. Stop after each step for Mostafa's review before starting the next.

## Step 1 — Hero and EMS architecture-map draft (done)

- [x] Show Mostafa Magdy Ahmed, Senior Full Stack Engineer at VOIS, Cairo, the supplied statement, and Projects / Download CV actions.
- [x] Add an EMS (IKEN) map with the four requested layers: Interface, API, Domain, Data.
- [x] Mark every unconfirmed component and path as pending. Do not draw connections or animate a request dot until the real flow is confirmed.
- [x] Make layer selection keyboard accessible; stack the map below the hero on mobile.
- [x] Apply the supplied colors, Bricolage Grotesque / IBM Plex Sans typography, light/dark mode, and reduced-motion behavior.
- [x] Review the generated static output and commit as `defb7ef`.

## Step 2 — Contentful foundation (done)

- [x] Add typed, server-only Contentful access for build-time static generation; read credentials from environment variables and document required variables without committing secrets.
- [x] Support the supplied `Profile`, `Project` (`title`, `slug`, `description`, `cover`, `links`), and `BlogPost` (`title`, `slug`, `date`, `body`) models.
- [x] Keep unspecified Profile fields and cover/link/body shapes as validated Contentful JSON; do not infer field names or object structures.
- [x] Review and commit as `7e9052c`.

## Step 3 — Approved Contentful schema contract (done)

- [x] Type the approved Profile fields: name, title, company, location, statement, yearsExperience, email, githubUrl, linkedinUrl, and cvFile.
- [x] Type Project core and case-study fields without inventing project content.
- [x] Type `BlogPost.body` as Contentful Rich Text and document the draft field types.
- [x] Set draft Content Type IDs in `.env.example`; keep real credentials private.
- [x] Review and commit as `3dfc6b1`.

## Step 4 — Profile and all selected case studies (pending)

- [ ] Load Profile and Project entries from Contentful after models and entries exist.
- [ ] Include Speero's auto-parts e-commerce revamp (multi-tenant, modular Laravel); EMS (real-time conference analytics, Laravel, Vue, including work for EFG Hermes Conferences); E-Lawyer (secure attorney-client platform, Laravel, Vue); and the podcast platform (Node.js, MongoDB, REST APIs, Docker).
- [ ] Ask Mostafa to confirm each project's real components and request flow before drawing its map.
- [ ] Label missing roles, decisions, architecture, and outcomes as pending rather than inventing details or metrics.
- [ ] Review, commit, then mark done with the commit hash.

## Step 5 — Additional projects (pending)

- [ ] Include Telgani Car Rental (part-time, Laravel 10), azkar, jobify, Task Management System, and ACL system.
- [ ] Use provided links only; request missing repository URLs.
- [ ] Review, commit, then mark done with the commit hash.

## Step 6 — Experience timeline (pending)

- [ ] Add VOIS — Senior Full Stack Engineer, Feb 2026 to present.
- [ ] Add Wakeb — Backend Developer, Jun 2025 to Feb 2026.
- [ ] Add Speero KSA — Backend Developer (remote), Jan 2024 to Jun 2025.
- [ ] Add IKEN Technology — Software Engineer, Oct 2022 to Dec 2023.
- [ ] Add IKEN Technology — Full Stack Developer, Sep 2019 to May 2020.
- [ ] Review, commit, then mark done with the commit hash.

## Step 7 — Skills, education, and certificate (pending)

- [ ] Add Backend: Laravel, Node.js, Express; Frontend: React, Vue; Languages: JavaScript, PHP, Java.
- [ ] Add Data: MySQL, PostgreSQL, SQL Server, MongoDB; Tools: Git, Docker, Windows Server.
- [ ] Add Concepts: SOLID, OOP, MVC, design patterns, data structures; AI tools: GitHub Copilot, Claude Code, OpenCode. Do not use skill bars.
- [ ] Add B.Sc. Computer Science, Helwan University (2015–2019), graduation project graded Excellent.
- [ ] Add Software Architecture Essentials certificate.
- [ ] Review, commit, then mark done with the commit hash.

## Step 8 — Contact and profile links (pending)

- [ ] Add the supplied email and confirmed GitHub, LinkedIn, and CV links.
- [ ] Keep missing links visibly pending; never point to fabricated URLs or a nonexistent CV file.
- [ ] Review, commit, then mark done with the commit hash.

## Step 9 — Optional Contentful blog (deferred; no posts yet)

- [ ] Only when blog posts are available, generate a static blog index and post pages from Contentful `BlogPost` entries (`title`, `slug`, `date`, `body`); no BlogPost model, entries, or environment variable are required for the portfolio until then.
- [ ] Review, commit, then mark done with the commit hash.

## Step 10 — Full-site accessibility and responsive review (pending)

- [ ] Verify keyboard operation and text alternatives for every confirmed request path.
- [ ] Check mobile layouts, color contrast in both themes, and reduced-motion behavior; keep motion limited to user-triggered map paths.
- [ ] Review, commit, then mark done with the commit hash.

## Step 11 — SEO and social sharing (pending)

- [ ] Complete page metadata and add a social-share image without exposing private client information.
- [ ] Review, commit, then mark done with the commit hash.

## Step 12 — Final verification (pending)

- [ ] Run lint and production static-export build; verify generated pages and assets.
- [ ] Review the complete site and commit any final scoped fixes; mark done with the commit hash.
