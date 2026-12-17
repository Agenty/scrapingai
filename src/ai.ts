import { toExtractFields } from './options';
import type { ExtractFields, MarkdownOptions, UrlTarget } from './types';

/** A JSON Schema object, as plain JSON */
export type JsonSchema = Record<string, unknown>;

/** What ScrapingAI sends to your model */
export interface ModelRequest {
  /** Instructions for the model */
  system: string;
  /** The task and the page content */
  prompt: string;
  /** JSON Schema the answer must match. Missing when you gave only a prompt. */
  schema?: JsonSchema;
  /** A short name for the schema, for APIs that ask for one */
  schemaName: string;
}

/**
 * Your model: takes a request, returns its answer as JSON text or as an
 * already parsed value. Use `fromAnthropic()` or `fromOpenAI()`, or write
 * your own for any other provider.
 */
export type Model = (request: ModelRequest) => Promise<unknown>;

export interface ExtractWithOptions extends MarkdownOptions {
  /** The model that reads the page */
  model: Model;
  /** What to extract, in plain words */
  prompt?: string;
  /** Fields of each item, the same shorthand as `extract()`. The result is a list. */
  fields?: ExtractFields;
  /** Your own JSON Schema for the answer, in place of `fields` */
  schema?: JsonSchema;
  /** Most page tokens sent in one model call. Longer pages are split. Default 100,000. */
  maxTokens?: number;
  /** Model calls run at the same time when a page is split. Default 3. */
  concurrency?: number;
}

export interface ExtractWithResult<T = Record<string, unknown>> {
  url: string;
  /** A list with `fields`, otherwise whatever your schema or prompt describes */
  result: T[] | T;
  /** True when part of the answer or the page was cut off; see `extractWith` */
  truncated?: boolean;
  /** How many parts the page was split into */
  chunks: number;
  /** Estimated tokens of page content sent to the model */
  tokens: number;
}

const SYSTEM = [
  'You extract data from web pages.',
  'Use only information found in the page content.',
  'Answer with JSON only, no prose and no code fences.',
  'When a value is missing from the page, use an empty string, 0 or false.',
].join(' ');

/** Rough token count, about 4 characters a token */
export const estimateTokens = (text: string) => Math.ceil(text.length / 4);

/**
 * Splits Markdown into parts of at most `maxTokens`, at headings and blank
 * lines where it can, so each part keeps whole sections and paragraphs.
 */
export const chunkMarkdown = (markdown: string, { maxTokens = 100_000 }: { maxTokens?: number } = {}) => {
  const maxChars = Math.max(1, maxTokens) * 4;
  if (markdown.length <= maxChars) return [markdown];

  const chunks: string[] = [];
  let current = '';
  const flush = () => {
    if (current.trim()) chunks.push(current.trim());
    current = '';
  };
  const add = (block: string) => {
    if (current && current.length + block.length + 2 > maxChars) flush();
    current += (current ? '\n\n' : '') + block;
  };

  // Keep whole sections together; split a section that is too long at
  // paragraphs, and a paragraph that is too long at the limit
  for (const section of markdown.split(/\n(?=#{1,6} )/)) {
    if (section.length <= maxChars) {
      add(section.trim());
      continue;
    }
    flush();
    for (const paragraph of section.split(/\n\s*\n/)) {
      if (paragraph.length <= maxChars) {
        add(paragraph);
        continue;
      }
      flush();
      for (let i = 0; i < paragraph.length; i += maxChars) chunks.push(paragraph.slice(i, i + maxChars));
    }
    flush();
  }
  flush();
  return chunks;
};

/**
 * Parses a model's JSON answer. Strips code fences, and when the answer was
 * cut off mid-list, keeps every complete item instead of failing.
 */
export const parseJson = (text: string): { value: unknown; truncated: boolean } => {
  const raw = text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '');
  try {
    return { value: JSON.parse(raw), truncated: false };
  } catch {
    // repair below
  }
  for (let end = raw.lastIndexOf('}'); end > 0; end = raw.lastIndexOf('}', end - 1)) {
    const head = raw.slice(0, end + 1);
    const brackets = (head.match(/\[/g) ?? []).length - (head.match(/]/g) ?? []).length;
    const braces = (head.match(/{/g) ?? []).length - (head.match(/}/g) ?? []).length;
    if (brackets < 0 || braces < 0) continue;
    try {
      return { value: JSON.parse(head + ']'.repeat(brackets) + '}'.repeat(braces)), truncated: true };
    } catch {
      // try an earlier closing brace
    }
  }
  throw new SyntaxError(`The model did not answer with JSON: ${raw.slice(0, 200)}`);
};

/** JSON Schema for a list of items with these fields, the shape `extract()` returns */
export const fieldsToJsonSchema = (fields: ExtractFields): JsonSchema => {
  const list = toExtractFields(fields) ?? [];
  return {
    type: 'object',
    properties: {
      results: {
        type: 'array',
        items: {
          type: 'object',
          properties: Object.fromEntries(
            list.map((f) => [f.name, { type: f.type, ...(f.description ? { description: f.description } : {}) }])
          ),
          required: list.map((f) => f.name),
          additionalProperties: false,
        },
      },
    },
    required: ['results'],
    additionalProperties: false,
  };
};

/** Runs `fn` on every item, at most `limit` at a time, keeping the order */
export const mapLimit = async <I, O>(items: I[], limit: number, fn: (item: I, index: number) => Promise<O>) => {
  const out: O[] = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i], i);
    }
  };
  await Promise.all(Array.from({ length: Math.min(Math.max(1, limit), items.length) }, worker));
  return out;
};

