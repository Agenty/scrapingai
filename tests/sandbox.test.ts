/**
 * Live tests against https://scrapingsandbox.com, a site made for scraping practice.
 * They call the real API and use credits, so they run only when AGENTY_API_KEY is set:
 *
 *   AGENTY_API_KEY=... npm run test:live
 */
import { describe, expect, it } from 'vitest';
import { ScrapingAI } from '../src';

const SANDBOX = 'https://scrapingsandbox.com';
const apiKey = process.env.AGENTY_API_KEY;

describe.skipIf(!apiKey)('scrapingsandbox.com (live)', () => {
  const client = new ScrapingAI(apiKey ?? 'unused', { timeout: 90_000 });

  it('scrapes product names, prices and links with CSS selectors', async () => {
    const { status, result } = await client.scrape<{
      names: string[];
      prices: string[];
      links: string[];
    }>(
      SANDBOX,
      {
        names: '.product-card .product-name[]',
        prices: '.product-card .price[]',
        links: 'a.product-card@href[]',
      },
      { render: false }
    );
    expect(status).toBe(200);
    expect(result.names.length).toBeGreaterThan(10);
    expect(result.prices.length).toBe(result.names.length);
    expect(result.prices[0]).toMatch(/\$\s?\d/);
    expect(result.links[0]).toMatch(/^https:\/\/scrapingsandbox\.com\/product\/\d+/);
    expect(client.credits?.charged).toBe(1);
  });

  it('renders a product page with JavaScript and reads the title', async () => {
    const page = await client.page(`${SANDBOX}/product/1`, { waitFor: 'h1' });
    expect(page.status).toBe(200);
    expect(page.html).toContain('<h1');
  });

  it('returns the page as Markdown', async () => {
    const markdown = await client.markdown(SANDBOX);
    expect(typeof markdown).toBe('string');
    expect(markdown.length).toBeGreaterThan(200);
  });

  it('returns the visible text', async () => {
    const text = await client.text(`${SANDBOX}/product/1`, { render: false });
    expect(text.length).toBeGreaterThan(50);
    expect(text).not.toContain('<');
  });

  it('lists internal links', async () => {
    const { summary, result } = await client.links(SANDBOX, { filter: 'internal' });
    expect(summary.total).toBeGreaterThan(10);
    expect(result.every((l) => l.internal)).toBe(true);
  });

  it('reads the sitemap', async () => {
    const { links } = await client.sitemap(`${SANDBOX}/sitemap.xml`);
    expect(links).toContain(`${SANDBOX}/infinite-scroll`);
  });

  it('takes a PNG screenshot', async () => {
    const png = await client.screenshot(SANDBOX, {
      fullPage: false,
      viewport: { width: 1280, height: 800 },
    });
    // PNG signature
    expect(Array.from(png.slice(0, 4))).toEqual([0x89, 0x50, 0x4e, 0x47]);
  });

  it('screenshots one element with selector', async () => {
    const png = await client.screenshot(SANDBOX, { selector: '.product-card' });
    expect(Array.from(png.slice(0, 4))).toEqual([0x89, 0x50, 0x4e, 0x47]);
    // An element, not the 1920 px wide page
    const width = new DataView(png.buffer, png.byteOffset).getUint32(16);
    expect(width).toBeLessThan(1000);
  });

  it('renders on a mobile device with ads blocked and JavaScript injected', async () => {
    const html = await client.html(SANDBOX, {
      device: 'mobile',
      blockAds: true,
      scripts: [{ content: `document.body.insertAdjacentHTML('beforeend', '<p id="probe">' + screen.width + '</p>')` }],
      waitFor: '#probe',
    });
    expect(html).toContain('<p id="probe">412</p>');
  });

  // it('extracts products with AI', async () => {
  //   const { result } = await client.extract<{ name: string; price: number }>(SANDBOX, {
  //     prompt: 'Extract the first 3 products',
  //     fields: { name: 'string', price: 'number' },
  //   });
  //   const items = Array.isArray(result) ? result : [result];
  //   expect(items.length).toBeGreaterThan(0);
  //   expect(typeof items[0].name).toBe('string');
  // });
});
