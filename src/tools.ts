import { chunkMarkdown, estimateTokens, mapLimit, type JsonSchema } from './ai';
import type { ScrapingAI } from './client';
import type { MarkdownOptions } from './types';

/** A tool your model can call, in a neutral shape. Convert it with `toAnthropicTools` or `toOpenAITools`. */
export interface ScrapingTool {
  name: string;
  description: string;
  /** JSON Schema of the tool's input */
  inputSchema: JsonSchema;
  /** Runs the tool. Returns text, or a value to send as JSON. */
  execute(input: any): Promise<unknown>; // eslint-disable-line @typescript-eslint/no-explicit-any
}

export type ScrapingToolName =
  | 'get_page_markdown'
  | 'scrape_page'
  | 'extract_links'
  | 'capture_screenshot'
  | 'get_sitemap_urls'
  | 'extract_data';

export interface ScrapingToolsOptions {
  /** Tools to include. Default: all except `extract_data`, which runs Agenty's AI and costs more. */
  tools?: ScrapingToolName[];
  /** Most tokens of page text one tool call returns; the rest is cut with a note. Default 25,000. */
  maxTokens?: number;
}

const url = { type: 'string', description: 'Full URL of the page, starting with http:// or https://' };
const country = {
  type: 'string',
  description: 'Two-letter country code to load the page through a proxy in that country, e.g. "us"',
};
const object = (properties: Record<string, unknown>, required: string[]): JsonSchema => ({
  type: 'object',
  properties,
  required,
  additionalProperties: false,
});

/**
 * ScrapingAI as tools for your own agent: your model decides when to read a
 * page, and the tools run on Agenty with your ScrapingAI key.
 *
 * ```ts
 * const tools = scrapingTools(client);
 * // Claude: tools: toAnthropicTools(tools)
 * // OpenAI: tools: toOpenAITools(tools)
 * const { content, isError } = await runTool(tools, name, input);
 * ```
 */
export const scrapingTools = (client: ScrapingAI, options: ScrapingToolsOptions = {}): ScrapingTool[] => {
  const maxChars = (options.maxTokens ?? 25_000) * 4;
  const cut = (text: string) =>
    text.length > maxChars
      ? `${text.slice(0, maxChars)}\n\n[Cut off after ${options.maxTokens ?? 25_000} tokens of ${estimateTokens(text)}]`
      : text;

  const all: ScrapingTool[] = [
    {
      name: 'get_page_markdown',
      description:
        "Loads a web page in a real browser and returns its main content as Markdown. Use it to read a page's text, articles, product details or tables.",
      inputSchema: object({ url, country }, ['url']),
      execute: async ({ url, country }) => cut(await client.markdown(url, { country })),
    },
    {
      name: 'scrape_page',
      description:
        'Loads a web page and extracts values with CSS selectors. Add [] after a selector for every match, and @attr for an attribute, e.g. "a.product@href[]".',
      inputSchema: object(
        {
          url,
          selectors: {
            type: 'object',
            description: 'Result name to CSS selector, e.g. { "title": "h1", "prices": ".price[]" }',
            additionalProperties: { type: 'string' },
          },
          country,
        },
        ['url', 'selectors']
      ),
      execute: async ({ url, selectors, country }) => (await client.scrape(url, selectors, { country })).result,
    },
    {
      name: 'extract_links',
      description: 'Lists the links on a web page with their anchor text. Use it to find pages to visit next.',
      inputSchema: object(
        {
          url,
          filter: { type: 'string', enum: ['all', 'internal', 'external'], description: 'Default all' },
          country,
        },
        ['url']
      ),
      execute: async ({ url, filter, country }) =>
        (await client.links(url, { filter, country })).result.map((l) => ({ url: l.url, text: l.text })),
    },
    {
      name: 'capture_screenshot',
      description: 'Takes a screenshot of a web page and returns a public URL of the PNG image.',
      inputSchema: object(
        { url, fullPage: { type: 'boolean', description: 'Capture the whole page, not just the first screen' }, country },
        ['url']
      ),
      execute: async ({ url, fullPage, country }) => (await client.screenshot(url, { fullPage, country, hosted: true })).url,
    },
    {
      name: 'get_sitemap_urls',
      description: "Lists the page URLs in a website's sitemap, following robots.txt and nested sitemaps.",
      inputSchema: object({ url: { type: 'string', description: 'Website or sitemap URL' } }, ['url']),
      execute: async ({ url }) => (await client.sitemap(url)).links,
    },
    {
      name: 'extract_data',
      description:
        "Loads a web page and extracts structured data with Agenty's AI, from a plain-words prompt. Returns JSON.",
      inputSchema: object(
        { url, prompt: { type: 'string', description: 'What to extract, e.g. "every product with name and price"' } },
        ['url', 'prompt']
      ),
      execute: async ({ url, prompt }) => (await client.extract(url, { prompt })).result,
    },
  ];

  const names = options.tools ?? all.map((t) => t.name).filter((n) => n !== 'extract_data');
  return all.filter((t) => names.includes(t.name as ScrapingToolName));
};

/** Tool definitions for the Claude Messages API (`tools`) */
export const toAnthropicTools = (tools: ScrapingTool[]) =>
  tools.map((t) => ({
    name: t.name,
    description: t.description,
    input_schema: t.inputSchema as { type: 'object'; [key: string]: unknown },
  }));

/** Tool definitions for the OpenAI Chat Completions API (`tools`) */
export const toOpenAITools = (tools: ScrapingTool[]) =>
  tools.map((t) => ({
    type: 'function' as const,
    function: { name: t.name, description: t.description, parameters: t.inputSchema },
  }));

/**
 * Runs a tool call from your model. Never throws: errors come back as
 * `isError: true` with the message, so you can return them to the model.
 * `input` may be an object or a JSON string (OpenAI sends a string).
 */
export const runTool = async (
  tools: ScrapingTool[],
  name: string,
  input: unknown
): Promise<{ content: string; isError: boolean }> => {
  const tool = tools.find((t) => t.name === name);
  if (!tool) return { content: `Unknown tool: ${name}`, isError: true };
  try {
    const args = typeof input === 'string' ? JSON.parse(input || '{}') : (input ?? {});
    const value = await tool.execute(args);
    return { content: typeof value === 'string' ? value : JSON.stringify(value), isError: false };
  } catch (err) {
    return { content: err instanceof Error ? err.message : String(err), isError: true };
  }
};

/** A piece of a page, shaped like a LangChain `Document` */
export interface PageDocument {
  pageContent: string;
  metadata: { source: string; chunk: number; chunks: number };
}

export interface DocumentsOptions extends MarkdownOptions {
  /** Most tokens in one document. Longer pages are split. Default 1,000. */
  chunkTokens?: number;
  /** Pages loaded at the same time. Default 3. */
  concurrency?: number;
}

/** @internal Implementation of `client.documents()` */
export const loadDocuments = async (
  client: ScrapingAI,
  urls: string | string[],
  options: DocumentsOptions = {}
): Promise<PageDocument[]> => {
  const { chunkTokens = 1_000, concurrency = 3, ...markdownOptions } = options;
  const list = Array.isArray(urls) ? urls : [urls];
  const pages = await mapLimit(list, concurrency, async (source) => {
    const chunks = chunkMarkdown(await client.markdown(source, markdownOptions), { maxTokens: chunkTokens });
    const parts = chunks.filter((c) => c.trim());
    return parts.map((pageContent, i) => ({ pageContent, metadata: { source, chunk: i + 1, chunks: parts.length } }));
  });
  return pages.flat();
};
