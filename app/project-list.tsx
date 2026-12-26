"use client";

import { useState } from "react";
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

function getRepositoryUrl(
  links: ContentfulObject | undefined,
): string | undefined {
  if (!links) {
    return undefined;
  }

  const entry = Object.entries(links).find(
    ([key]) => /repository|repo|github/i.test(key),
  );
  if (!entry || typeof entry[1] !== "string") {
    return undefined;
  }

  try {
    const url = new URL(entry[1]);
    if (url.protocol === "https:" || url.protocol === "http:") {
      return url.toString();
    }
  } catch {
    return undefined;
  }

  return undefined;
}

function splitCatchLine(description: string): readonly [string, string] {
  const match = description.match(/^(.{20,120}?[.!?])\s*([\s\S]*)$/);
  return match ? [match[1].trim(), match[2].trim()] : [description, ""];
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
  const [openProjectId, setOpenProjectId] = useState<string | null>(
    projects[0]?.sys.id ?? null,
  );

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
        <div className="mt-6 space-y-4">
          {projects.map((project) => {
            const description = richTextToText(project.fields.description);
            const repositoryUrl = getRepositoryUrl(project.fields.links);
            const [catchLine, remainingDescription] =
              splitCatchLine(description);

            return (
              <details
                key={project.sys.id}
                open={openProjectId === project.sys.id}
                onToggle={(event) => {
                  if (event.currentTarget.open) {
                    setOpenProjectId(project.sys.id);
                  } else {
                    setOpenProjectId((currentId) =>
                      currentId === project.sys.id ? null : currentId,
                    );
                  }
                }}
                className="group overflow-hidden rounded-xl border border-line bg-surface"
              >
                <summary className="relative flex cursor-pointer list-none items-center gap-4 px-5 py-5 marker:hidden focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-link sm:px-6">
                  <span className="absolute inset-y-5 left-0 w-1 rounded-r-full bg-link" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {repositoryUrl ? (
                        <a
                          href={repositoryUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="group/title text-xl font-semibold text-ink underline-offset-4 hover:text-link hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link sm:text-2xl"
                        >
                          {project.fields.title}
                          <span
                            aria-hidden="true"
                            className="ml-2 inline-block text-sm text-secondary transition-transform group-hover/title:-translate-y-0.5 group-hover/title:translate-x-0.5"
                          >
                            ↗
                          </span>
                        </a>
                      ) : (
                        <h3 className="text-xl font-semibold sm:text-2xl">
                          {project.fields.title}
                        </h3>
                      )}
                      {project.fields.role && (
                        <span className="rounded-full border border-amber/50 bg-amber/10 px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wide text-ink">
                          {project.fields.role}
                        </span>
                      )}
                    </div>
                  </div>
                  <svg
                    viewBox="0 0 24 24"
                    width="20"
                    height="20"
                    aria-hidden="true"
                    className="shrink-0 rotate-0 text-secondary transition-transform group-open:rotate-180"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </summary>

                <div className="border-t border-line px-5 py-6 sm:px-6 sm:py-7">
                  {catchLine && (
                    <p className="max-w-4xl text-lg font-semibold leading-8 text-ink sm:text-xl">
                      {catchLine}
                    </p>
                  )}
                  {remainingDescription && (
                    <p className="mt-2 max-w-4xl whitespace-pre-line leading-7 text-secondary">
                      {remainingDescription}
                    </p>
                  )}

                  {project.fields.stack && project.fields.stack.length > 0 && (
                    <ul
                      aria-label={`${project.fields.title} technology stack`}
                      className="mt-5 flex flex-wrap gap-2"
                    >
                      {project.fields.stack.map((technology) => (
                        <li
                          key={technology}
                          className="rounded-md border border-line bg-page px-2.5 py-1.5 font-mono text-xs font-medium text-secondary"
                        >
                          {technology}
                        </li>
                      ))}
                    </ul>
                  )}

                  <ProjectDetails project={project} />
                </div>
              </details>
            );
          })}
        </div>
      )}
    </section>
  );
}
