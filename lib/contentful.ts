import "server-only";

export type ContentfulValue =
  | string
  | number
  | boolean
  | null
  | readonly ContentfulValue[]
  | { readonly [key: string]: ContentfulValue };

export type ContentfulObject = Readonly<Record<string, ContentfulValue>>;

export interface ContentfulRichTextDocument {
  nodeType: "document";
  data: ContentfulObject;
  content: readonly ContentfulValue[];
}

export interface ContentfulEntry<TFields extends object> {
  sys: {
    id: string;
  };
  fields: TFields;
}

export interface ProfileFields {
  name: string;
  title: string;
  company: string;
  location: string;
  statement: string;
  yearsExperience: string;
  email: string;
  phone?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  cvFile?: ContentfulValue;
}

export interface ProjectFields {
  title: string;
  slug: string;
  description: ContentfulRichTextDocument;
  cover?: ContentfulValue;
  links?: ContentfulObject;
  context?: ContentfulRichTextDocument;
  role?: string;
  decisions?: ContentfulRichTextDocument;
  architecture?: ContentfulObject;
  stack?: readonly string[];
  outcome?: ContentfulRichTextDocument;
}

export interface BlogPostFields {
  title: string;
  slug: string;
  date: string;
  body: ContentfulRichTextDocument;
}

export interface SkillGroupFields {
  title: string;
  items: readonly string[];
  order: number;
}

export interface EducationFields {
  degree: string;
  institution: string;
  startYear: number;
  endYear: number;
  detail?: string;
}

export interface CertificateFields {
  title: string;
}

type ContentfulModel =
  | "Profile"
  | "Project"
  | "BlogPost"
  | "SkillGroup"
  | "Education"
  | "Certificate";
type ContentfulPage = {
  items: unknown[];
  total: number;
};
type FieldsParser<TFields extends object> = (value: unknown) => TFields;

const contentTypeIdEnvironmentVariables: Record<ContentfulModel, string> = {
  Profile: "CONTENTFUL_PROFILE_CONTENT_TYPE_ID",
  Project: "CONTENTFUL_PROJECT_CONTENT_TYPE_ID",
  BlogPost: "CONTENTFUL_BLOG_POST_CONTENT_TYPE_ID",
  SkillGroup: "CONTENTFUL_SKILL_GROUP_CONTENT_TYPE_ID",
  Education: "CONTENTFUL_EDUCATION_CONTENT_TYPE_ID",
  Certificate: "CONTENTFUL_CERTIFICATE_CONTENT_TYPE_ID",
};

const entriesPerPage = 1000;
const contentfulApiUrl = "https://cdn.contentful.com";

function requiredEnvironmentVariable(name: string): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isContentfulObject(
  value: ContentfulValue,
): value is ContentfulObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isContentfulArray(
  value: ContentfulValue,
): value is readonly ContentfulValue[] {
  return Array.isArray(value);
}

function parseContentfulValue(value: unknown, fieldName: string): ContentfulValue {
  if (
    value === null ||
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item, index) =>
      parseContentfulValue(item, `${fieldName}[${index}]`),
    );
  }

  if (isRecord(value)) {
    const parsed: Record<string, ContentfulValue> = {};

    for (const [key, item] of Object.entries(value)) {
      parsed[key] = parseContentfulValue(item, `${fieldName}.${key}`);
    }

    return parsed;
  }

  throw new Error(`Unsupported Contentful value at ${fieldName}.`);
}

function parseRichTextDocument(
  value: unknown,
  fieldName: string,
): ContentfulRichTextDocument {
  const parsed = parseContentfulValue(value, fieldName);

  if (
    !isContentfulObject(parsed) ||
    parsed.nodeType !== "document" ||
    !isContentfulObject(parsed.data) ||
    !isContentfulArray(parsed.content)
  ) {
    throw new Error(`Contentful field ${fieldName} must be a Rich Text document.`);
  }

  return {
    nodeType: "document",
    data: parsed.data,
    content: parsed.content,
  };
}

function parseContentfulObject(
  value: unknown,
  fieldName: string,
): ContentfulObject {
  const parsed = parseContentfulValue(value, fieldName);

  if (!isContentfulObject(parsed)) {
    throw new Error(`Contentful field ${fieldName} must be an Object.`);
  }

  return parsed;
}

function requiredStringField(
  fields: Record<string, unknown>,
  name: string,
  modelName: ContentfulModel,
): string {
  const value = fields[name];

  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`Contentful ${modelName} entry is missing its ${name} field.`);
  }

  return value;
}