const urlOf = (target: UrlTarget) => (typeof target === 'string' ? target : target.url);

/** @internal Implementation of `client.extractWith()` */
export const extractWith = async <T>(
  markdown: (target: UrlTarget, options: MarkdownOptions) => Promise<string>,
  target: UrlTarget,
  options: ExtractWithOptions
): Promise<ExtractWithResult<T>> => {
  const { model, prompt, fields, schema, maxTokens = 100_000, concurrency = 3, ...markdownOptions } = options ?? {};
  if (typeof model !== 'function') throw new TypeError('extractWith needs a model, e.g. fromAnthropic(client)');
  if (!prompt && !fields && !schema) throw new TypeError('extractWith needs a prompt, fields or schema');
  if (fields && schema) throw new TypeError('extractWith takes fields or schema, not both');

  const url = urlOf(target);
  const content = await markdown(target, markdownOptions);
  const isList = Boolean(fields);
  // `$schema` is metadata some structured-output APIs reject
  const { $schema: _, ...ownSchema } = schema ?? {};
  const answerSchema = fields ? fieldsToJsonSchema(fields) : schema ? ownSchema : undefined;
  const names = fields ? (toExtractFields(fields) ?? []).map((f) => f.name) : [];

  // A list can be collected part by part; any other answer needs the whole page
  let chunks = chunkMarkdown(content, { maxTokens });
  let truncated = false;
  if (!isList && chunks.length > 1) {
    chunks = chunks.slice(0, 1);
    truncated = true;
  }

  const task = [
    prompt,
    names.length ? `Extract these fields for every matching item on the page: ${names.join(', ')}.` : undefined,
    answerSchema ? undefined : 'Answer with a JSON object or array.',
  ]
    .filter(Boolean)
    .join('\n');

  const answers = await mapLimit(chunks, concurrency, async (chunk, i) => {
    const part = chunks.length > 1 ? ` (part ${i + 1} of ${chunks.length})` : '';
    const answer = await model({
      system: SYSTEM,
      prompt: `${task}\n\nPage URL: ${url}\n\n<page${part}>\n${chunk}\n</page>`,
      schema: answerSchema,
      schemaName: isList ? 'results' : 'answer',
    });
    if (typeof answer !== 'string') return answer;
    const parsed = parseJson(answer);
    if (parsed.truncated) truncated = true;
    return parsed.value;
  });

  const tokens = chunks.reduce((sum, c) => sum + estimateTokens(c), 0);
  if (!isList) return { url, result: answers[0] as T, ...(truncated ? { truncated } : {}), chunks: chunks.length, tokens };

  // Merge the lists from every part, dropping items found twice
  const seen = new Set<string>();
  const result: T[] = [];
  for (const answer of answers) {
    const items = Array.isArray(answer) ? answer : ((answer as { results?: unknown[] })?.results ?? []);
    for (const item of items) {
      const key = JSON.stringify(item);
      if (seen.has(key)) continue;
      seen.add(key);
      result.push(item as T);
    }
  }
  return { url, result, ...(truncated ? { truncated } : {}), chunks: chunks.length, tokens };
};
