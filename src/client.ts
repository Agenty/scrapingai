import { extractWith, type ExtractWithOptions, type ExtractWithResult } from './ai';
import { ScrapingAIError } from './errors';
import { pageBody, toExtractFields, toScrapeFields } from './options';
import type {
  ClientOptions,
  Credits,
  ExtractOptions,
  ExtractResult,
  HostedFile,
  HtmlOptions,
  LinksOptions,
  LinksResult,
  MarkdownOptions,
  ParseResult,
  PdfOptions,
  RedirectsResult,
  ResponseMeta,
  ScrapeOptions,
  ScrapeResult,
  ScrapeRules,
  ScreenshotOptions,
  SitemapOptions,
  SitemapResult,
  Target,
  TextOptions,
  UrlTarget,
} from './types';
import { loadDocuments, type DocumentsOptions, type PageDocument } from './tools';

const DEFAULT_BASE_URL = 'https://api.agenty.ai';
const DEFAULT_TIMEOUT = 120_000;
const DEFAULT_RETRIES = 2;
declare const __VERSION__: string;
const VERSION = typeof __VERSION__ === 'string' ? __VERSION__ : 'dev';

export interface Page {
  html: string;
  /** HTTP status of the target page */
  status: number;
  title?: string;
}

interface RequestInit {
  json?: unknown;
  form?: FormData;
  binary?: boolean;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const retryable = (status: number) => status === 429 || status >= 500;

const readEnv = (name: string): string | undefined => {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  return proc?.env?.[name];
};

/**
 * Client for the Agenty scraping API (https://api.agenty.ai).
 *
 * ```ts
 * const client = new ScrapingAI(process.env.AGENTY_API_KEY);
 * const markdown = await client.markdown('https://example.com');
 * ```
 */
export class ScrapingAI {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly timeout: number;
  private readonly retries: number;
  private readonly fetchImpl: typeof fetch;
  private readonly onResponse?: (meta: ResponseMeta) => void;

  /** Credits reported by the most recent response */
  credits?: Credits;

  constructor(apiKeyOrOptions?: string | ClientOptions, options: ClientOptions = {}) {
    const opts =
      typeof apiKeyOrOptions === 'string'
        ? { ...options, apiKey: apiKeyOrOptions }
        : { ...apiKeyOrOptions };
    const apiKey = opts.apiKey ?? readEnv('AGENTY_API_KEY');
    if (!apiKey) {
      throw new Error(
        'An API key is required: pass it to new ScrapingAI(key) or set AGENTY_API_KEY. Get one at https://cloud.agenty.com/settings/api-keys'
      );
    }
    const fetchImpl = opts.fetch ?? globalThis.fetch;
    if (!fetchImpl) {
      throw new Error('fetch is not available: use Node.js 18 or later, or pass options.fetch');
    }
    this.apiKey = apiKey;
    this.baseUrl = (opts.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, '');
    this.timeout = opts.timeout ?? DEFAULT_TIMEOUT;
    this.retries = Math.max(0, opts.retries ?? DEFAULT_RETRIES);
    this.fetchImpl = fetchImpl;
    this.onResponse = opts.onResponse;
  }

  // ---------- page content ----------

  /**
   * Loads a page and returns its HTML with the page's status code.
   * `render: false` fetches the HTML without a browser (1 credit instead of 5).
   */
  async page(target: Target, options: HtmlOptions = {}): Promise<Page> {
    const { render = true, ...pageOptions } = options;
    if (!render) {
      const res = await this.scrapeRaw<{ html: string | null }>(target, { html: { selector: 'html', extract: 'html' } }, { ...pageOptions, render: false });
      return { html: res.result.html ? `<html>${res.result.html}</html>` : '', status: res.status };
    }
    const res = await this.request<{ result: string | { content?: string }; meta?: { status?: number; title?: string } }>(
      '/v1/content',
      { json: pageBody(target, pageOptions) }
    );
    const html = typeof res.result === 'string' ? res.result : res.result?.content ?? '';
    return { html, status: res.meta?.status ?? 200, title: res.meta?.title };
  }

