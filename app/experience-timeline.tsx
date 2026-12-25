const experience = [
  {
    company: "VOIS",
    role: "Senior Full Stack Engineer",
    start: "Feb 2026",
    end: "Present",
  },
  {
    company: "Wakeb",
    role: "Backend Developer",
    start: "Jun 2025",
    end: "Feb 2026",
  },
  {
    company: "Speero KSA",
    role: "Backend Developer",
    detail: "Remote",
    start: "Jan 2024",
    end: "Jun 2025",
  },
  {
    company: "IKEN Technology",
    role: "Software Engineer",
    start: "Oct 2022",
    end: "Dec 2023",
  },
  {
    company: "IKEN Technology",
    role: "Full Stack Developer",
    start: "Sep 2019",
    end: "May 2020",
  },
] as const;

export function ExperienceTimeline() {
  return (
    <section
      id="experience"
      aria-labelledby="experience-title"
      className="rounded-2xl border border-line bg-surface p-5 shadow-[0_16px_48px_rgba(20,33,61,0.06)] sm:p-7"
    >
      <div className="border-b border-line pb-5">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-secondary">
          Career path
        </p>
        <h2 id="experience-title" className="mt-2 text-xl font-semibold">
          Experience
        </h2>
      </div>

      <ol className="mt-5">
        {experience.map((item, index) => (
          <li
            key={`${item.company}-${item.start}`}
            className="relative grid grid-cols-[1.25rem_1fr] gap-3"
          >
            {index < experience.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-[0.3rem] top-5 w-px bg-line"
              />
            )}
            <span
              aria-hidden="true"
              className="relative mt-1.5 size-2.5 rounded-full border-2 border-link bg-surface"
            />
            <div className={index === experience.length - 1 ? "" : "pb-5"}>
              <p className="font-mono text-xs uppercase tracking-wide text-secondary">
                {item.start} - {item.end}
              </p>
              <p className="mt-1 font-medium">{item.role}</p>
              <p className="mt-1 text-sm text-secondary">
                {item.company}
                {"detail" in item ? ` · ${item.detail}` : ""}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
