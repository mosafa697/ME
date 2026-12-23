const projects = [
  {
    number: "01",
    title: "Your project title",
    category: "Web design / Development",
    description:
      "Add a short description of the project, the problem it solved, and your contribution.",
    tags: ["Your role", "Technology"],
  },
  {
    number: "02",
    title: "Another project",
    category: "Product / Case study",
    description:
      "Use this space to share the idea, your process, and the outcome of the work.",
    tags: ["Your role", "Technology"],
  },
  {
    number: "03",
    title: "A recent experiment",
    category: "Experiment / Open source",
    description:
      "Show a smaller project or experiment that says something about how you work.",
    tags: ["Your role", "Technology"],
  },
];

const navigation = [
  { label: "Work", href: "#work" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

export default function Home() {
  return (
    <div id="home" className="min-h-screen overflow-hidden">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 lg:px-8">
        <a
          href="#home"
          aria-label="Mostafa Magdy, home"
          className="flex items-center gap-3"
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-[#1d2826] text-sm font-semibold text-[#c7f27c]">
            MM
          </span>
          <span className="hidden font-semibold tracking-tight sm:inline">
            Mostafa Magdy
          </span>
        </a>

        <nav aria-label="Main navigation" className="flex gap-4 sm:gap-6">
          {navigation.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-xs text-[#59645f] transition-colors hover:text-[#1d2826] sm:text-sm"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <a
          href="#contact"
          className="hidden rounded-full border border-[#cbd0c8] px-4 py-2 text-sm font-medium transition-colors hover:border-[#1d2826] hover:bg-[#1d2826] hover:text-white sm:block"
        >
          Get in touch <span aria-hidden="true">↗</span>
        </a>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl gap-12 px-6 pb-24 pt-20 md:grid-cols-[1.4fr_0.6fr] md:items-end md:pb-32 md:pt-28 lg:px-8">
          <div>
            <p className="mb-7 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#59645f]">
              <span className="size-2 rounded-full bg-[#709c37]" />
              Portfolio
            </p>
            <h1 className="max-w-3xl text-6xl font-medium leading-[0.98] tracking-[-0.06em] sm:text-7xl md:text-8xl">
              Ideas,
              <br />
              <span className="text-[#709c37]">made tangible.</span>
            </h1>
          </div>
          <div className="max-w-sm md:justify-self-end">
            <p className="text-lg leading-8 text-[#59645f]">
              I’m Mostafa Magdy. This is a collection of selected work,
              experiments, and the thinking behind them.
            </p>
            <a
              href="#work"
              className="mt-7 inline-flex items-center gap-2 text-sm font-semibold underline decoration-[#9aa393] underline-offset-8 transition-colors hover:text-[#709c37]"
            >
              Explore selected work <span aria-hidden="true">↓</span>
            </a>
          </div>
        </section>

        <section
          id="work"
          className="border-y border-[#d9ddd5] bg-[#eeede7] px-6 py-20 md:py-28 lg:px-8"
        >
          <div className="mx-auto max-w-6xl">
            <div className="mb-12 flex items-end justify-between gap-6">
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#709c37]">
                  A few highlights
                </p>
                <h2 className="text-4xl font-medium tracking-[-0.045em] sm:text-5xl">
                  Selected work
                </h2>
              </div>
              <span className="hidden pb-2 text-sm text-[#59645f] sm:block">
                Case studies &amp; experiments
              </span>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {projects.map((project) => (
                <article
                  key={project.number}
                  className="group flex min-h-72 flex-col rounded-2xl border border-[#d9ddd5] bg-[#f8f7f2] p-6 transition-transform hover:-translate-y-1"
                >
                  <div className="mb-12 flex items-center justify-between">
                    <span className="text-sm font-medium text-[#709c37]">
                      {project.number}
                    </span>
                    <span className="text-xs text-[#78817b]">
                      {project.category}
                    </span>
                  </div>
                  <h3 className="text-2xl font-medium tracking-tight">
                    {project.title}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-[#59645f]">
                    {project.description}
                  </p>
                  <div className="mt-auto flex gap-2 pt-7">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-[#eeede7] px-3 py-1 text-xs text-[#59645f]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="about"
          className="mx-auto grid max-w-6xl gap-8 px-6 py-20 md:grid-cols-[0.7fr_1.3fr] md:py-28 lg:px-8"
        >
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#709c37]">
              A little context
            </p>
            <h2 className="text-4xl font-medium tracking-[-0.045em] sm:text-5xl">
              About me
            </h2>
          </div>
          <div className="max-w-2xl">
            <p className="text-2xl leading-relaxed tracking-tight text-[#39443f]">
              I care about clear thinking, considered details, and making things
              that are genuinely useful.
            </p>
            <p className="mt-5 leading-7 text-[#59645f]">
              Add your story here: what you do, what you care about, and the
              kind of work you’d like to take on next.
            </p>
          </div>
        </section>

        <section
          id="contact"
          className="mx-6 mb-8 rounded-3xl bg-[#1d2826] px-6 py-16 text-[#f8f7f2] md:mx-auto md:max-w-6xl md:px-12 md:py-20"
        >
          <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
            <div>
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#c7f27c]">
                Contact
              </p>
              <h2 className="max-w-xl text-4xl font-medium tracking-[-0.045em] sm:text-6xl">
                Have something in mind?
              </h2>
              <p className="mt-4 text-[#c1c9c2]">
                I’d love to hear what you’re working on.
              </p>
            </div>
            <a
              href="mailto:hello@example.com"
              className="inline-flex w-fit items-center gap-3 rounded-full bg-[#c7f27c] px-6 py-3 font-semibold text-[#1d2826] transition-colors hover:bg-white"
            >
              Say hello <span aria-hidden="true">↗</span>
            </a>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-6xl flex-col gap-3 px-6 pb-8 text-sm text-[#78817b] sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <span>© {new Date().getFullYear()} Mostafa Magdy</span>
        <a href="#home" className="transition-colors hover:text-[#1d2826]">
          Back to top ↑
        </a>
      </footer>
    </div>
  );
}