  /** The page's HTML after JavaScript runs. `render: false` for the raw HTML. */
  async html(target: Target, options: HtmlOptions = {}): Promise<string> {
    return (await this.page(target, options)).html;
  }

  /** The visible text of the page body, whitespace collapsed */
  async text(target: Target, options: TextOptions = {}): Promise<string> {
    const res = await this.scrapeRaw<{ text: string | null }>(target, { text: 'body' }, options);
    return res.result.text ?? '';
  }

  /** The page's main content as Markdown, ready for an LLM */
  async markdown(target: UrlTarget, options: MarkdownOptions = {}): Promise<string> {
    const { ignoreTags, removeExternalLinks, absoluteLinks, removeDataImages, ...pageOptions } = options;
    const body = pageBody(target, pageOptions);
    if (ignoreTags) body.ignoreTags = ignoreTags;
    if (removeExternalLinks !== undefined) body.removeExternalLinks = removeExternalLinks;
    if (absoluteLinks !== undefined) body.relativeToAbsoluteLinks = absoluteLinks;
    if (removeDataImages !== undefined) body.removeDataImages = removeDataImages;
    const res = await this.request<{ result: string }>('/v1/markdown', { json: body });
    return res.result;
  }

  // ---------- data extraction ----------

  /**
   * Extracts data with CSS selectors.
   *
   * ```ts
   * await client.scrape(url, {
   *   title: 'h1',
   *   names: '.product-name[]',      // every match
   *   links: 'a.product-card@href[]' // attribute, every match
   * });
   * ```
   */
  async scrape<T = Record<string, unknown>>(
    target: Target,
    rules: ScrapeRules,
    options: ScrapeOptions = {}
  ): Promise<ScrapeResult<T>> {
    return this.scrapeRaw<T>(target, rules, options);
  }

  /**
   * Extracts data with AI, from a prompt, a field list or both.
   *
   * ```ts
   * await client.extract(url, {
   *   prompt: 'All products on the page',
   *   fields: { name: 'string', price: 'number' },
   * });
   * ```
   */
  async extract<T = Record<string, unknown>>(
    target: UrlTarget,
    options: ExtractOptions
  ): Promise<ExtractResult<T>> {
    const { prompt, fields, ...pageOptions } = options ?? {};
    if (!prompt && !fields) throw new TypeError('extract needs a prompt, fields or both');
    const body = pageBody(target, pageOptions);
    if (prompt) body.prompt = prompt;
    const list = toExtractFields(fields);
    if (list?.length) body.fields = list;
    return this.request<ExtractResult<T>>('/v1/extract', { json: body });
  }

  /**
   * Extracts data with your own AI model and key. ScrapingAI loads the page
   * and turns it into Markdown; your model reads it. Long pages are split,
   * and lists from every part are merged.
   *
   * ```ts
   * import Anthropic from '@anthropic-ai/sdk';
   * await client.extractWith(url, {
   *   model: fromAnthropic(new Anthropic()),
   *   fields: { name: 'string', price: 'number' },
   * });
   * ```
   */
  async extractWith<T = Record<string, unknown>>(
    target: UrlTarget,
    options: ExtractWithOptions
  ): Promise<ExtractWithResult<T>> {
    return extractWith<T>((t, o) => this.markdown(t, o), target, options);
  }

  /**
   * Loads pages as Markdown pieces for RAG, shaped like LangChain documents:
   * `{ pageContent, metadata: { source, chunk, chunks } }`.
   */
  async documents(urls: string | string[], options: DocumentsOptions = {}): Promise<PageDocument[]> {
    return loadDocuments(this, urls, options);
  }

  // ---------- screenshot & PDF ----------

