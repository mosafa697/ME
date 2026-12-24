import type {
  ContentfulEntry,
  ContentfulObject,
  ContentfulRichTextDocument,
  ContentfulValue,
  ProjectFields,
} from "../lib/contentful";

interface ProjectListProps {
  projects: readonly ContentfulEntry<ProjectFields>[];
}

interface ArchitectureLayer {
  layer: string;
  components: readonly string[];
}

function isContentfulObject(value: ContentfulValue): value is ContentfulObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function contentfulValueToText(value: ContentfulValue): string {
  if (typeof value === "string") {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map(contentfulValueToText).join("");
  }

  if (isContentfulObject(value)) {
    if (value.nodeType === "text" && typeof value.value === "string") {
      return value.value;
    }

    const content = value.content;
    if (Array.isArray(content)) {
      const text = content.map(contentfulValueToText).join("");
      return ["paragraph", "heading-1", "heading-2", "heading-3", "list-item"]
        .includes(String(value.nodeType))
        ? `${text}\n`
        : text;
    }
  }

  return "";
}

function richTextToText(document: ContentfulRichTextDocument): string {
  return document.content
    .map(contentfulValueToText)
    .join("")
    .trim();
}

function getString(
  object: ContentfulObject | undefined,
  key: string,
): string | undefined {
  const value = object?.[key];
  return typeof value === "string" ? value : undefined;
}

function getProjectLinks(
  links: ContentfulObject | undefined,
): readonly { label: string; href: string }[] {
  if (!links) {
    return [];
  }

  return Object.entries(links).flatMap(([key, value]) => {
    if (typeof value !== "string") {
      return [];
    }

    let url: URL;
    try {
      url = new URL(value);
    } catch {
      throw new Error(`Contentful Project link "${key}" must be a valid URL.`);
    }

    if (url.protocol !== "https:" && url.protocol !== "http:") {
      throw new Error(
        `Contentful Project link "${key}" must use HTTP or HTTPS.`,
      );
    }

    const label = key
      .split(/[-_]/)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");

    return [{ label, href: value }];
  });
}

function getArchitectureLayers(
  architecture: ContentfulObject | undefined,
): readonly ArchitectureLayer[] {
  const flow = architecture?.flow;
  if (flow === undefined) {
    return [];
  }
  if (!Array.isArray(flow)) {
    throw new Error("Contentful Project architecture flow must be a list.");
  }

  return flow.map((value, index) => {
    if (!isContentfulObject(value)) {
      throw new Error(
        `Contentful Project architecture flow item ${index} must be an Object.`,
      );
    }
    const layer = value.layer;
    const components = value.components;
    if (
      typeof layer !== "string" ||
      !Array.isArray(components) ||
      components.some((component) => typeof component !== "string")
    ) {
      throw new Error(
        `Contentful Project architecture flow item ${index} needs a layer and string components.`,
      );
    }

    return { layer, components };
  });
}

function ProjectDetails({
  project,
}: {
  project: ContentfulEntry<ProjectFields>;
}) {
  const { fields } = project;
  const context = fields.context ? richTextToText(fields.context) : "";
  const decisions = fields.decisions ? richTextToText(fields.decisions) : "";
  const outcome = fields.outcome ? richTextToText(fields.outcome) : "";
  const architectureLabel = getString(fields.architecture, "diagramLabel");
  const architectureLayers = getArchitectureLayers(fields.architecture);

  if (
    !context &&
    !fields.role &&
    !decisions &&
    !architectureLabel &&
    architectureLayers.length === 0 &&
    !outcome
  ) {
    return null;
  }

  return (
    <dl className="mt-6 grid gap-5 border-t border-line pt-5 sm:grid-cols-2">
      {context && (
        <div>
          <dt className="font-mono text-xs uppercase tracking-wide text-secondary">
            Context
          </dt>
          <dd className="mt-2 whitespace-pre-line text-sm leading-6">{context}</dd>
        </div>
      )}
      {fields.role && (
        <div>
          <dt className="font-mono text-xs uppercase tracking-wide text-secondary">
            Role
          </dt>
          <dd className="mt-2 text-sm leading-6">{fields.role}</dd>
        </div>
      )}
      {decisions && (
        <div>
          <dt className="font-mono text-xs uppercase tracking-wide text-secondary">
            Decisions
          </dt>
          <dd className="mt-2 whitespace-pre-line text-sm leading-6">
            {decisions}
          </dd>
        </div>
      )}
      {(architectureLabel || architectureLayers.length > 0) && (
        <div>
          <dt className="font-mono text-xs uppercase tracking-wide text-secondary">
            Architecture
          </dt>
          <dd className="mt-2 text-sm leading-6">
            {architectureLabel && <p>{architectureLabel}</p>}
            {architectureLayers.length > 0 && (
              <ol className="mt-3 space-y-2">
                {architectureLayers.map(({ layer, components }) => (
                  <li key={layer} className="border-l-2 border-line pl-3">
                    <span className="font-medium">{layer}</span>
                    {components.length > 0 && (
                      <span className="text-secondary">
                        {" "}
                        — {components.join(", ")}
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </dd>
        </div>
      )}
      {outcome && (
        <div>
          <dt className="font-mono text-xs uppercase tracking-wide text-secondary">
            Outcome
          </dt>
          <dd className="mt-2 whitespace-pre-line text-sm leading-6">
            {outcome}
          </dd>
        </div>
      )}
    </dl>
  );
}

export function ProjectList({ projects }: ProjectListProps) {
  return (
    <section
      id="projects"
      aria-labelledby="projects-title"
      className="scroll-mt-8 py-12 sm:py-16"
    >
      <div className="border-b border-line pb-5">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-secondary">
          Selected work
        </p>
        <h2 id="projects-title" className="mt-2 text-3xl font-semibold">
          Projects
        </h2>
      </div>

      {projects.length === 0 ? (
        <p className="py-8 text-secondary">
          No published projects are available yet.
        </p>
      ) : (
        <div className="divide-y divide-line">
          {projects.map((project) => {
            const description = richTextToText(project.fields.description);
            const links = getProjectLinks(project.fields.links);

            return (
              <article key={project.sys.id} className="py-8 sm:py-10">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h3 className="text-2xl font-semibold">
                    {project.fields.title}
                  </h3>
                  {project.fields.role && (
                    <span className="font-mono text-xs uppercase tracking-wide text-secondary">
                      {project.fields.role}
                    </span>
                  )}
                </div>

                {description && (
                  <p className="mt-3 max-w-3xl whitespace-pre-line leading-7 text-secondary">
                    {description}
                  </p>
                )}

                {project.fields.stack && project.fields.stack.length > 0 && (
                  <ul
                    aria-label={`${project.fields.title} technology stack`}
                    className="mt-4 flex flex-wrap gap-2"
                  >
                    {project.fields.stack.map((technology) => (
                      <li
                        key={technology}
                        className="rounded border border-line px-2 py-1 font-mono text-xs text-secondary"
                      >
                        {technology}
                      </li>
                    ))}
                  </ul>
                )}

                <ProjectDetails project={project} />

                {links.length > 0 && (
                  <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
                    {links.map(({ label, href }) => (
                      <li key={label}>
                        <a
                          href={href}
                          className="text-sm font-medium text-link underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link"
                        >
                          {label}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
