# Getting started

scrapingai is the Node.js client for the [Agenty](https://agenty.com) scraping API at `https://api.agenty.ai`. Every example in these docs shows the SDK call next to the same request in cURL and Python, so you can use the REST API from any language.

## Install

```bash
npm install scrapingai
```

The package needs Node.js 18 or later, or any runtime with a global `fetch`. It has no dependencies and ships ESM, CommonJS and TypeScript types.

## Get an API key

[Sign up for Agenty](https://cloud.agenty.com/signup) to get 1,000 free credits, enough for 1,000 plain fetches or 200 rendered pages. The free trial lasts 7 days and doesn't need a credit card.

Then create a key at [cloud.agenty.com/settings/api-keys](https://cloud.agenty.com/settings/api-keys).

## Your first request

Fetch the Markdown of a page:

```js
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const markdown = await client.markdown('https://scrapingsandbox.com');
console.log(markdown);
```

With CommonJS, use `const { ScrapingAI } = require('scrapingai');`.

If you leave out the key, the client reads `AGENTY_API_KEY` from the environment:

```bash
export AGENTY_API_KEY=your-key
```

```js
const client = new ScrapingAI();
```

## Authentication

The SDK sends the key in the `Authorization` header. Do the same when you call the REST API directly:

```bash
curl -X POST 'https://api.agenty.ai/v1/markdown' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{"url": "https://scrapingsandbox.com"}'
```

Every endpoint takes a `POST` with a JSON body, and answers with JSON, or with the file bytes for screenshots and PDFs.

## What to read next

- [JavaScript rendering and waiting](/reference/browser) for dynamic pages.
- [Scraping with CSS selectors](/reference/scrape) and [AI extraction](/reference/extract) to get structured data.
- [Use your own AI model](/ai/own-model), [agent tools](/ai/agent-tools) and the [MCP server](/ai/mcp) to build with LLMs.
- [Proxies and geolocation](/reference/proxies) for sites that block or localize.
- [Credits](/guide/credits) to see what each request costs.
- [Migrating from ScrapingBee](/migration/scrapingbee) if you're switching.

## More from Agenty

- [Agenty API reference](https://agenty.com/docs/api): the OpenAPI reference for every endpoint.
- [Scraping agents](https://agenty.com/docs/scraping-agent): scheduled, multi-page scraping jobs with exports, without code.
- [Change detection](https://agenty.com/docs/change-detection-api): get alerts when a page changes.
- [MCP server](/ai/mcp): use these tools from Claude and other AI assistants.
- [Free online tools](https://agenty.com/tools): screenshots, HTML, Markdown and PDF for lists of URLs, in your browser.
- [All Agenty docs](https://agenty.com/docs)