  /** Takes a screenshot. Returns the image bytes, or `{ url }` with `hosted: true`. */
  screenshot(target: Target, options: ScreenshotOptions & { hosted: true }): Promise<HostedFile>;
  screenshot(target: Target, options?: ScreenshotOptions & { hosted?: false }): Promise<Uint8Array>;
  async screenshot(
    target: Target,
    options: ScreenshotOptions & { hosted?: boolean } = {}
  ): Promise<Uint8Array | HostedFile> {
    const { fullPage, type, quality, clip, omitBackground, selector, scrollPage, hosted, ...pageOptions } = options;
    const body = pageBody(target, pageOptions);
    if (selector) body.selector = selector;
    if (scrollPage !== undefined) body.scrollPage = scrollPage;
    const shot: Record<string, unknown> = {};
    if (fullPage !== undefined) shot.fullPage = fullPage;
    if (type) shot.type = type;
    if (quality !== undefined) shot.quality = quality;
    if (clip) shot.clip = clip;
    if (omitBackground !== undefined) shot.omitBackground = omitBackground;
    if (Object.keys(shot).length) body.options = shot;
    return this.file('/v1/screenshot', body, hosted);
  }

  /** Converts a page to PDF. Returns the PDF bytes, or `{ url }` with `hosted: true`. */
  pdf(target: Target, options: PdfOptions & { hosted: true }): Promise<HostedFile>;
  pdf(target: Target, options?: PdfOptions & { hosted?: false }): Promise<Uint8Array>;
  async pdf(target: Target, options: PdfOptions & { hosted?: boolean } = {}): Promise<Uint8Array | HostedFile> {
    const {
      format, landscape, printBackground, scale, margin, pageRanges, displayHeaderFooter,
      headerTemplate, footerTemplate, preferCSSPageSize, width, height, media, hosted,
      ...pageOptions
    } = options;
    const body = pageBody(target, pageOptions);
    const pdf = Object.fromEntries(
      Object.entries({
        format, landscape, printBackground, scale, margin, pageRanges, displayHeaderFooter,
        headerTemplate, footerTemplate, preferCSSPageSize, width, height,
      }).filter(([, v]) => v !== undefined)
    );
    if (Object.keys(pdf).length) body.options = pdf;
    if (media) body.emulateMedia = media;
    return this.file('/v1/pdf', body, hosted);
  }

  // ---------- links, redirects, sitemaps, emails, files ----------

  /** Every link on the page, with anchor text, rel flags and the section it is in */
  async links(target: Target, options: LinksOptions = {}): Promise<LinksResult> {
    const { details = true, filter, ...pageOptions } = options;
    const body = pageBody(target, pageOptions);
    body.details = details;
    if (filter) body.filter = filter;
    return this.request<LinksResult>('/v1/links', { json: body });
  }

  /** Follows a URL's redirect chain hop by hop */
  async redirects(url: string): Promise<RedirectsResult> {
    return this.request<RedirectsResult>('/v1/redirects', { json: { url } });
  }

  /** All page URLs in a sitemap, following robots.txt and nested sitemaps */
  async sitemap(url: string, options: SitemapOptions = {}): Promise<SitemapResult> {
    const body: Record<string, unknown> = { url };
    if (options.exclude) body.exclusions = options.exclude;
    if (options.findSitemaps !== undefined) body.findSitemaps = options.findSitemaps;
    return this.request<SitemapResult>('/v1/sitemap', { json: body });
  }

  /** Email addresses found on up to 10 pages */
  async emails(urls: string | string[]): Promise<unknown[]> {
    const list = Array.isArray(urls) ? urls : [urls];
    if (!list.length || list.length > 10) throw new TypeError('emails takes 1 to 10 URLs');
    const res = await this.request<{ result: unknown[] }>('/v1/emails', { json: { urls: list } });
    return res.result;
  }

  /** Converts a PDF, Word, Excel or other document to Markdown */
  async parse(file: Blob | ArrayBuffer | Uint8Array, filename = 'document'): Promise<ParseResult> {
    const blob = file instanceof Blob ? file : new Blob([file as BlobPart]);
    const form = new FormData();
    form.append('file', blob, filename);
    return this.request<ParseResult>('/v1/parser', { form });
  }

