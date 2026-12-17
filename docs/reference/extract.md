---
pageClass: reference-page
aside: false
---

# Extract data with AI

`extract(url, { prompt, fields })` reads the rendered page with an LLM and returns JSON. You describe the data instead of writing selectors, so it keeps working when the site's markup changes. It costs 10 credits: 5 for the browser and 5 for the AI.

Give a `prompt`, `fields`, or both. It takes all the [page options](/reference/browser).

::: tip Try it without code
[AI Web Scraper](https://agenty.com/tools/ai-web-scraper) extracts data from a page with a prompt, in your browser.
:::

<ParamSection>

## Prompt {#prompt}

<Param name="prompt" type="string" />

What to extract, in plain words, up to 2000 characters. Be specific about which items and how many: "the first 5 products", "every job posting with its location".

With a prompt alone the AI picks the field names and shape. Add [`fields`](#fields) for a fixed shape.

<template #code>

<!-- example: {"call": "extract", "args": ["https://scrapingsandbox.com", {"prompt": "Extract the first 5 products with their name and price"}]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const { result } = await client.extract('https://scrapingsandbox.com', {
  prompt: 'Extract the first 5 products with their name and price',
});
console.log(result);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/extract' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com",
  "prompt": "Extract the first 5 products with their name and price"
}'
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/extract',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={
        'url': 'https://scrapingsandbox.com',
        'prompt': 'Extract the first 5 products with their name and price',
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

## Fields {#fields}

<Param name="fields" type="object" />

The fields of each item, so the result has a predictable shape: a list of objects with exactly these keys. Up to 32 fields. Each value is one of:

- A type: `'string'`, `'number'` or `'boolean'`
- A description, which makes the field a string: `'The seller or brand name'`
- An object with `type` and `description`

`number` fields come back as JSON numbers, so a price like `$19.99` arrives as `19.99`.

<template #code>

<!-- example: {"call": "extract", "args": ["https://scrapingsandbox.com", {"prompt": "The first 5 products", "fields": {"name": "string", "price": "number", "vendor": "The seller or brand name", "in_stock": {"type": "boolean", "description": "False when the card says sold out"}}}]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const { result } = await client.extract('https://scrapingsandbox.com', {
  prompt: 'The first 5 products',
  fields: {
    name: 'string',
    price: 'number',
    vendor: 'The seller or brand name',
    in_stock: {
      type: 'boolean',
      description: 'False when the card says sold out',
    },
  },
});
console.log(result);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/extract' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com",
  "prompt": "The first 5 products",
  "fields": [
    {
      "name": "name",
      "type": "string"
    },
    {
      "name": "price",
      "type": "number"
    },
    {
      "name": "vendor",
      "type": "string",
      "description": "The seller or brand name"
    },
    {
      "name": "in_stock",
      "type": "boolean",
      "description": "False when the card says sold out"
    }
  ]
}'
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/extract',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={
        'url': 'https://scrapingsandbox.com',
        'prompt': 'The first 5 products',
        'fields': [
            {'name': 'name', 'type': 'string'},
            {'name': 'price', 'type': 'number'},
            {
                'name': 'vendor',
                'type': 'string',
                'description': 'The seller or brand name',
            },
            {
                'name': 'in_stock',
                'type': 'boolean',
                'description': 'False when the card says sold out',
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

<ParamSection>

## Long lists {#truncated}

<Param name="truncated" type="boolean" />

When a page has more items than fit in one AI answer, the API returns the items it completed and sets `truncated: true` instead of failing. Ask for fewer items per request, or use [CSS scraping](/reference/scrape) for long lists, which has no such limit.

<template #code>

```js
const { result, truncated } = await client.extract('https://scrapingsandbox.com', {
  prompt: 'Every product on the page',
  fields: { name: 'string', price: 'number' },
});

if (truncated) console.warn(`Got ${result.length} items, the list was cut off`);
```

</template>
</ParamSection>