function optionalStringField(
  fields: Record<string, unknown>,
  name: string,
  modelName: ContentfulModel,
): string | undefined {
  const value = fields[name];

  if (value === undefined) {
    return undefined;
  }

  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(
      `Contentful ${modelName} field ${name} must be a non-empty string.`,
    );
  }

  return value;
}

function optionalHttpUrlField(
  fields: Record<string, unknown>,
  name: string,
  modelName: ContentfulModel,
): string | undefined {
  const value = optionalStringField(fields, name, modelName);
  if (value === undefined) {
    return undefined;
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`Contentful ${modelName} field ${name} must be a valid URL.`);
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error(
      `Contentful ${modelName} field ${name} must use HTTP or HTTPS.`,
    );
  }

  return url.toString();
}

function optionalContentfulField(
  fields: Record<string, unknown>,
  name: string,
  modelName: ContentfulModel,
): ContentfulValue | undefined {
  if (fields[name] === undefined) {
    return undefined;
  }

  return parseContentfulValue(fields[name], `${modelName}.${name}`);
}

function optionalRichTextField(
  fields: Record<string, unknown>,
  name: string,
  modelName: ContentfulModel,
): ContentfulRichTextDocument | undefined {
  if (fields[name] === undefined) {
    return undefined;
  }

  return parseRichTextDocument(fields[name], `${modelName}.${name}`);
}

function optionalObjectField(
  fields: Record<string, unknown>,
  name: string,
  modelName: ContentfulModel,
): ContentfulObject | undefined {
  if (fields[name] === undefined) {
    return undefined;
  }

  return parseContentfulObject(fields[name], `${modelName}.${name}`);
}

function optionalStringListField(
  fields: Record<string, unknown>,
  name: string,
  modelName: ContentfulModel,
): readonly string[] | undefined {
  const value = fields[name];

  if (value === undefined) {
    return undefined;
  }

  if (
    !Array.isArray(value) ||
    value.some((item) => typeof item !== "string" || item.trim() === "")
  ) {
    throw new Error(`Contentful ${modelName} field ${name} must be a list of strings.`);
  }

  return value;
}

function requiredIntegerField(
  fields: Record<string, unknown>,
  name: string,
  modelName: ContentfulModel,
): number {
  const value = fields[name];
  const parsedValue =
    typeof value === "number"
      ? value
      : typeof value === "string" && /^-?\d+$/.test(value.trim())
        ? Number(value)
        : Number.NaN;

  if (!Number.isSafeInteger(parsedValue)) {
    throw new Error(
      `Contentful ${modelName} field ${name} must be an integer or integer string.`,
    );
  }

  return parsedValue;
}

function parseProfileFields(value: unknown): ProfileFields {
  if (!isRecord(value)) {
    throw new Error("Contentful Profile entry has invalid fields.");
  }

  return {
    name: requiredStringField(value, "name", "Profile"),
    title: requiredStringField(value, "title", "Profile"),
    company: requiredStringField(value, "company", "Profile"),
    location: requiredStringField(value, "location", "Profile"),
    statement: requiredStringField(value, "statement", "Profile"),
    yearsExperience: requiredStringField(value, "yearsExperience", "Profile"),
    email: requiredStringField(value, "email", "Profile"),
    phone: optionalStringField(value, "phone", "Profile"),
    githubUrl: optionalHttpUrlField(value, "githubUrl", "Profile"),
    linkedinUrl: optionalHttpUrlField(value, "linkedinUrl", "Profile"),
    cvFile: optionalContentfulField(value, "cvFile", "Profile"),
  };
}

function parseProjectFields(value: unknown): ProjectFields {
  if (!isRecord(value)) {
    throw new Error("Contentful Project entry has invalid fields.");
  }

  return {
    title: requiredStringField(value, "title", "Project"),
    slug: requiredStringField(value, "slug", "Project"),
    description: parseRichTextDocument(
      value.description,
      "Project.description",
    ),
    cover: optionalContentfulField(value, "cover", "Project"),
    links: optionalObjectField(value, "links", "Project"),
    context: optionalRichTextField(value, "context", "Project"),
    role: optionalStringField(value, "role", "Project"),
    decisions: optionalRichTextField(value, "decisions", "Project"),
    architecture: optionalObjectField(value, "architecture", "Project"),
    stack: optionalStringListField(value, "stack", "Project"),
    outcome: optionalRichTextField(value, "outcome", "Project"),
  };
}