  /** Calls any API endpoint with a JSON body, for options this SDK does not wrap yet */
  async post<T = unknown>(path: string, body: unknown): Promise<T> {
    return this.request<T>(path.startsWith('/') ? path : `/${path}`, { json: body });
  }

  // ---------- internals ----------

  private async scrapeRaw<T>(target: Target, rules: ScrapeRules, options: ScrapeOptions): Promise<ScrapeResult<T>> {
    const { render, ...pageOptions } = options;
    const body = pageBody(target, pageOptions);
    body.fields = toScrapeFields(rules);
    if (render !== undefined) body.render = render;
    return this.request<ScrapeResult<T>>('/v1/scrape', { json: body });
  }

  private async file(path: string, body: Record<string, unknown>, hosted?: boolean): Promise<Uint8Array | HostedFile> {
    if (hosted) {
      if (!body.url) throw new TypeError('hosted: true needs a URL target');
      return this.request<HostedFile>(path, { json: { ...body, responseType: 'url' } });
    }
    return this.request<Uint8Array>(path, { json: body, binary: true });
  }

  private async request<T>(path: string, init: RequestInit): Promise<T> {
    const started = Date.now();
    const headers: Record<string, string> = {
      Authorization: `Bearer ${this.apiKey}`,
      'User-Agent': `scrapingai-node/${VERSION}`,
    };
    let payload: BodyInit | undefined;
    if (init.form) {
      payload = init.form;
    } else if (init.json !== undefined) {
      headers['Content-Type'] = 'application/json';
      payload = JSON.stringify(init.json);
    }

    for (let attempt = 0; ; attempt++) {
      let response: Response;
      try {
        response = await this.fetchImpl(`${this.baseUrl}${path}`, {
          method: 'POST',
          headers,
          body: payload,
          signal: AbortSignal.timeout(this.timeout),
        });
      } catch (err) {
        const e = err as Error;
        const message = e?.name === 'TimeoutError' ? `Timed out after ${this.timeout} ms` : e?.message || 'Network error';
        if (attempt < this.retries) {
          await sleep(this.backoff(attempt));
          continue;
        }
        throw new ScrapingAIError(message, 0, path);
      }

      if (response.ok) {
        this.report(response, path, started);
        if (init.binary && !response.headers.get('content-type')?.includes('application/json')) {
          return new Uint8Array(await response.arrayBuffer()) as T;
        }
        return (await response.json()) as T;
      }

      if (retryable(response.status) && attempt < this.retries) {
        const retryAfter = Number(response.headers.get('retry-after'));
        await response.body?.cancel().catch(() => undefined);
        await sleep(retryAfter > 0 ? Math.min(retryAfter * 1000, 60_000) : this.backoff(attempt));
        continue;
      }

      const text = await response.text().catch(() => '');
      let body: unknown = text;
      try {
        body = JSON.parse(text);
      } catch {
        // not JSON
      }
      const message =
        (body as { message?: string; error?: string })?.message ||
        (body as { error?: string })?.error ||
        text ||
        response.statusText ||
        `HTTP ${response.status}`;
      throw new ScrapingAIError(message, response.status, path, body);
    }
  }

  private backoff(attempt: number) {
    return Math.min(500 * 2 ** attempt, 8000) + Math.floor(Math.random() * 250);
  }

  private report(response: Response, path: string, started: number) {
    const h = response.headers;
    const charged = h.get('x-credits-charged');
    let credits: Credits | undefined;
    if (charged !== null) {
      credits = {
        charged: Number(charged),
        used: Number(h.get('x-credits-used')),
        limit: Number(h.get('x-credits-limit')),
        remaining: Number(h.get('x-credits-remaining')),
      };
      this.credits = credits;
    }
    this.onResponse?.({
      status: response.status,
      path,
      credits,
      backend: h.get('x-browser-backend') ?? undefined,
      durationMs: Date.now() - started,
    });
  }
}
