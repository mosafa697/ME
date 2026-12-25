import { ExperienceTimeline } from "./experience-timeline";
import { ProjectList } from "./project-list";
import { SkillsAndCredentials } from "./skills-and-credentials";
import { ThemeToggle } from "./theme-toggle";
import {
  getCertificates,
  getCvUrl,
  getEducation,
  getProfiles,
  getProjects,
  getSkillGroups,
} from "../lib/contentful";

export default async function Home() {
  const [profiles, projects, skillGroups, education, certificates] =
    await Promise.all([
      getProfiles(),
      getProjects(),
      getSkillGroups(),
      getEducation(),
      getCertificates(),
    ]);

  if (profiles.length !== 1) {
    throw new Error(
      `Expected exactly one published Contentful Profile entry; received ${profiles.length}.`,
    );
  }

  const profile = profiles[0].fields;
  const cvUrl = await getCvUrl(profile.cvFile);

  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line py-4">
          <a
            href="#home"
            aria-label="Mostafa Magdy Ahmed, home"
            className="font-mono text-sm font-semibold tracking-tight text-link"
          >
            MMA<span className="text-secondary">.DEV</span>
          </a>
          <nav
            aria-label="Main navigation"
            className="order-3 w-full sm:order-none sm:w-auto"
          >
            <ul className="flex flex-wrap items-center gap-x-2 gap-y-1">
              {[
                { href: "#experience", label: "Experience" },
                { href: "#projects", label: "Projects" },
                { href: "#skills", label: "Skills" },
                { href: "#contact", label: "Contact" },
              ].map(({ href, label }) => (
                <li key={href}>
                  <a
                    href={href}
                    className="inline-flex min-h-10 items-center rounded-md px-2 text-sm text-secondary transition-colors hover:text-link focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <ThemeToggle />
        </header>

        <section
          id="home"
          aria-labelledby="hero-title"
          className="grid gap-12 py-12 sm:py-16 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-16 lg:py-24"
        >
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-secondary">
              {profile.company} · {profile.location}
            </p>
            <h1
              id="hero-title"
              className="mt-5 max-w-2xl text-5xl font-semibold leading-[1.02] text-ink sm:text-6xl lg:text-7xl"
            >
              {profile.name}
            </h1>
            <p className="mt-5 text-xl font-medium text-link sm:text-2xl">
              {profile.title}
            </p>
            <p className="mt-7 max-w-xl text-lg leading-8 text-secondary">
              {profile.statement}
            </p>
            <p className="mt-4 max-w-xl leading-7 text-secondary">
              Experience: {profile.yearsExperience}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#projects"
                className="inline-flex min-h-12 items-center justify-center rounded-md bg-link px-5 font-medium text-page transition-colors hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link"
              >
                Projects
              </a>
              <a
                href="#skills"
                className="inline-flex min-h-12 items-center justify-center rounded-md border border-line px-5 font-medium text-ink transition-colors hover:border-link focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link"
              >
                Skills
              </a>
              {cvUrl ? (
                <a
                  href={cvUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-describedby="cv-status"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-line px-5 text-sm font-medium text-ink transition-colors hover:border-link focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link"
                >
                  Download CV
                  <span className="font-mono text-xs">PDF · new tab</span>
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  aria-describedby="cv-status"
                  className="inline-flex min-h-12 cursor-not-allowed items-center justify-center gap-2 rounded-md border border-line px-5 text-sm font-medium text-secondary opacity-75"
                >
                  Download CV
                  <span className="font-mono text-xs">PDF pending</span>
                </button>
              )}
            </div>
            <p id="cv-status" className="sr-only">
              {cvUrl
                ? "Opens the CV PDF in a new tab, where it can be downloaded."
                : "Add a sanitized CV PDF to enable the download."}
            </p>
          </div>

          <ExperienceTimeline />
        </section>

        <ProjectList projects={projects} />

        <SkillsAndCredentials
          skillGroups={skillGroups}
          education={education}
          certificates={certificates}
        />

        <footer
          id="contact"
          aria-labelledby="contact-title"
          className="border-t border-line py-10 sm:py-12"
        >
          <div className="flex flex-wrap items-start justify-between gap-8">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-secondary">
                Contact
              </p>
              <h2 id="contact-title" className="mt-2 text-2xl font-semibold">
                Let&apos;s connect
              </h2>
              <a
                href={`mailto:${profile.email}`}
                className="mt-3 inline-flex min-h-10 items-center text-link underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link"
              >
                {profile.email}
              </a>
            </div>

            <nav aria-label="Contact and page links">
              <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
                {profile.githubUrl && (
                  <li>
                    <a
                      href={profile.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-10 items-center text-link underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link"
                    >
                      GitHub
                    </a>
                  </li>
                )}
                {profile.linkedinUrl && (
                  <li>
                    <a
                      href={profile.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-10 items-center text-link underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link"
                    >
                      LinkedIn
                    </a>
                  </li>
                )}
                {cvUrl && (
                  <li>
                    <a
                      href={cvUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-10 items-center text-link underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link"
                    >
                      CV
                    </a>
                  </li>
                )}
                <li>
                  <a
                    href="#home"
                    className="inline-flex min-h-10 items-center text-link underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link"
                  >
                    Back to top
                  </a>
                </li>
              </ul>
            </nav>
          </div>
          <p className="mt-8 border-t border-line pt-4 text-xs text-secondary">
            © {new Date().getFullYear()} {profile.name}
          </p>
        </footer>
      </div>
    </main>
  );
}
