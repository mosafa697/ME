import type {
  CertificateFields,
  ContentfulEntry,
  EducationFields,
  SkillGroupFields,
} from "../lib/contentful";

interface SkillsAndCredentialsProps {
  skillGroups: readonly ContentfulEntry<SkillGroupFields>[];
  education: readonly ContentfulEntry<EducationFields>[];
  certificates: readonly ContentfulEntry<CertificateFields>[];
}

export function SkillsAndCredentials({
  skillGroups,
  education,
  certificates,
}: SkillsAndCredentialsProps) {
  const sortedSkillGroups = [...skillGroups].sort(
    (a, b) => a.fields.order - b.fields.order,
  );

  return (
    <section
      id="skills"
      aria-labelledby="skills-title"
      className="border-t border-line py-12 sm:py-16"
    >
      <div className="border-b border-line pb-5">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-secondary">
          Capabilities
        </p>
        <h2 id="skills-title" className="mt-2 text-3xl font-semibold">
          Skills &amp; Credentials
        </h2>
      </div>

      {sortedSkillGroups.length > 0 && (
        <div className="grid gap-4 pt-8 sm:grid-cols-2 lg:grid-cols-3">
          {sortedSkillGroups.map((group) => (
            <article
              key={group.sys.id}
              className="rounded-xl border border-line bg-surface p-5"
            >
              <h3 className="font-semibold">{group.fields.title}</h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {group.fields.items.map((item) => (
                  <li
                    key={item}
                    className="rounded border border-line px-2 py-1 font-mono text-xs text-secondary"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}

      {(education.length > 0 || certificates.length > 0) && (
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {education.map((item) => (
            <article
              key={item.sys.id}
              className="rounded-xl border border-line p-5"
            >
              <p className="font-mono text-xs uppercase tracking-wide text-secondary">
                Education
              </p>
              <h3 className="mt-2 font-semibold">{item.fields.degree}</h3>
              <p className="mt-1 text-sm text-secondary">
                {item.fields.institution}
              </p>
              <p className="mt-2 font-mono text-xs text-secondary">
                {item.fields.startYear} - {item.fields.endYear}
              </p>
              {item.fields.detail && (
                <p className="mt-3 text-sm leading-6 text-secondary">
                  {item.fields.detail}
                </p>
              )}
            </article>
          ))}

          {certificates.length > 0 && (
            <article className="rounded-xl border border-line p-5">
              <p className="font-mono text-xs uppercase tracking-wide text-secondary">
                Certificates
              </p>
              <ul className="mt-3 space-y-2">
                {certificates.map((certificate) => (
                  <li
                    key={certificate.sys.id}
                    className="border-l-2 border-link pl-3 text-sm"
                  >
                    {certificate.fields.title}
                  </li>
                ))}
              </ul>
            </article>
          )}
        </div>
      )}

      {sortedSkillGroups.length === 0 &&
        education.length === 0 &&
        certificates.length === 0 && (
          <p className="py-8 text-secondary">
            Skills and credentials will appear here when published in Contentful.
          </p>
        )}
    </section>
  );
}
