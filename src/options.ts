import type {
  Cookie,
  ExtractFields,
  PageOptions,
  ScrapeField,
  ScrapeRules,
  Target,
} from './types';

type Body = Record<string, unknown>;

/** `{ url }` or `{ html }` from a target */
export const targetBody = (target: Target): Body => {
  if (typeof target === 'string') {
    if (!target) throw new TypeError('A URL is required');
    return { url: target };
  }
  if (target && typeof target === 'object') {
    if (target.url) return { url: target.url };
    if (target.html) return { html: target.html };
  }
  throw new TypeError('Pass a URL string, { url } or { html }');
};

export const targetUrl = (target: Target): string | undefined =>
  typeof target === 'string' ? target : target?.url;

/** Cookies in any accepted form, as the API's cookie objects */
export const toCookies = (cookies: PageOptions['cookies'], url?: string): Cookie[] | undefined => {
  if (!cookies) return undefined;
  let list: Cookie[];
  if (typeof cookies === 'string') {
    list = cookies
      .split(';')
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const i = part.indexOf('=');
        return i < 0
          ? { name: part, value: '' }
          : { name: part.slice(0, i).trim(), value: part.slice(i + 1).trim() };
      });
  } else if (Array.isArray(cookies)) {
    list = cookies;
  } else {
    list = Object.entries(cookies).map(([name, value]) => ({ name, value: String(value) }));
  }
  // The browser needs a url or domain to set a cookie
  return list.map((c) => (c.url || c.domain || !url ? c : { ...c, url }));
};

const normalizeProxy = (value: boolean | string | undefined) => {
  if (value === undefined || value === false) return undefined;
  if (value === true) return true;
  const code = String(value).trim().toLowerCase();
  if (!/^[a-z]{2}$/.test(code)) {
    throw new TypeError(`proxy/country must be true or a 2-letter country code, got "${value}"`);
  }
  return code;
};

/** Maps the SDK's page options to the API request body */
export const pageBody = (target: Target, options: PageOptions = {}): Body => {
  const body: Body = { ...targetBody(target) };
  const url = targetUrl(target);

  const proxy = normalizeProxy(options.country ?? options.proxy);
  if (proxy !== undefined) body.proxy = proxy;

  if (options.waitFor) body.waitFor = options.waitFor;
  else if (options.wait !== undefined) body.waitFor = options.wait;

  if (options.waitUntil || options.timeout !== undefined || options.referer) {
    const goToOptions: Body = {};
    if (options.waitUntil) goToOptions.waitUntil = options.waitUntil;
    if (options.timeout !== undefined) goToOptions.timeout = options.timeout;
    if (options.referer) goToOptions.referer = options.referer;
    body.goToOptions = goToOptions;
  }

  if (options.device) body.device = options.device;
  if (options.viewport) body.viewport = { width: 1920, height: 1080, ...options.viewport };
  if (options.userAgent) body.userAgent = options.userAgent;

  if (options.headers && Object.keys(options.headers).length) {
    body.setExtraHTTPHeaders = options.headers;
  }
  const cookies = toCookies(options.cookies, url);
  if (cookies?.length) body.cookies = cookies;
  if (options.auth) body.authenticate = options.auth;

  if (options.blockAds !== undefined) body.blockAds = options.blockAds;
  if (options.blockTrackers !== undefined) body.blockTrackers = options.blockTrackers;
  if (options.blockResources !== undefined) body.rejectResourceTypes = options.blockResources || [];
  if (options.blockUrls?.length) body.rejectRequestPattern = options.blockUrls;
  if (options.javascript !== undefined) body.setJavaScriptEnabled = options.javascript;
  if (options.scripts?.length) body.addScriptTag = options.scripts;
  if (options.styles?.length) body.addStyleTag = options.styles;
  if (options.intercept?.length) body.requestInterceptors = options.intercept;

  return { ...body, ...options.extra };
};

const ATTR_SHORTHAND = /^(.*\S)@([\w:-]+)$/;

/** Scrape rules in any accepted form, as the API's field list */
export const toScrapeFields = (rules: ScrapeRules) => {
  const entries = Object.entries(rules ?? {});
  if (!entries.length) throw new TypeError('At least one scrape rule is required');
  return entries.map(([name, rule]) => {
    let field: ScrapeField;
    if (typeof rule === 'string') {
      let selector = rule.trim();
      let multiple = false;
      if (selector.endsWith('[]')) {
        multiple = true;
        selector = selector.slice(0, -2).trim();
      }
      const attr = selector.match(ATTR_SHORTHAND);
      field = attr
        ? { selector: attr[1], extract: 'attr', attribute: attr[2], multiple }
        : { selector, multiple };
    } else {
      field = rule;
    }
    const extract = (field.extract ?? (field.attribute ? 'attr' : 'text')).toUpperCase();
    return {
      name,
      selector: field.selector,
      extract,
      ...(field.attribute ? { attribute: field.attribute } : {}),
      multiple: Boolean(field.multiple),
    };
  });
};

const FIELD_TYPES = ['string', 'number', 'boolean'];

/** AI extract fields in any accepted form, as the API's field list */
export const toExtractFields = (fields?: ExtractFields) => {
  if (!fields) return undefined;
  return Object.entries(fields).map(([name, value]) => {
    if (typeof value === 'string') {
      return FIELD_TYPES.includes(value)
        ? { name, type: value }
        : { name, type: 'string', description: value };
    }
    return {
      name,
      type: value.type ?? 'string',
      ...(value.description ? { description: value.description } : {}),
    };
  });
};
