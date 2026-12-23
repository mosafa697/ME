import "server-only";

export type ContentfulValue =
  | string
  | number
  | boolean
  | null
  | readonly ContentfulValue[]
  | { readonly [key: string]: ContentfulValue };

export type ContentfulFields = Readonly<Record<string, ContentfulValue>>;
export type ProfileFields = ContentfulFields;

export interface ContentfulEntry<TFields extends object> {
  sys: {
    id: string;
  };
  fields: TFields;
}

export interface ProjectFields {
  title: string;
  slug: string;
  description: ContentfulValue;
  cover?: ContentfulValue;
  links?: ContentfulValue;
}

export interface BlogPostFields {
  title: string;
  slug: string;
  date: string;
  body: ContentfulValue;
}

type ContentfulModel = "Profile" | "Project" | "BlogPost";
type ContentfulPage = {
  items: unknown[];
  total: number;
};
type FieldsParser<TFields extends object> = (value: unknown) => TFields;

const contentTypeIdEnvironmentVariables: Record<ContentfulModel, string> = {
  Profile: "CONTENTFUL_PROFILE_CONTENT_TYPE_ID",
  Project: "CONTENTFUL_PROJECT_CONTENT_TYPE_ID",
  BlogPost: "CONTENTFUL_BLOG_POST_CONTENT_TYPE_ID",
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

function parseFieldsRecord(value: unknown, modelName: ContentfulModel) {
  if (!isRecord(value)) {
    throw new Error(`Contentful ${modelName} entry has invalid fields.`);
  }

  const parsed: Record<string, ContentfulValue> = {};

  for (const [key, fieldValue] of Object.entries(value)) {
    parsed[key] = parseContentfulValue(fieldValue, `${modelName}.${key}`);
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

function parseProfileFields(value: unknown): ProfileFields {
  return parseFieldsRecord(value, "Profile");
}

function parseProjectFields(value: unknown): ProjectFields {
  if (!isRecord(value)) {
    throw new Error("Contentful Project entry has invalid fields.");
  }

  return {
    title: requiredStringField(value, "title", "Project"),
    slug: requiredStringField(value, "slug", "Project"),
    description: parseContentfulValue(value.description, "Project.description"),
    cover: optionalContentfulField(value, "cover", "Project"),
    links: optionalContentfulField(value, "links", "Project"),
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
    body: parseContentfulValue(value.body, "BlogPost.body"),
  };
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
  const contentTypeId = requiredEnvironmentVariable(
    contentTypeIdEnvironmentVariables[modelName],
  );
  const url = new URL(
    `/spaces/${encodeURIComponent(spaceId)}/environments/${encodeURIComponent(environment)}/entries`,
    contentfulApiUrl,
  );

  url.searchParams.set("content_type", contentTypeId);
  url.searchParams.set("limit", String(entriesPerPage));
  url.searchParams.set("skip", String(skip));
  url.searchParams.set("include", "0");

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    cache: "force-cache",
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
