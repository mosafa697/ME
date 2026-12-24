import { HeroMap } from "./hero-map";
import { ProjectList } from "./project-list";
import { ThemeToggle } from "./theme-toggle";
import { getProfiles, getProjects } from "../lib/contentful";

export default async function Home() {
  const [profiles, projects] = await Promise.all([getProfiles(), getProjects()]);

  if (profiles.length !== 1) {
    throw new Error(
      `Expected exactly one published Contentful Profile entry; received ${profiles.length}.`,
    );
  }

  const profile = profiles[0].fields;

  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <header className="flex items-center justify-between border-b border-line py-5">
          <a
            href="#home"
            aria-label="Mostafa Magdy Ahmed, home"
            className="font-mono text-sm font-semibold tracking-tight text-link"
          >
            MMA<span className="text-secondary">.DEV</span>
          </a>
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
              <button
                type="button"
                disabled
                aria-describedby="cv-status"
                className="inline-flex min-h-12 cursor-not-allowed items-center justify-center gap-2 rounded-md border border-line px-5 text-sm font-medium text-secondary opacity-75"
              >
                Download CV
                <span className="font-mono text-xs">PDF pending</span>
              </button>
            </div>
            <p id="cv-status" className="sr-only">
              Add a sanitized CV PDF to enable the download.
            </p>
          </div>

          <HeroMap />
        </section>

        <ProjectList projects={projects} />

        <footer className="border-t border-line py-5 text-xs text-secondary">
          EMS architecture is a draft. No system components or request flow are
          shown until confirmed.
        </footer>
      </div>
    </main>
  );
}