function parseBlogPostFields(value: unknown): BlogPostFields {
  if (!isRecord(value)) {
    throw new Error("Contentful BlogPost entry has invalid fields.");
  }

  return {
    title: requiredStringField(value, "title", "BlogPost"),
    slug: requiredStringField(value, "slug", "BlogPost"),
    date: requiredStringField(value, "date", "BlogPost"),
    body: parseRichTextDocument(value.body, "BlogPost.body"),
  };
}

function parseSkillGroupFields(value: unknown): SkillGroupFields {
  if (!isRecord(value)) {
    throw new Error("Contentful SkillGroup entry has invalid fields.");
  }

  return {
    title: requiredStringField(value, "title", "SkillGroup"),
    items: optionalStringListField(value, "items", "SkillGroup") ?? [],
    order: requiredIntegerField(value, "order", "SkillGroup"),
  };
}

function parseEducationFields(value: unknown): EducationFields {
  if (!isRecord(value)) {
    throw new Error("Contentful Education entry has invalid fields.");
  }

  return {
    degree: requiredStringField(value, "degree", "Education"),
    institution: requiredStringField(value, "institution", "Education"),
    startYear: requiredIntegerField(value, "startYear", "Education"),
    endYear: requiredIntegerField(value, "endYear", "Education"),
    detail: optionalStringField(value, "detail", "Education"),
  };
}

function parseCertificateFields(value: unknown): CertificateFields {
  if (!isRecord(value)) {
    throw new Error("Contentful Certificate entry has invalid fields.");
  }

  return {
    title: requiredStringField(value, "title", "Certificate"),
  };
}

function getAssetId(value: ContentfulValue): string {
  if (!isContentfulObject(value) || !isContentfulObject(value.sys)) {
    throw new Error("Contentful Profile cvFile must reference an Asset.");
  }

  const { sys } = value;
  if (
    sys.type !== "Link" ||
    sys.linkType !== "Asset" ||
    typeof sys.id !== "string" ||
    sys.id.trim() === ""
  ) {
    throw new Error("Contentful Profile cvFile must reference an Asset.");
  }

  return sys.id;
}

function parseCvAssetUrl(value: unknown): string {
  if (!isRecord(value) || !isRecord(value.fields)) {
    throw new Error("Contentful CV asset response has invalid fields.");
  }

  const fileField = value.fields.file;
  if (!isRecord(fileField)) {
    throw new Error("Contentful CV asset is missing its file field.");
  }

  const file =
    typeof fileField.url === "string"
      ? fileField
      : Object.values(fileField).find(
        (localeFile): localeFile is Record<string, unknown> =>
          isRecord(localeFile) && typeof localeFile.url === "string",
      );

  if (!file || typeof file.url !== "string") {
    throw new Error("Contentful CV asset has no file URL.");
  }
  if (file.contentType !== "application/pdf") {
    throw new Error("Contentful Profile cvFile must be a PDF asset.");
  }

  let url: URL;
  try {
    url = new URL(file.url.startsWith("//") ? `https:${file.url}` : file.url);
  } catch {
    throw new Error("Contentful CV asset has an invalid file URL.");
  }

  if (
    url.protocol !== "https:" ||
    !(url.hostname === "ctfassets.net" ||
      url.hostname.endsWith(".ctfassets.net"))
  ) {
    throw new Error("Contentful CV asset URL must use the HTTPS Contentful CDN.");
  }

  return url.toString();
}

export async function getCvUrl(
  cvFile: ContentfulValue | undefined,
): Promise<string | undefined> {
  if (cvFile === undefined) {
    return undefined;
  }

  const spaceId = requiredEnvironmentVariable("CONTENTFUL_SPACE_ID");
  const accessToken = requiredEnvironmentVariable("CONTENTFUL_DELIVERY_TOKEN");
  const environment =
    process.env.CONTENTFUL_ENVIRONMENT?.trim() || "master";
  const assetId = getAssetId(cvFile);
  const url = new URL(
    `/spaces/${encodeURIComponent(spaceId)}/environments/${encodeURIComponent(environment)}/assets/${encodeURIComponent(assetId)}`,
    contentfulApiUrl,
  );
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    next: { revalidate: 300 },
  });

  if (!response.ok) {
    throw new Error(
      `Contentful CV asset request failed with HTTP ${response.status}.`,
    );
  }

  return parseCvAssetUrl(await response.json());
}

