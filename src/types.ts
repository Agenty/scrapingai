/** A page to load: a URL string, or `{ url }`, or `{ html }` to use HTML you already have */
export type Target = string | { url: string; html?: never } | { html: string; url?: never };

/** A page that must be loaded from a URL */
export type UrlTarget = string | { url: string };

export type WaitUntil = 'load' | 'domcontentloaded' | 'networkidle0' | 'networkidle2';

export interface Viewport {
  width: number;
  height: number;
  deviceScaleFactor?: number;
  isMobile?: boolean;
  hasTouch?: boolean;
  isLandscape?: boolean;
}

export type ResourceType =
  | 'document' | 'stylesheet' | 'image' | 'media' | 'font' | 'script' | 'texttrack'
  | 'xhr' | 'fetch' | 'prefetch' | 'eventsource' | 'websocket' | 'manifest'
  | 'signedexchange' | 'ping' | 'cspviolationreport' | 'preflight' | 'other';

export interface InterceptRule {
  pattern: string;
  response?: {
    body: string;
    /** Default `text/plain` */
    contentType?: string;
    headers?: Record<string, string>;
    /** Default 200 */
    status?: number;
  };
}

export interface Cookie {
  name: string;
  value: string;
  /** Defaults to the target URL when neither url nor domain is set */
  url?: string;
  domain?: string;
  path?: string;
  /** Unix time in seconds */
  expires?: number;
  httpOnly?: boolean;
  secure?: boolean;
  sameSite?: 'Strict' | 'Lax' | 'None';
}

/**
 * Options every page request accepts.
 */
export interface PageOptions {
  /**
   * Proxy: `true` for any country, or a 2-letter country code such as `"us"` or `"de"`.
   */
  proxy?: boolean | string;
  /** Alias of `proxy: "<code>"`. A 2-letter country code. */
  country?: string;

  /** Wait this many milliseconds after the page loads */
  wait?: number;
  /** Wait for this CSS selector to appear */
  waitFor?: string;
  /** When navigation counts as done. Default `domcontentloaded`. */
  waitUntil?: WaitUntil;
  /** Navigation timeout in ms, 100 to 60000. Default 30000. */
  timeout?: number;
  /** Referer header sent with the navigation */
  referer?: string;

  /**
   * Emulate a device: `desktop` (default), `mobile` (412 x 915, Android Chrome) or
   * `tablet` (800 x 1280). `viewport` and `userAgent` override its values.
   */
  device?: 'desktop' | 'mobile' | 'tablet';
  /** Browser window size. Default 1920 x 1080. */
  viewport?: Partial<Viewport>;
  userAgent?: string;

  /** Extra HTTP headers sent to the target site */
  headers?: Record<string, string>;
  /**
   * Cookies for the target site: a `"name=value; name2=value2"` string,
   * a `{ name: value }` object, or a list of cookie objects.
   */
  cookies?: string | Record<string, string> | Cookie[];
  /** HTTP basic authentication */
  auth?: { username: string; password: string };

  /** Block ads (EasyList). Default `true`, `false` for screenshot and pdf. */
  blockAds?: boolean;
  /** Block analytics and trackers (EasyPrivacy). Default `true`, `false` for screenshot and pdf. */
  blockTrackers?: boolean;
  /**
   * Resource types not to load. Default `["image", "media", "font"]`, none for screenshot and pdf.
   * `false` loads everything.
   */
  blockResources?: ResourceType[] | false;
  /** Regular expressions: requests whose URL matches are not loaded */
  blockUrls?: string[];
  /** `false` loads the page without running its JavaScript */
  javascript?: boolean;
  /** Scripts added to the page after it loads: inline `content` or a `url` */
  scripts?: { content?: string; url?: string; type?: string }[];
  /** Stylesheets added to the page after it loads: inline `content` or a `url` */
  styles?: { content?: string; url?: string }[];
  /**
   * Answer requests whose URL matches `pattern` (a regular expression) with `response`,
   * or abort them when there is no response. Up to 50 rules.
   */
  intercept?: InterceptRule[];

  /** Any other API body field, sent as is. Use for options this SDK does not wrap yet. */
  extra?: Record<string, unknown>;
}

export interface HtmlOptions extends PageOptions {
  /**
   * `true` (default) loads the page in a real browser and runs its JavaScript (5 credits).
   * `false` fetches the HTML over plain HTTP (1 credit).
   */
  render?: boolean;
}

export type TextOptions = HtmlOptions;

export interface MarkdownOptions extends PageOptions {
  /** Tags removed before conversion. Default: nav, footer, header, script, style, aside, form, svg, iframe... */
  ignoreTags?: string[];
  /** Drop links to other sites. Default `true`. */
  removeExternalLinks?: boolean;
  /** Make relative links absolute. Default `true`. */
  absoluteLinks?: boolean;
  /** Drop inline `data:` images. Default `true`. */
  removeDataImages?: boolean;
}

