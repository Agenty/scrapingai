# scrapingai

[![version](https://img.shields.io/npm/v/scrapingai.svg)](https://www.npmjs.com/package/scrapingai)
[![CI](https://github.com/Agenty/scrapingai/actions/workflows/ci.yml/badge.svg)](https://github.com/Agenty/scrapingai/actions/workflows/ci.yml)
[![license](https://img.shields.io/npm/l/scrapingai.svg)](https://www.npmjs.com/package/scrapingai)

Node.js client for the [Agenty](https://agenty.com) web scraping API. Load any page in a real browser or over plain HTTP, route it through a proxy in another country, and get back HTML, text, Markdown for LLMs, CSS-selected fields, AI-extracted JSON, screenshots or PDFs.

- Zero dependencies, built on `fetch`. Needs Node.js 18 or later, or any runtime with `fetch`.
- Fully typed, ships ESM and CommonJS builds.
- Retries rate limits and server errors with backoff, and reports the credits each request costs.

**[Read the full documentation](https://agenty.github.io/scrapingai/)**, with every option and examples in Node.js, cURL and Python.

## Installation

```bash
npm install scrapingai
```

## Quick start

[Sign up for Agenty](https://cloud.agenty.com/signup) to get 1,000 free credits (7-day trial, no credit card), create an API key at [cloud.agenty.com/settings/api-keys](https://cloud.agenty.com/settings/api-keys), then:

```js
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI(process.env.AGENTY_API_KEY);

const markdown = await client.markdown('https://scrapingsandbox.com');
console.log(markdown);
```

With CommonJS:

```js
const { ScrapingAI } = require('scrapingai');
```

If you leave out the key, the client reads it from the `AGENTY_API_KEY` environment variable. The key is sent as an `Authorization: Bearer` header to `https://api.agenty.ai`.

## Contents

- [Get HTML (JavaScript rendering)](#get-html-javascript-rendering)
- [Text and Markdown](#text-and-markdown)
- [Scrape with CSS selectors](#scrape-with-css-selectors)
- [Extract data with AI](#extract-data-with-ai)
- [Build with AI](#build-with-ai): your own model and key, agent tools, documents for RAG, MCP server
- [Screenshots](#screenshots)
- [PDF](#pdf)
- [Links, redirects, sitemaps and emails](#links-redirects-sitemaps-and-emails)
- [Convert documents to Markdown](#convert-documents-to-markdown)
- [Page options](#page-options): waiting, blocking ads and resources, proxies and geolocation, headers, cookies, device and viewport, HTTP auth, running your own JavaScript, mocking requests, inline HTML
- [Credits](#credits)
- [Errors, retries and timeouts](#errors-retries-and-timeouts)
- [Migrating from ScrapingBee](#migrating-from-scrapingbee)

## Get HTML (JavaScript rendering)

`html()` loads the page in a headless browser, runs its JavaScript and returns the final HTML.

```js
const html = await client.html('https://scrapingsandbox.com/infinite-scroll', {
  waitFor: '.product-card',
});
```

Most pages that don't build their content in JavaScript come back the same without a browser. Pass `render: false` to fetch the HTML over plain HTTP. It's faster and costs 1 credit instead of 5.

```js
const html = await client.html('https://scrapingsandbox.com', { render: false });
```

Use `page()` when you also need the target's HTTP status code and title. The status is always the target page's own status, so you can tell a 404 product page from a failed request:

```js
const { html, status, title } = await client.page('https://scrapingsandbox.com/product/1');
if (status === 404) console.log('Product removed');
```

## Text and Markdown

`markdown()` returns the page's main content as Markdown, with navigation, headers, footers, scripts and forms stripped. It's a good input for LLMs and RAG pipelines.

```js
const markdown = await client.markdown('https://scrapingsandbox.com/product/1', {
  removeExternalLinks: false, // keep links to other sites (removed by default)
  absoluteLinks: true,        // make relative links absolute (default)
  ignoreTags: ['nav', 'footer', 'script', 'style'], // replaces the default list
});
```

`text()` returns the visible text of `<body>` with whitespace collapsed:

```js
const text = await client.text('https://scrapingsandbox.com/product/1', { render: false });
```

## Scrape with CSS selectors

`scrape()` takes a map of field names to CSS selectors and returns the matching values. Selectors work on the rendered page by default. Add `render: false` for static pages.

```js
const { status, result } = await client.scrape(
  'https://scrapingsandbox.com',
  {
    names: '.product-card .product-name[]', // [] returns every match
    prices: '.product-card .price[]',
    links: 'a.product-card@href[]',          // @attr reads an attribute
    heading: 'h1',                           // first match only
  },
  { render: false }
);

console.log(result.names[0], result.prices[0], result.links[0]);
```

The shorthand covers most cases:

| Rule | Returns |
| --- | --- |
| `'h1'` | Text of the first match, or `null` |
| `'.price[]'` | Text of every match, as an array |
| `'img@src'` | An attribute of the first match. `href` and `src` come back as absolute URLs. |
| `'a@href[]'` | An attribute of every match |

For HTML output or attributes with unusual names, use the object form:

```js
await client.scrape(url, {
  description: { selector: '.description', extract: 'html' },
  sku: { selector: '[data-sku]', extract: 'attr', attribute: 'data-sku' },
  images: { selector: '.gallery img', extract: 'attr', attribute: 'src', multiple: true },
});
```

Pass the result type as a generic to get typed results:

```ts
const { result } = await client.scrape<{ names: string[]; prices: string[] }>(url, rules);
```

You can send up to 32 fields per request.

## Extract data with AI

`extract()` reads the page with an LLM. Describe what you want in a prompt, list the fields you need, or do both. You don't have to write or maintain any selectors.

```js
const { result } = await client.extract('https://scrapingsandbox.com', {
  prompt: 'Extract the first 5 products',
  fields: {
    name: 'string',
    price: 'number',
    in_stock: 'boolean',
    vendor: 'The seller or brand name', // any other string becomes the field description
  },
});
// result: [{ name: '...', price: 19.99, in_stock: true, vendor: '...' }, ...]
```

Fields can also be objects: `{ price: { type: 'number', description: 'Price in USD without the currency sign' } }`. When a long list doesn't fit in one answer, the API returns the complete items it has and sets `truncated: true`.

## Build with AI

ScrapingAI loads pages in a real browser and hands them to your AI in the shape it needs. You can:

- extract data with your own model and API key,
- give your own agent scraping tools,
- load pages as chunks for RAG,
- or connect AI apps to the Agenty MCP server.

### Use your own AI model

`extractWith()` extracts structured data with your own model and key. ScrapingAI turns the page into Markdown, and your model reads it and returns JSON. Use it to pick the model, keep AI spend on your own provider account, run a local model, or use a provider your company already approved. Your model key stays in your code; only the page request goes to Agenty.

```js
import Anthropic from '@anthropic-ai/sdk';
import { ScrapingAI, fromAnthropic } from 'scrapingai';

const client = new ScrapingAI();

const { result } = await client.extractWith('https://scrapingsandbox.com', {
  model: fromAnthropic(new Anthropic()),
  prompt: 'The first 5 products',
  fields: { name: 'string', price: 'number' },
});
// [{ name: '...', price: 29.99 }, ...]
```

Each call costs 5 credits for the Markdown, and your provider bills the model call. `extract()` costs 10 credits with Agenty's model included.

| Option | Description |
| --- | --- |
| `model` | Required. `fromAnthropic()`, `fromOpenAI()` or your own function. |
| `prompt` | What to extract, in plain words. |
| `fields` | Fields of each item, the same shorthand as `extract()`. The result is a list. |
| `schema` | Your own JSON Schema for the answer, in place of `fields`. |
| `maxTokens` | Most page tokens sent in one model call. Longer pages are split. Default `100000`. |
| `concurrency` | Model calls running at the same time for a split page. Default `3`. |

It also takes the Markdown options and every [page option](#page-options), such as `country`, `waitFor` or `blockAds`. The result has `url`, `result`, `chunks` (how many parts the page was split into) and `tokens` (estimated page tokens sent).

**Claude.** Pass your [Anthropic SDK](https://www.npmjs.com/package/@anthropic-ai/sdk) client to `fromAnthropic()`. It uses structured outputs, so the answer always matches your fields or schema. The default model is `claude-opus-5-5`. Server-side fallbacks are on by default: when the model declines a request, the Claude API runs it again on a fallback model in the same call. Amazon Bedrock, Vertex AI and Microsoft Foundry don't support fallbacks, so set `fallbacks: false` there.

```js
const model = fromAnthropic(new Anthropic(), {
  model: 'claude-opus-5-5',                      // the default
  maxTokens: 16000,                              // most output tokens, the default
  params: { output_config: { effort: 'low' } }, // any other Messages API parameters
});
```

**OpenAI and compatible APIs.** `fromOpenAI()` works with the [OpenAI SDK](https://www.npmjs.com/package/openai) and any API that follows its Chat Completions format. Point `baseURL` at the provider:

```js
import OpenAI from 'openai';
import { fromOpenAI } from 'scrapingai';

const model = fromOpenAI(new OpenAI(), { model: 'your-model' });

// Ollama on your machine
const local = fromOpenAI(new OpenAI({ baseURL: 'http://localhost:11434/v1', apiKey: 'ollama' }), {
  model: 'llama3.1',
});
```

| Provider | `baseURL` |
| --- | --- |
| Gemini | `https://generativelanguage.googleapis.com/v1beta/openai/` |
| OpenRouter | `https://openrouter.ai/api/v1` |
| Groq | `https://api.groq.com/openai/v1` |
| Ollama | `http://localhost:11434/v1` |
| vLLM | your server, e.g. `http://localhost:8000/v1` |

`fromOpenAI()` asks for a strict JSON Schema answer. If your provider only supports JSON mode, set `responseFormat: 'json_object'`.

**Any other model.** A model is a function that gets `{ system, prompt, schema, schemaName }` and returns the answer, as JSON text or a parsed value. `prompt` holds your task, the page URL and the page Markdown. `schema` is missing when you gave only a prompt. For example, with the [Vercel AI SDK](https://ai-sdk.dev) and any of its providers:

```js
import { generateObject, jsonSchema } from 'ai';
import { openai } from '@ai-sdk/openai';

const model = async ({ system, prompt, schema }) => {
  const { object } = await generateObject({
    model: openai('your-model'),
    system,
    prompt,
    schema: jsonSchema(schema ?? { type: 'object' }),
  });
  return object;
};
```

ScrapingAI parses a text answer for you. It strips code fences and, when a long list was cut off, keeps every complete item and sets `truncated: true`.

**Your own schema.** Pass a JSON Schema in `schema` for nested data or a single object. With Zod 4, convert yours with `z.toJSONSchema()` and parse the result for typed output:

```js
import { z } from 'zod';

const Page = z.object({
  title: z.string(),
  products: z.array(z.object({ name: z.string(), price: z.number() })),
});

const { result } = await client.extractWith('https://scrapingsandbox.com', {
  model,
  prompt: 'The page title and every product',
  schema: z.toJSONSchema(Page),
});
const page = Page.parse(result);
```

**Long pages.** A page longer than `maxTokens` is split at headings, then at paragraphs. With `fields`, each part goes to the model and the lists are merged, with duplicates removed. With `schema` or a prompt alone, the answer needs the whole page, so only the first part is sent and the result has `truncated: true`; raise `maxTokens` if your model's context window allows it. To send fewer tokens on any page, drop more of it with `ignoreTags`, and use `waitFor` to make sure the content you want has loaded.

The helpers are exported for your own pipeline too: `chunkMarkdown(markdown, { maxTokens })`, `estimateTokens(text)`, `parseJson(text)` and `fieldsToJsonSchema(fields)`.

### Agent tools

`scrapingTools()` turns ScrapingAI into tools for your own agent. Your model decides when to read a page, follow links or take a screenshot. The tools run on Agenty with your ScrapingAI key, and your model runs on your own provider account.

| Tool | What it does | Credits |
| --- | --- | --- |
| `get_page_markdown` | Loads a page in a browser and returns its main content as Markdown | 5 |
| `scrape_page` | Extracts values with CSS selectors, e.g. `{ "title": "h1", "prices": ".price[]" }` | 5 |
| `extract_links` | Lists the links on a page with their anchor text | 5 |
| `capture_screenshot` | Takes a screenshot and returns a public URL of the image | 5 |
| `get_sitemap_urls` | Lists the page URLs in a site's sitemap | 1 |
| `extract_data` | Extracts JSON with Agenty's AI from a prompt. Not included by default. | 10 |

Every page tool takes an optional `country` to load the page through a proxy in that country. `scrapingTools(client, { tools, maxTokens })` picks the tools to include and caps the page text one call returns (default 25,000 tokens; the rest is cut with a note telling the model).

- `toAnthropicTools(tools)` and `toOpenAITools(tools)` convert the tools to each API's format.
- `runTool(tools, name, input)` runs a call your model made and returns `{ content, isError }`. It never throws. Errors come back as text, so the model can try something else.
- `input` can be an object (Claude) or a JSON string (OpenAI).

A tool loop with Claude: send the tools, run each tool call, send the results back, and stop when Claude answers without calling a tool.

```js
import Anthropic from '@anthropic-ai/sdk';
import { ScrapingAI, scrapingTools, toAnthropicTools, runTool } from 'scrapingai';

const anthropic = new Anthropic();
const tools = scrapingTools(new ScrapingAI());
const messages = [
  { role: 'user', content: 'What are the three cheapest products on https://scrapingsandbox.com?' },
];

while (true) {
  const response = await anthropic.beta.messages.create({
    model: 'claude-opus-5-5',
    max_tokens: 16000,
    betas: ['server-side-fallback-2026-07-01'], // leave these two lines out on
    fallbacks: 'default',                       // Bedrock, Vertex AI and Foundry
    tools: toAnthropicTools(tools),
    messages,
  });
  messages.push({ role: 'assistant', content: response.content });

  if (response.stop_reason !== 'tool_use') {
    for (const block of response.content) if (block.type === 'text') console.log(block.text);
    break;
  }

  // Run every tool call, then send all results back in one message
  const results = [];
  for (const block of response.content) {
    if (block.type !== 'tool_use') continue;
    const { content, isError } = await runTool(tools, block.name, block.input);
    results.push({ type: 'tool_result', tool_use_id: block.id, content, is_error: isError });
  }
  messages.push({ role: 'user', content: results });
}
```

With OpenAI, send `toOpenAITools(tools)`, and answer each `message.tool_calls` entry with `runTool(tools, call.function.name, call.function.arguments)` as a `{ role: 'tool', tool_call_id, content }` message. With the Vercel AI SDK, wrap each tool and let `generateText` run the loop:

```js
import { generateText, jsonSchema, stepCountIs, tool } from 'ai';

const aiTools = Object.fromEntries(
  scrapingTools(client).map((t) => [
    t.name,
    tool({ description: t.description, inputSchema: jsonSchema(t.inputSchema), execute: t.execute }),
  ])
);
const { text } = await generateText({ model, tools: aiTools, stopWhen: stepCountIs(10), prompt: '...' });
```

Every tool call is a ScrapingAI request, and every page your model reads adds tokens to your provider bill. Lower `maxTokens`, leave out tools your agent doesn't need, and cap the number of loop turns.

### Documents for RAG

`client.documents(urls)` loads pages as Markdown and splits them into chunks for embeddings. Chunks are split at headings first, then at paragraphs, so a section stays together when it fits. Each chunk has the shape of a LangChain document. Each page costs 5 credits.

```js
const docs = await client.documents(['https://scrapingsandbox.com', 'https://scrapingsandbox.com/data-table'], {
  chunkTokens: 1000, // most tokens in one chunk, the default
  concurrency: 3,    // pages loaded at the same time, the default
});
// [{ pageContent: '## ...', metadata: { source: 'https://scrapingsandbox.com', chunk: 1, chunks: 4 } }, ...]

// LangChain
import { Document } from '@langchain/core/documents';
await vectorStore.addDocuments(docs.map((doc) => new Document(doc)));

// LlamaIndex
import { Document as LlamaDocument } from 'llamaindex';
const nodes = docs.map((doc) => new LlamaDocument({ text: doc.pageContent, metadata: doc.metadata }));
```

For a whole site, read the URLs with `client.sitemap(url)`, filter the list, then pass it to `documents()`.

### MCP server

Agenty's MCP server gives AI apps the same scraping tools with no code, at `https://api.agenty.ai/mcp` (streamable HTTP). Sign in with your Agenty account when the app asks, or send your API key as a Bearer token. Calls use the same credits as the API.

It has `get_page_markdown`, `get_page_html`, `scrape_page`, `extract_data`, `extract_links`, `capture_screenshot`, `generate_pdf`, `get_accessibility_snapshot`, `trace_redirects`, `get_sitemap_urls` and `find_emails`, plus tools for Agenty's scraping agents and ready-made datasets.

Claude Code:

```bash
claude mcp add --transport http agenty https://api.agenty.ai/mcp \
  --header "Authorization: Bearer YOUR-API-KEY"
```

In Claude, open Settings, then Connectors, and add a custom connector with the URL. In Cursor, add it to `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "agenty": {
      "url": "https://api.agenty.ai/mcp",
      "headers": { "Authorization": "Bearer YOUR-API-KEY" }
    }
  }
}
```

In VS Code, use `.vscode/mcp.json` with `"servers"` in place of `"mcpServers"`, and add `"type": "http"` to the server.

From the Claude API, the [MCP connector](https://platform.claude.com/docs/en/agents-and-tools/mcp-connector) connects to the server for you, so Claude calls the tools without a loop in your code:

```js
const response = await anthropic.beta.messages.create({
  model: 'claude-opus-5-5',
  max_tokens: 16000,
  betas: ['mcp-client-2025-11-20', 'server-side-fallback-2026-07-01'],
  fallbacks: 'default',
  mcp_servers: [
    { type: 'url', url: 'https://api.agenty.ai/mcp', name: 'agenty', authorization_token: process.env.AGENTY_API_KEY },
  ],
  tools: [{ type: 'mcp_toolset', mcp_server_name: 'agenty' }],
  messages: [{ role: 'user', content: 'What are the three cheapest products on https://scrapingsandbox.com?' }],
});
```

More examples in the docs: [Use your own model](https://agenty.github.io/scrapingai/ai/own-model), [Agent tools](https://agenty.github.io/scrapingai/ai/agent-tools), [Documents for RAG](https://agenty.github.io/scrapingai/ai/documents) and [MCP server](https://agenty.github.io/scrapingai/ai/mcp).

## Screenshots

`screenshot()` returns the image bytes as a `Uint8Array` (a `Buffer` in Node.js works the same way with `fs`).

```js
import { writeFile } from 'node:fs/promises';

const png = await client.screenshot('https://scrapingsandbox.com', {
  fullPage: true,                          // default
  viewport: { width: 1440, height: 900 },
});
await writeFile('page.png', png);
```

Capture a single element by CSS selector, such as a chart or a product card:

```js
const card = await client.screenshot('https://scrapingsandbox.com', {
  selector: '.product-card',
});
```

Other options:

```js
await client.screenshot(url, {
  type: 'webp',                                   // 'png' (default), 'jpeg' or 'webp'
  quality: 80,                                    // jpeg and webp only
  clip: { x: 0, y: 0, width: 1200, height: 630 }, // capture one area
  scrollPage: true,                               // scroll first so lazy images load
  omitBackground: true,                           // transparent PNG background
});
```

Add `hosted: true` to have the API store the file and return a public URL instead of the bytes:

```js
const { url } = await client.screenshot('https://scrapingsandbox.com', { hosted: true });
```

## PDF

```js
const pdf = await client.pdf('https://scrapingsandbox.com/product/1', {
  format: 'A4',
  printBackground: true,
  margin: { top: '1cm', bottom: '1cm' },
  media: 'screen', // render with screen styles instead of print styles
});
await writeFile('product.pdf', pdf);
```

It also accepts `landscape`, `scale`, `pageRanges`, `displayHeaderFooter`, `headerTemplate`, `footerTemplate`, `preferCSSPageSize`, `width`, `height` and `hosted: true`.

You can render your own HTML into a PDF or screenshot, which is handy for invoices and reports:

```js
const invoice = await client.pdf({ html: '<h1>Invoice #1024</h1><p>Total: $49</p>' });
```

## Links, redirects, sitemaps and emails

Get every link on a page with anchor text, `rel` flags, whether it's internal, the section it's in and the nearest heading:

```js
const { summary, result } = await client.links('https://scrapingsandbox.com', {
  filter: 'internal', // 'all' (default), 'internal' or 'external'
});
console.log(summary); // { total, unique, internal, external, nofollow }
```

Follow a redirect chain hop by hop:

```js
const { finalUrl, hops, redirects } = await client.redirects('http://scrapingsandbox.com');
```

List every page in a sitemap. The API reads `robots.txt` and follows nested sitemap indexes:

```js
const { links } = await client.sitemap('https://scrapingsandbox.com/sitemap.xml', {
  exclude: ['/tag/', '/author/'],
});
```

Find email addresses on up to 10 pages:

```js
const emails = await client.emails(['https://example.com', 'https://example.com/contact']);
```

## Convert documents to Markdown

`parse()` converts PDF, Word, Excel and other documents to Markdown:

```js
import { readFile } from 'node:fs/promises';

const { data } = await client.parse(await readFile('report.pdf'), 'report.pdf');
```

## Page options

These options work with `html`, `page`, `text`, `markdown`, `scrape`, `extract`, `screenshot`, `pdf` and `links`.

### Waiting for content

Many pages load their data after the first render. Tell the browser what to wait for:

```js
await client.html(url, {
  waitFor: '.product-card',  // wait until this CSS selector appears
  waitUntil: 'networkidle2', // 'domcontentloaded' (default), 'load', 'networkidle0', 'networkidle2'
  timeout: 45000,            // navigation timeout in ms, 100 to 60000 (default 30000)
});

await client.html(url, { wait: 3000 }); // or wait a fixed time in ms
```

`networkidle0` waits until there have been no network connections for 500 ms, `networkidle2` until there have been no more than 2. If you set both `waitFor` and `wait`, `waitFor` is used.

### Blocking ads, trackers and resources

Pages load faster and cleaner without ads, analytics and heavy media. The defaults depend on the method:

| Option | `html`, `text`, `markdown`, `scrape`, `extract`, `links` | `screenshot`, `pdf` |
| --- | --- | --- |
| `blockAds` (EasyList) | `true` | `false` |
| `blockTrackers` (EasyPrivacy) | `true` | `false` |
| `blockResources` | `['image', 'media', 'font']` | none |

Turn any of them on or off, and block extra URLs by regular expression:

```js
await client.html(url, {
  blockAds: false,                        // keep ads, for ad verification
  blockResources: ['image', 'stylesheet'], // or false to load everything
  blockUrls: ['\\.mp4$', 'hotjar\\.com'],
});

await client.screenshot(url, { blockAds: true }); // a screenshot without ad slots
```

Resource types are Chrome's: `document`, `stylesheet`, `image`, `media`, `font`, `script`, `texttrack`, `xhr`, `fetch`, `prefetch`, `eventsource`, `websocket`, `manifest`, `signedexchange`, `ping`, `cspviolationreport`, `preflight` and `other`.

### Proxies and geolocation

Route the request through a proxy with `proxy: true`, or pick a country with a 2-letter code to see the page as a visitor from there (local prices, languages, geo-blocked content):

```js
await client.html('https://scrapingsandbox.com', { proxy: true });
await client.html('https://scrapingsandbox.com', { country: 'de' }); // same as proxy: 'de'
```

Proxies cost no extra credits. A proxied request always loads the page in a browser, so `scrape(..., { render: false, proxy: true })` costs 5 credits rather than 1.

### Headers and user agent

```js
await client.html(url, {
  headers: { 'Accept-Language': 'fr-FR', 'X-Requested-With': 'XMLHttpRequest' },
  userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) ...',
  referer: 'https://www.google.com/',
});
```

Headers are sent as they are, with no prefix or forwarding flag.

### Cookies

Pass cookies as a string, an object, or a list of cookie objects. Cookies without a `url` or `domain` are set for the target URL.

```js
await client.html(url, { cookies: 'session=abc123; currency=EUR' });
await client.html(url, { cookies: { session: 'abc123', currency: 'EUR' } });
await client.html(url, {
  cookies: [{ name: 'session', value: 'abc123', domain: '.example.com', secure: true }],
});
```

### Device and viewport

`device` emulates a phone or tablet: its screen size, touch support and an Android Chrome user agent, so sites serve their mobile pages.

| `device` | Viewport |
| --- | --- |
| `desktop` (default) | 1920 x 1080 |
| `mobile` | 412 x 915 at 2.625x, touch |
| `tablet` | 800 x 1280 at 2x, touch |

Use `viewport` to set the window size yourself. A `viewport` or `userAgent` you pass overrides the device's values.

```js
await client.screenshot(url, { device: 'mobile' });
await client.screenshot(url, { device: 'tablet', viewport: { width: 1024, height: 1366 } });
await client.screenshot(url, { viewport: { width: 1280, height: 720, deviceScaleFactor: 2 } });
```

### HTTP basic authentication

```js
await client.html('https://staging.example.com', {
  auth: { username: 'admin', password: 'secret' },
});
```

### Running your own JavaScript and CSS

`scripts` and `styles` are added to the page after it loads. Combine them with `waitFor` to wait for the result. Use them to click a "Load more" button, dismiss a banner, or expand hidden content before the HTML is captured:

```js
const html = await client.html('https://scrapingsandbox.com/infinite-scroll', {
  scripts: [{ content: 'window.scrollTo(0, document.body.scrollHeight)' }],
  styles: [{ content: '.cookie-banner { display: none !important }' }],
  wait: 2000,
});
```

Each entry takes inline `content` or a `url`. Turn the page's own JavaScript off with `javascript: false`, to see the HTML the server sends:

```js
const serverHtml = await client.html(url, { javascript: false });
```

### Mocking requests

`intercept` answers matching requests yourself, or aborts them when a rule has no `response`. `pattern` is a regular expression matched against the request URL. Use it to stub an API the page calls, or to cut out a slow third-party script:

```js
await client.html(url, {
  intercept: [
    { pattern: '/api/recommendations', response: { body: '[]', contentType: 'application/json' } },
    { pattern: 'chat-widget\\.js$' }, // aborted
  ],
});
```

A page loaded with `intercept` or `proxy` is always rendered on Agenty's own browsers, with no fallback to another provider.

### Inline HTML

`html`, `page`, `text`, `scrape`, `links`, `screenshot` and `pdf` also accept HTML you already have instead of a URL. Parsing inline HTML with `scrape`, `text` or `links` doesn't fetch anything and costs 1 credit.

```js
const { result } = await client.scrape(
  { html: '<ul><li>One</li><li>Two</li></ul>' },
  { items: 'li[]' }
);
```

### Other API fields

`extra` merges raw fields into the request body, for API options this SDK doesn't wrap yet. To call an endpoint directly, use `post()`:

```js
await client.html(url, { extra: { goToOptions: { waitUntil: 'load', timeout: 20000 } } });
const data = await client.post('/v1/scrape', { url, selectors: { title: 'h1' } });
```

## Credits

Failed requests (any non-2xx response) are never charged.

| Request | Credits |
| --- | --- |
| `html`, `text`, `scrape` with `render: false`, or on inline HTML | 1 |
| `html`, `page`, `text`, `scrape` with JavaScript rendering (default) | 5 |
| `markdown`, `screenshot`, `pdf`, `links` | 5 |
| `extract` (browser + AI) | 10 |
| `redirects`, `sitemap`, `parse` | 1 |
| `emails` | 1 per URL |
| Proxy or country | No extra cost |

The API reports credits on every response. The client stores the most recent numbers in `client.credits`. To log them for every request, pass `onResponse`:

```js
const client = new ScrapingAI(apiKey, {
  onResponse: ({ path, credits, durationMs }) => {
    console.log(path, `${credits?.charged} credits`, `${credits?.remaining} left`, `${durationMs} ms`);
  },
});

await client.markdown(url);
console.log(client.credits); // { charged: 5, used: 1205, limit: 100000, remaining: 98795 }
```

## Errors, retries and timeouts

Failed requests throw a `ScrapingAIError` with the HTTP `status`, the API `path` and the parsed response `body`:

```js
import { ScrapingAI, ScrapingAIError } from 'scrapingai';

try {
  await client.scrape(url, { title: 'h1' });
} catch (err) {
  if (err instanceof ScrapingAIError) {
    if (err.isAuthError) console.error('Check your API key');
    else if (err.isOutOfCredits) console.error('Upgrade at https://cloud.agenty.com/billings');
    else if (err.isRateLimited) console.error('Too many requests');
    else console.error(err.status, err.message);
  }
}
```

| Status | Meaning |
| --- | --- |
| 400 | Invalid parameters, or the page couldn't be loaded. `message` says which. |
| 401 | Missing or invalid API key, or the account isn't active |
| 402 | The plan's page credits are used up |
| 429 | Too many requests per minute for your plan |
| 503 | Agenty's browsers are briefly unavailable for a `proxy` or `intercept` request. Retried automatically. |
| 0 | Network error or client timeout, no response |

The client retries 429, 5xx and network errors twice by default, with exponential backoff, and honors `Retry-After`. Configure retries and timeouts in the constructor:

```js
const client = new ScrapingAI({
  apiKey: process.env.AGENTY_API_KEY,
  retries: 3,        // default 2, 0 to disable
  timeout: 60_000,   // per attempt, in ms (default 120000)
  baseUrl: 'https://api.agenty.ai',
  fetch: customFetch, // any fetch-compatible function
});
```

## Migrating from ScrapingBee

Most ScrapingBee parameters map to an option or method here. Parameters marked "Not available" have no equivalent in the Agenty API yet.

| ScrapingBee | scrapingai |
| --- | --- |
| `render_js=true` / `false` | `render: true` (default) / `render: false` on `html`, `page`, `text`, `scrape` |
| `return_page_source` | `html(url, { render: false })` |
| `return_page_text` | `text(url)` |
| `return_page_markdown` | `markdown(url)` |
| `json_response` | `page(url)` returns `{ html, status, title }` |
| `transparent_status_code` | `page(url).status` is always the target's status |
| `extract_rules` | `scrape(url, rules)` |
| `ai_query` | `extract(url, { prompt })` |
| `ai_extract_rules` | `extract(url, { fields })` |
| `wait` | `wait` |
| `wait_for` | `waitFor` (CSS selectors) |
| `wait_browser` | `waitUntil` |
| `window_width`, `window_height` | `viewport: { width, height }` |
| `device` | `device: 'mobile'`, `'tablet'` or `'desktop'` |
| `block_ads` | `blockAds` (on by default, plus `blockTrackers`) |
| `block_resources` | `blockResources`, plus `blockUrls` for URL patterns |
| `js_scenario` `evaluate` | `scripts: [{ content }]`, with `waitFor` or `wait` |
| `premium_proxy` | `proxy: true` |
| `country_code` | `country: 'us'` |
| `forward_headers` | `headers` (no `Spb-` prefix) |
| `cookies` | `cookies` (string, object or array) |
| `timeout` | `timeout` (navigation) and the client `timeout` option |
| `screenshot`, `screenshot_full_page` | `screenshot(url, { fullPage })` |
| `screenshot_selector` | `screenshot(url, { selector })` |
| `Spb-cost` header | `client.credits.charged` |
| `js_scenario` step lists (`click`, `fill`, `infinite_scroll`), `stealth_proxy`, `own_proxy`, `session_id`, `ai_selector`, `tag`, POST/PUT forwarding, Google search | Not available |

Only in scrapingai: `pdf()`, `links()`, `redirects()`, `sitemap()`, `emails()`, `parse()`, request mocking with `intercept`, tracker blocking, tablet emulation, hosted screenshot and PDF URLs, rendering inline HTML, and proxies at no extra cost.

## More from Agenty

- [Agenty API reference](https://agenty.com/docs/api) and [all Agenty docs](https://agenty.com/docs)
- [Online tools](https://agenty.com/tools) built on this API: [website screenshots](https://agenty.com/tools/bulk-website-screenshot), [URL to Markdown](https://agenty.com/tools/bulk-url-to-markdown), [URL to PDF](https://agenty.com/tools/bulk-url-to-pdf), [AI web scraper](https://agenty.com/tools/ai-web-scraper), [link extractor](https://agenty.com/tools/bulk-link-extractor), [redirect checker](https://agenty.com/tools/bulk-redirect-checker) and more
- [Scraping agents](https://agenty.com/products/scraping-agent) for scheduled, multi-page jobs without code
- [MCP server](https://agenty.github.io/scrapingai/ai/mcp) to use the same tools from Claude, Cursor, VS Code and other AI apps
- [Pricing](https://agenty.com/pricing)

## Development

```bash
npm install
npm test               # unit tests, plus live tests when AGENTY_API_KEY is set
npm run test:live      # live tests against scrapingsandbox.com
npm run build
npm run docs:dev       # docs site at http://localhost:5173/scrapingai/
```

The docs are a [VitePress](https://vitepress.dev) site in `docs/`. Code examples are generated from the SDK: write the Node.js call in an `<!-- example: {...} -->` marker and run `npm run docs:examples` to fill in the Node.js, cURL and Python tabs. CI fails when an example is out of date. Every push to `main` that changes `docs/` deploys the site to GitHub Pages.

Every push to `main` that changes `src/` or `package.json` publishes to npm. If the version in `package.json` is already on npm, the workflow bumps the patch version, commits it, tags it and publishes. To release a minor or major version, change the version in `package.json` yourself, or run the "Publish to npm" workflow by hand and pick the bump.

## License

MIT. **scrapingai** is a project by [Agenty](https://agenty.com).
