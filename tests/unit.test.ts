import { describe, expect, it, vi } from 'vitest';
import { ScrapingAI, ScrapingAIError } from '../src';

type Call = { url: string; init: RequestInit; body: any };

/** A client whose fetch records each request and answers from the given responses */
const mockClient = (responses: Response[] | ((call: Call) => Response), options = {}) => {
  const calls: Call[] = [];
  const fetch = vi.fn(async (url: string, init: RequestInit) => {
    const body = typeof init.body === 'string' ? JSON.parse(init.body) : init.body;
    const call = { url, init, body };
    calls.push(call);
    const res = typeof responses === 'function' ? responses(call) : responses.shift();
    if (!res) throw new Error('No more mock responses');
    return res;
  });
  const client = new ScrapingAI('test-key', { fetch: fetch as any, retries: 1, ...options });
  return { client, calls, fetch };
};

const json = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });

describe('client', () => {
  it('requires an API key', () => {
    const saved = process.env.AGENTY_API_KEY;
    delete process.env.AGENTY_API_KEY;
    try {
      expect(() => new ScrapingAI()).toThrow(/API key is required/);
    } finally {
      if (saved) process.env.AGENTY_API_KEY = saved;
    }
  });

  it('sends the key as a Bearer token to api.agenty.ai', async () => {
    const { client, calls } = mockClient([json({ result: '# Hi' })]);
    await client.markdown('https://example.com');
    expect(calls[0].url).toBe('https://api.agenty.ai/v1/markdown');
    expect((calls[0].init.headers as Record<string, string>).Authorization).toBe('Bearer test-key');
  });
});

describe('page options', () => {
  it('maps SDK options to the API body', async () => {
    const { client, calls } = mockClient([json({ result: '<html></html>', meta: { status: 200 } })]);
    await client.html('https://scrapingsandbox.com', {
      country: 'US',
      waitFor: '.product-card',
      waitUntil: 'networkidle2',
      timeout: 45000,
      headers: { 'Accept-Language': 'de' },
      cookies: 'session=abc; theme=dark',
      device: 'mobile',
    });
    const body = calls[0].body;
    expect(calls[0].url).toMatch(/\/v1\/content$/);
    expect(body.url).toBe('https://scrapingsandbox.com');
    expect(body.proxy).toBe('us');
    expect(body.waitFor).toBe('.product-card');
    expect(body.goToOptions).toEqual({ waitUntil: 'networkidle2', timeout: 45000 });
    expect(body.setExtraHTTPHeaders).toEqual({ 'Accept-Language': 'de' });
    expect(body.cookies).toEqual([
      { name: 'session', value: 'abc', url: 'https://scrapingsandbox.com' },
      { name: 'theme', value: 'dark', url: 'https://scrapingsandbox.com' },
    ]);
    // The API sets the device's viewport and user agent
    expect(body.device).toBe('mobile');
    expect(body.viewport).toBeUndefined();
    expect(body.userAgent).toBeUndefined();
  });

  it('maps blocking, JavaScript, injection and interception options', async () => {
    const { client, calls } = mockClient([json({ result: '', meta: {} })]);
    await client.html('https://example.com', {
      blockAds: false,
      blockTrackers: true,
      blockResources: ['image', 'stylesheet'],
      blockUrls: ['\\.mp4$'],
      javascript: false,
      scripts: [{ content: 'window.x = 1' }],
      styles: [{ url: 'https://example.com/a.css' }],
      intercept: [{ pattern: '/api/', response: { body: '{}', contentType: 'application/json' } }],
      viewport: { width: 1280 },
    });
    const body = calls[0].body;
    expect(body).toMatchObject({
      blockAds: false,
      blockTrackers: true,
      rejectResourceTypes: ['image', 'stylesheet'],
      rejectRequestPattern: ['\\.mp4$'],
      setJavaScriptEnabled: false,
      addScriptTag: [{ content: 'window.x = 1' }],
      addStyleTag: [{ url: 'https://example.com/a.css' }],
      requestInterceptors: [{ pattern: '/api/', response: { body: '{}', contentType: 'application/json' } }],
      viewport: { width: 1280, height: 1080 },
    });
  });

  it('loads every resource with blockResources: false', async () => {
    const { client, calls } = mockClient([json({ result: '', meta: {} })]);
    await client.html('https://example.com', { blockResources: false });
    expect(calls[0].body.rejectResourceTypes).toEqual([]);
  });

  it('uses wait in ms when no selector is given', async () => {
    const { client, calls } = mockClient([json({ result: '', meta: {} })]);
    await client.html('https://example.com', { wait: 2000, proxy: true });
    expect(calls[0].body.waitFor).toBe(2000);
    expect(calls[0].body.proxy).toBe(true);
  });

  it('rejects an invalid country code', async () => {
    const { client } = mockClient([]);
    await expect(client.html('https://example.com', { country: 'usa' })).rejects.toThrow(/country code/);
  });

  it('fetches raw HTML through /v1/scrape with render: false', async () => {
    const { client, calls } = mockClient([json({ status: 200, result: { html: '<body>x</body>' } })]);
    const page = await client.page('https://example.com', { render: false });
    expect(calls[0].url).toMatch(/\/v1\/scrape$/);
    expect(calls[0].body.render).toBe(false);
    expect(calls[0].body.fields).toEqual([
      { name: 'html', selector: 'html', extract: 'HTML', multiple: false },
    ]);
    expect(page).toEqual({ html: '<html><body>x</body></html>', status: 200 });
  });
});

