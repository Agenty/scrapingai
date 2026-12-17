# Migrating from ScrapingBee

Most ScrapingBee parameters have a direct equivalent. The main differences:

- Requests are `POST` with a JSON body, not query parameters, so you don't URL-encode targets or stringify rules.
- The output format is the method you call (`html`, `text`, `markdown`, `scrape`, `screenshot`) instead of a flag like `return_page_markdown`.
- Headers are sent as they are, with no `Spb-` prefix or `forward_headers` flag.
- Ads and trackers are blocked by default for HTML, text and Markdown.

## Parameters

| ScrapingBee | scrapingai |
| --- | --- |
| `render_js=false` | [`render: false`](/reference/browser#render) |
| `wait` | [`wait`](/reference/browser#wait) |
| `wait_for` | [`waitFor`](/reference/browser#wait-for) (CSS selectors) |
| `wait_browser` | [`waitUntil`](/reference/browser#wait-until) |
| `timeout` | [`timeout`](/reference/browser#timeout) for the page, and the [client `timeout`](/guide/client#timeout) |
| `window_width`, `window_height` | [`viewport: { width, height }`](/reference/browser#viewport) |
| `device` | [`device`](/reference/browser#device): `desktop`, `mobile` or `tablet` |
| `block_ads` | [`blockAds`](/reference/blocking#block-ads), plus [`blockTrackers`](/reference/blocking#block-trackers) |
| `block_resources` | [`blockResources`](/reference/blocking#block-resources), plus [`blockUrls`](/reference/blocking#block-urls) |
| `js_scenario` with `evaluate`, `scroll_y`, `click` | [`scripts`](/reference/javascript#scripts) with [`waitFor`](/reference/browser#wait-for) |
| `premium_proxy` | [`proxy: true`](/reference/proxies#proxy) |
| `country_code` | [`country`](/reference/proxies#country) |
| `forward_headers`, `forward_headers_pure` | [`headers`](/reference/headers#headers) |
| `cookies` | [`cookies`](/reference/headers#cookies): string, object or array |
| `extract_rules` | [`scrape(url, rules)`](/reference/scrape) |
| `ai_query` | [`extract(url, { prompt })`](/reference/extract#prompt) |
| `ai_extract_rules` | [`extract(url, { fields })`](/reference/extract#fields) |
| `return_page_source` | [`html(url, { render: false })`](/reference/formats#raw-html) |
| `return_page_text` | [`text(url)`](/reference/formats#text) |
| `return_page_markdown` | [`markdown(url)`](/reference/formats#markdown) |
| `json_response` | [`page(url)`](/reference/formats#page) returns `{ html, status, title }` |
| `transparent_status_code` | [`page(url).status`](/reference/formats#page) is always the target's status |
| `screenshot` | [`screenshot(url)`](/reference/screenshots) |
| `screenshot_full_page` | [`fullPage`](/reference/screenshots#full-page), on by default |
| `screenshot_selector` | [`selector`](/reference/screenshots#selector) |
| `Spb-cost` header | [`client.credits.charged`](/guide/credits) |

## Not available yet

`js_scenario` step lists such as `fill` and `infinite_scroll` (write them as a script instead), `stealth_proxy`, `own_proxy`, `session_id`, `ai_selector`, `tag`, `scraping_config`, POST and PUT forwarding, and the Google Search API.

## Only in scrapingai

- [PDF rendering](/reference/pdf) of URLs and your own HTML
- [Request mocking](/reference/javascript#intercept) and [tracker blocking](/reference/blocking#block-trackers)
- [Element screenshots](/reference/screenshots#selector) in WebP, and [hosted file URLs](/reference/screenshots#hosted)
- [Links](/reference/endpoints#links), [redirects](/reference/endpoints#redirects), [sitemaps](/reference/endpoints#sitemap), [emails](/reference/endpoints#emails) and [document to Markdown](/reference/endpoints#parse) endpoints
- [Parsing inline HTML](/reference/formats#inline-html) for 1 credit
- Proxies at no extra credit cost

## Example

The same request in both. ScrapingBee:

```js
const response = await client.get({
  url: 'https://scrapingsandbox.com',
  params: {
    render_js: true,
    wait_for: '.product-card',
    country_code: 'us',
    premium_proxy: true,
    extract_rules: { names: { selector: '.product-name', type: 'list' } },
  },
});
```

scrapingai:

```js
const { result } = await client.scrape(
  'https://scrapingsandbox.com',
  { names: '.product-name[]' },
  { waitFor: '.product-card', country: 'us' }
);
```