function parseCollection(value: unknown, modelName: ContentfulModel): ContentfulPage {
  if (!isRecord(value) || !Array.isArray(value.items)) {
    throw new Error(`Contentful ${modelName} response has an invalid items list.`);
  }

  if (
    typeof value.total !== "number" ||
    !Number.isInteger(value.total) ||
    value.total < 0
  ) {
    throw new Error(`Contentful ${modelName} response has an invalid total.`);
  }

  return {
    items: value.items,
    total: value.total,
  };
}

function parseEntry<TFields extends object>(
  value: unknown,
  modelName: ContentfulModel,
  parseFields: FieldsParser<TFields>,
): ContentfulEntry<TFields> {
  if (!isRecord(value) || !isRecord(value.sys) || typeof value.sys.id !== "string") {
    throw new Error(`Contentful ${modelName} response contains an invalid entry.`);
  }

  return {
    sys: { id: value.sys.id },
    fields: parseFields(value.fields),
  };
}

async function fetchPage(
  modelName: ContentfulModel,
  skip: number,
): Promise<ContentfulPage> {
  const spaceId = requiredEnvironmentVariable("CONTENTFUL_SPACE_ID");
  const accessToken = requiredEnvironmentVariable("CONTENTFUL_DELIVERY_TOKEN");
  const environment =
    process.env.CONTENTFUL_ENVIRONMENT?.trim() || "master";
  const contentTypeIdName = contentTypeIdEnvironmentVariables[modelName];
  const configuredContentTypeId = process.env[contentTypeIdName]?.trim();
  const optionalModel = [
    "BlogPost",
    "SkillGroup",
    "Education",
    "Certificate",
  ].includes(modelName);

  if (!configuredContentTypeId) {
    if (optionalModel) {
      return { items: [], total: 0 };
    }
    throw new Error(`Missing required environment variable: ${contentTypeIdName}`);
  }

  const url = new URL(
    `/spaces/${encodeURIComponent(spaceId)}/environments/${encodeURIComponent(environment)}/entries`,
    contentfulApiUrl,
  );

  url.searchParams.set("content_type", configuredContentTypeId);
  url.searchParams.set("limit", String(entriesPerPage));
  url.searchParams.set("skip", String(skip));
  url.searchParams.set("include", "0");

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    next: { revalidate: 300 },
  });

  if (!response.ok) {
    throw new Error(
      `Contentful ${modelName} request failed with HTTP ${response.status}.`,
    );
  }

  const payload: unknown = await response.json();
  return parseCollection(payload, modelName);
}

async function getEntries<TFields extends object>(
  modelName: ContentfulModel,
  parseFields: FieldsParser<TFields>,
): Promise<ContentfulEntry<TFields>[]> {
  const entries: ContentfulEntry<TFields>[] = [];
  let skip = 0;
  let expectedTotal: number | undefined;

  do {
    const page = await fetchPage(modelName, skip);

    if (expectedTotal !== undefined && page.total !== expectedTotal) {
      throw new Error(`Contentful ${modelName} result changed during pagination.`);
    }
    expectedTotal = page.total;

    if (page.items.length === 0 && skip < page.total) {
      throw new Error(`Contentful ${modelName} pagination returned an empty page.`);
    }

    entries.push(
      ...page.items.map((item) => parseEntry(item, modelName, parseFields)),
    );
    skip += page.items.length;
  } while (expectedTotal !== undefined && skip < expectedTotal);

  return entries;
}

export function getProfiles(): Promise<ContentfulEntry<ProfileFields>[]> {
  return getEntries("Profile", parseProfileFields);
}

export function getProjects(): Promise<ContentfulEntry<ProjectFields>[]> {
  return getEntries("Project", parseProjectFields);
}

export function getBlogPosts(): Promise<ContentfulEntry<BlogPostFields>[]> {
  return getEntries("BlogPost", parseBlogPostFields);
}

export function getSkillGroups(): Promise<ContentfulEntry<SkillGroupFields>[]> {
  return getEntries("SkillGroup", parseSkillGroupFields);
}

export function getEducation(): Promise<ContentfulEntry<EducationFields>[]> {
  return getEntries("Education", parseEducationFields);
}

export function getCertificates(): Promise<
  ContentfulEntry<CertificateFields>[]
> {
  return getEntries("Certificate", parseCertificateFields);
}