describe('scrape rules', () => {
  it('parses selector shorthands', async () => {
    const { client, calls } = mockClient([json({ status: 200, result: {} })]);
    await client.scrape({ html: '<h1>x</h1>' }, {
      title: 'h1',
      names: '.product-name[]',
      links: 'a.product-card@href[]',
      image: { selector: 'img', extract: 'attr', attribute: 'src' },
      inputs: 'input[name=q]',
    });
    expect(calls[0].body.html).toBe('<h1>x</h1>');
    expect(calls[0].body.fields).toEqual([
      { name: 'title', selector: 'h1', extract: 'TEXT', multiple: false },
      { name: 'names', selector: '.product-name', extract: 'TEXT', multiple: true },
      { name: 'links', selector: 'a.product-card', extract: 'ATTR', attribute: 'href', multiple: true },
      { name: 'image', selector: 'img', extract: 'ATTR', attribute: 'src', multiple: false },
      { name: 'inputs', selector: 'input[name=q]', extract: 'TEXT', multiple: false },
    ]);
  });

  it('maps AI extract fields', async () => {
    const { client, calls } = mockClient([json({ url: 'u', result: [] })]);
    await client.extract('https://example.com', {
      prompt: 'Products',
      fields: { name: 'string', price: 'number', vendor: 'The seller name', stock: { type: 'boolean' } },
    });
    expect(calls[0].body.fields).toEqual([
      { name: 'name', type: 'string' },
      { name: 'price', type: 'number' },
      { name: 'vendor', type: 'string', description: 'The seller name' },
      { name: 'stock', type: 'boolean' },
    ]);
  });
});

describe('files', () => {
  it('returns screenshot bytes', async () => {
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47]);
    const { client, calls } = mockClient([new Response(png, { headers: { 'Content-Type': 'image/png' } })]);
    const result = await client.screenshot('https://example.com', { fullPage: false, type: 'png' });
    expect(Array.from(result)).toEqual(Array.from(png));
    expect(calls[0].body.options).toEqual({ fullPage: false, type: 'png' });
  });

  it('sends element screenshot options', async () => {
    const { client, calls } = mockClient([new Response(new Uint8Array([1]), { headers: { 'Content-Type': 'image/webp' } })]);
    await client.screenshot('https://example.com', { selector: '#chart', scrollPage: true, type: 'webp', quality: 70 });
    expect(calls[0].body).toMatchObject({ selector: '#chart', scrollPage: true, options: { type: 'webp', quality: 70 } });
  });

  it('returns a hosted URL with hosted: true', async () => {
    const { client, calls } = mockClient([json({ url: 'https://files.example/x.pdf' })]);
    const result = await client.pdf('https://example.com', { hosted: true, format: 'A4' });
    expect(result.url).toBe('https://files.example/x.pdf');
    expect(calls[0].body.responseType).toBe('url');
    expect(calls[0].body.options).toEqual({ format: 'A4' });
  });
});

describe('errors and retries', () => {
  it('retries 429 and 5xx, then succeeds', async () => {
    const { client, fetch } = mockClient(
      [json({ message: 'busy' }, 503), json({ result: 'ok' })],
      { retries: 2 }
    );
    await expect(client.markdown('https://example.com')).resolves.toBe('ok');
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('does not retry a 400 and throws ScrapingAIError', async () => {
    const { client, fetch } = mockClient([json({ message: 'url: Invalid URL' }, 400)]);
    const err = await client.markdown('nope').catch((e) => e);
    expect(err).toBeInstanceOf(ScrapingAIError);
    expect(err.status).toBe(400);
    expect(err.message).toBe('url: Invalid URL');
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('flags out-of-credits errors', async () => {
    const { client } = mockClient([json({ message: 'You have used all credits' }, 402)]);
    const err = await client.markdown('https://example.com').catch((e) => e);
    expect(err.isOutOfCredits).toBe(true);
  });

  it('reports credits from response headers', async () => {
    const onResponse = vi.fn();
    const { client } = mockClient(
      [json({ result: '' }, 200, {
        'X-Credits-Charged': '5',
        'X-Credits-Used': '105',
        'X-Credits-Limit': '1000',
        'X-Credits-Remaining': '895',
      })],
      { onResponse }
    );
    await client.markdown('https://example.com');
    expect(client.credits).toEqual({ charged: 5, used: 105, limit: 1000, remaining: 895 });
    expect(onResponse.mock.calls[0][0].credits.charged).toBe(5);
  });
});