/** One field to scrape with a CSS selector */
export interface ScrapeField {
  selector: string;
  /** `text` (default), `html`, or `attr` with `attribute` */
  extract?: 'text' | 'html' | 'attr';
  /** Attribute to read with `extract: "attr"`. Default `href`. `href` and `src` come back absolute. */
  attribute?: string;
  /** Return every match as an array instead of the first one */
  multiple?: boolean;
}

/**
 * Extraction rules: `{ name: "css selector" }` or `{ name: ScrapeField }`.
 * Shorthands: `"a@href"` reads an attribute, a trailing `[]` returns every match.
 */
export type ScrapeRules = Record<string, string | ScrapeField>;

export type ScrapeOptions = HtmlOptions;

export interface ScrapeResult<T = Record<string, unknown>> {
  url?: string;
  status: number;
  result: T;
}

export type ExtractFieldType = 'string' | 'number' | 'boolean';

/** `{ name: "number" }`, `{ name: "description of the field" }` or `{ name: { type, description } }` */
export type ExtractFields = Record<
  string,
  ExtractFieldType | string | { type?: ExtractFieldType; description?: string }
>;

export interface ExtractOptions extends PageOptions {
  /** What to extract, in plain words, up to 2000 characters */
  prompt?: string;
  /** Fields of each item */
  fields?: ExtractFields;
}

export interface ExtractResult<T = Record<string, unknown>> {
  url?: string;
  result: T[] | T;
  /** True when a long answer was cut off and only the complete items were kept */
  truncated?: boolean;
}

export interface ScreenshotOptions extends PageOptions {
  /** Capture the whole scrollable page. Default `true`. */
  fullPage?: boolean;
  /** `png` (default), `jpeg` or `webp` */
  type?: 'png' | 'jpeg' | 'webp';
  /** JPEG or WebP quality, 0 to 100 */
  quality?: number;
  /** Capture only the element matching this CSS selector */
  selector?: string;
  /** Capture only this area of the page */
  clip?: { x: number; y: number; width: number; height: number };
  /** Scroll through the page before the capture, so lazy-loaded images appear */
  scrollPage?: boolean;
  /** Transparent background (PNG) */
  omitBackground?: boolean;
}

export type PdfFormat =
  | 'Letter' | 'Legal' | 'Tabloid' | 'Ledger'
  | 'A0' | 'A1' | 'A2' | 'A3' | 'A4' | 'A5' | 'A6';

export interface PdfOptions extends PageOptions {
  format?: PdfFormat;
  landscape?: boolean;
  printBackground?: boolean;
  scale?: number;
  margin?: { top?: string; right?: string; bottom?: string; left?: string };
  pageRanges?: string;
  displayHeaderFooter?: boolean;
  headerTemplate?: string;
  footerTemplate?: string;
  preferCSSPageSize?: boolean;
  width?: number;
  height?: number;
  /** CSS media type to emulate */
  media?: 'screen' | 'print';
}

export interface HostedFile {
  /** Public URL of the stored file */
  url: string;
}

export interface LinksOptions extends PageOptions {
  /** Return anchor text, rel flags, section and nearest heading for each link. Default `true`. */
  details?: boolean;
  /** `all` (default), `internal` or `external` */
  filter?: 'all' | 'internal' | 'external';
}

export interface Link {
  url: string;
  text: string;
  title: string | null;
  rel: string[];
  internal: boolean;
  nofollow: boolean;
  sponsored: boolean;
  ugc: boolean;
  newTab: boolean;
  section: string;
  heading: string | null;
  position: number;
}

export interface LinksResult {
  url?: string;
  summary: { total: number; unique: number; internal: number; external: number; nofollow: number };
  result: Link[];
}

export interface RedirectsResult {
  url: string;
  finalUrl: string;
  status: number;
  hops: number;
  loop: boolean;
  redirects: { url: string; status: number; time: number; location: string | null }[];
}

export interface SitemapOptions {
  /** URL patterns (regex or plain text) to leave out */
  exclude?: string[];
  /** Follow robots.txt and nested sitemaps. Default `true`. */
  findSitemaps?: boolean;
}

export interface SitemapResult {
  links: string[];
  crawled: string[];
}

export interface ParseResult {
  name: string;
  data: string;
  error?: string;
}

/** Credits reported by the API on each response */
export interface Credits {
  /** Credits this request cost */
  charged: number;
  used: number;
  limit: number;
  remaining: number;
}

export interface ResponseMeta {
  status: number;
  path: string;
  /** Missing when the API did not report credits */
  credits?: Credits;
  /** `worker` or `cloudflare`, the browser that rendered the page */
  backend?: string;
  /** Request time in ms, retries included */
  durationMs: number;
}

export interface ClientOptions {
  /** Defaults to the `AGENTY_API_KEY` environment variable */
  apiKey?: string;
  /** Default `https://api.agenty.ai` */
  baseUrl?: string;
  /** Client-side timeout per attempt, in ms. Default 120000. */
  timeout?: number;
  /** Retries for 429, 5xx and network errors, with exponential backoff. Default 2. */
  retries?: number;
  /** Custom fetch implementation */
  fetch?: typeof fetch;
  /** Called after every successful response, with credits and timing */
  onResponse?: (meta: ResponseMeta) => void;
}
