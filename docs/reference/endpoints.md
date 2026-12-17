---
pageClass: reference-page
aside: false
---

# Links, sitemaps and more

Endpoints for crawling and site audits: every link on a page, redirect chains, sitemap URLs, email addresses, and documents converted to Markdown.

<ParamSection>

## Links {#links}

<Param name="links()" type="{ summary, result }" />

Every link on the page, in document order, with its anchor text, `title`, `rel` flags (`nofollow`, `sponsored`, `ugc`), whether it opens in a new tab, whether it's internal, the section it's in (`nav`, `header`, `main`, `footer`, `aside` or `body`) and the nearest heading above it. `summary` has the counts.

`filter` keeps only `internal` or `external` links. Set `details: false` for a plain list of URLs.

Online tool: [Bulk Link Extractor](https://agenty.com/tools/bulk-link-extractor).

<template #code>

<!-- example: {"call": "links", "args": ["https://scrapingsandbox.com", {"filter": "internal"}]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const { summary, result } = await client.links('https://scrapingsandbox.com', {
  filter: 'internal',
});
console.log(summary);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/links' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com",
  "details": true,
  "filter": "internal"
}'
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/links',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={
        'url': 'https://scrapingsandbox.com',
        'details': True,
        'filter': 'internal',
    },
)
response.raise_for_status()
print(response.json()['summary'])
```

:::

<!-- /example -->

</template>
</ParamSection>

<ParamSection>

## Redirects {#redirects}

<Param name="redirects()" type="{ finalUrl, hops, loop, redirects }" />

Follows a URL's redirects one hop at a time, up to 20, and returns each hop's URL, status code, `Location` and response time. `loop` is `true` when the chain comes back to a URL it has visited. Use it to audit HTTP to HTTPS moves, `www` rules and old links.

Online tool: [Bulk Redirect Checker](https://agenty.com/tools/bulk-redirect-checker).

<template #code>

<!-- example: {"call": "redirects", "args": ["http://scrapingsandbox.com"]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const { finalUrl, redirects } = await client.redirects('http://scrapingsandbox.com');
console.log(finalUrl);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/redirects' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "http://scrapingsandbox.com"
}'
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/redirects',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={'url': 'http://scrapingsandbox.com'},
)
response.raise_for_status()
print(response.json()['finalUrl'])
```

:::

<!-- /example -->

</template>
</ParamSection>

<ParamSection>

## Sitemap {#sitemap}

<Param name="sitemap()" type="{ links, crawled }" />

Every page URL in a sitemap. It reads the site's `robots.txt` for more sitemaps and follows sitemap indexes, up to 15 sitemaps; `crawled` lists the ones it read. Plain-text sitemaps work too.

`exclude` leaves out URLs that match any of its patterns (regular expressions or plain text). `findSitemaps: false` reads only the sitemap you give.

Online tool: [Sitemap Crawler](https://agenty.com/tools/sitemap-crawler).

<template #code>

<!-- example: {"call": "sitemap", "args": ["https://scrapingsandbox.com/sitemap.xml", {"exclude": ["/tag/", "/author/"]}]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const { links } = await client.sitemap('https://scrapingsandbox.com/sitemap.xml', {
  exclude: ['/tag/', '/author/'],
});
console.log(links.length);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/sitemap' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com/sitemap.xml",
  "exclusions": [
    "/tag/",
    "/author/"
  ]
}'
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/sitemap',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={
        'url': 'https://scrapingsandbox.com/sitemap.xml',
        'exclusions': ['/tag/', '/author/'],
    },
)
response.raise_for_status()
print(response.json()['links'])
```

:::

<!-- /example -->

</template>
</ParamSection>

<ParamSection>

## Emails {#emails}

<Param name="emails()" type="object[]" />

Email addresses found on up to 10 pages per request, one result per URL. Costs 1 credit per URL.

Online tool: [Email Scraper](https://agenty.com/tools/email-scraper).

<template #code>

<!-- example: {"call": "emails", "args": [["https://example.com", "https://example.com/contact"]]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const emails = await client.emails(['https://example.com', 'https://example.com/contact']);
console.log(emails);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/emails' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "urls": [
    "https://example.com",
    "https://example.com/contact"
  ]
}'
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/emails',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={
        'urls': ['https://example.com', 'https://example.com/contact'],
    },
)
response.raise_for_status()
print(response.json()['result'])
```

:::

<!-- /example -->

</template>
</ParamSection>

<ParamSection>

## Documents to Markdown {#parse}

<Param name="parse()" type="{ name, data }" />

Converts a PDF, Word (`.docx`), Excel, OpenDocument, CSV, HTML, XML or image file to Markdown, for search indexes and LLMs. Send the file bytes and a file name with the right extension. The REST API takes a `multipart/form-data` upload with a `file` field. Costs 1 credit.

Online tool: [PDF to Markdown](https://agenty.com/tools/pdf-to-markdown).

<template #code>

::: code-group

```js [Node.js]
import { readFile } from 'node:fs/promises';
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const { data } = await client.parse(await readFile('report.pdf'), 'report.pdf');
console.log(data);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/parser' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -F 'file=@report.pdf'
```

```python [Python]
import requests

with open('report.pdf', 'rb') as f:
    response = requests.post(
        'https://api.agenty.ai/v1/parser',
        headers={'Authorization': 'Bearer YOUR-API-KEY'},
        files={'file': ('report.pdf', f)},
    )
response.raise_for_status()
print(response.json()['data'])
```

:::

</template>
</ParamSection>
