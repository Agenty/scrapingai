---
pageClass: reference-page
aside: false
---

# HTML, text and Markdown

Get the page as rendered HTML, the raw HTML the server sends, its visible text, or Markdown for LLMs. All of them take the [page options](/reference/browser).

::: tip Try it without code
[Bulk URL to HTML](https://agenty.com/tools/bulk-url-to-html) and [Bulk URL to Markdown](https://agenty.com/tools/bulk-url-to-markdown) convert a list of pages in your browser.
:::

<ParamSection>

## HTML {#html}

<Param name="html()" type="string" />

The page's HTML after its JavaScript has run, as a visitor's browser sees it. Pair it with [`waitFor`](/reference/browser#wait-for) on pages that load data after the first render.

<template #code>

<!-- example: {"call": "html", "args": ["https://scrapingsandbox.com", {"waitFor": ".product-card"}]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const html = await client.html('https://scrapingsandbox.com', {
  waitFor: '.product-card',
});
console.log(html);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/content' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com",
  "waitFor": ".product-card"
}'
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/content',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={
        'url': 'https://scrapingsandbox.com',
        'waitFor': '.product-card',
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

## HTML with status {#page}

<Param name="page()" type="{ html, status, title }" />

The same HTML, with the target page's own HTTP status code and title. The status is the site's answer, not the API's: a removed product returns `404` here while the request itself succeeds, so you can tell "gone" from "failed".

<template #code>

<!-- example: {"call": "page", "args": ["https://scrapingsandbox.com/product/1"]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const { html, status, title } = await client.page('https://scrapingsandbox.com/product/1');
console.log(status, title);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/content' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com/product/1"
}'
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/content',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={'url': 'https://scrapingsandbox.com/product/1'},
)
response.raise_for_status()
print(response.json()['result'])
```

:::

<!-- /example -->

</template>
</ParamSection>

<ParamSection>

## Raw HTML {#raw-html}

<Param name="render" type="false" />

The HTML the server sends, before any JavaScript runs, fetched over plain HTTP without a browser. It costs 1 credit instead of 5 and is the fastest option. If the data you need is in the raw HTML, use this.

The REST request goes to `/v1/scrape` and reads the `html` element, so the result has no doctype.

<template #code>

<!-- example: {"call": "html", "args": ["https://scrapingsandbox.com", {"render": false}]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const html = await client.html('https://scrapingsandbox.com', {
  render: false,
});
console.log(html);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/scrape' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com",
  "fields": [
    {
      "name": "html",
      "selector": "html",
      "extract": "HTML",
      "multiple": false
    }
  ],
  "render": false
}'
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/scrape',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={
        'url': 'https://scrapingsandbox.com',
        'fields': [
            {
                'name': 'html',
                'selector': 'html',
                'extract': 'HTML',
                'multiple': False,
            },
        ],
        'render': False,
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

## Text {#text}

<Param name="text()" type="string" />

The visible text of the page's `<body>`, with whitespace collapsed to single spaces. Good for keyword checks, word counts and full-text search. For text with structure, use [Markdown](#markdown).

<template #code>

<!-- example: {"call": "text", "args": ["https://scrapingsandbox.com/product/1", {"render": false}]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const text = await client.text('https://scrapingsandbox.com/product/1', {
  render: false,
});
console.log(text);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/scrape' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com/product/1",
  "fields": [
    {
      "name": "text",
      "selector": "body",
      "extract": "TEXT",
      "multiple": false
    }
  ],
  "render": false
}'
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/scrape',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={
        'url': 'https://scrapingsandbox.com/product/1',
        'fields': [
            {
                'name': 'text',
                'selector': 'body',
                'extract': 'TEXT',
                'multiple': False,
            },
        ],
        'render': False,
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

## Markdown {#markdown}

<Param name="markdown()" type="string" />

The page's main content as Markdown: headings, lists, links, tables and images, with navigation, headers, footers, forms, scripts and iframes removed. It's compact and keeps the structure, which makes it the best input for LLMs, RAG pipelines and agents.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `ignoreTags` | string[] | nav, footer, header, script, style, noscript, aside, form, head, meta, link, svg, iframe | Tags or selectors removed before conversion. Replaces the default list. |
| `removeExternalLinks` | boolean | `true` | Drop links to other sites |
| `absoluteLinks` | boolean | `true` | Make relative links absolute. REST API: `relativeToAbsoluteLinks` |
| `removeDataImages` | boolean | `true` | Drop inline `data:` images |

<template #code>

<!-- example: {"call": "markdown", "args": ["https://scrapingsandbox.com/product/1", {"removeExternalLinks": false}]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const markdown = await client.markdown('https://scrapingsandbox.com/product/1', {
  removeExternalLinks: false,
});
console.log(markdown);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/markdown' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com/product/1",
  "removeExternalLinks": false
}'
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/markdown',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={
        'url': 'https://scrapingsandbox.com/product/1',
        'removeExternalLinks': False,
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

## Inline HTML {#inline-html}

<Param name="{ html }" type="target" />

Pass `{ html: '...' }` instead of a URL to use HTML you already have. With `scrape`, `text` and `links` it's parsed without loading anything and costs 1 credit. With `html`, `screenshot` and `pdf` it's rendered in the browser, which is how you turn your own templates into images and PDFs.

`markdown` and `extract` need a URL.

<template #code>

<!-- example: {"call": "scrape", "args": [{"html": "<ul><li>One</li><li>Two</li></ul>"}, {"items": "li[]"}]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const { result } = await client.scrape({
  html: '<ul><li>One</li><li>Two</li></ul>',
}, {
  items: 'li[]',
});
console.log(result);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/scrape' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "html": "<ul><li>One</li><li>Two</li></ul>",
  "fields": [
    {
      "name": "items",
      "selector": "li",
      "extract": "TEXT",
      "multiple": true
    }
  ]
}'
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/scrape',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={
        'html': '<ul><li>One</li><li>Two</li></ul>',
        'fields': [
            {
                'name': 'items',
                'selector': 'li',
                'extract': 'TEXT',
                'multiple': True,
            },
        ],
    },
)
response.raise_for_status()
print(response.json()['result'])
```

:::

<!-- /example -->

</template>
</ParamSection>
