---
pageClass: reference-page
aside: false
---

# Scrape with CSS selectors

`scrape(target, rules, options)` returns the values your CSS selectors match, as JSON. It takes all the [page options](/reference/browser), and `render: false` for static pages at 1 credit.

The result has the target page's `status` and a `result` object with one key per rule. Up to 32 rules per request.

::: tip Try it without code
[Bulk Web Scraper](https://agenty.com/tools/bulk-web-scraper) runs CSS selectors on a list of URLs in your browser. For scheduled or multi-page jobs, use a [scraping agent](https://agenty.com/products/scraping-agent).
:::

<ParamSection>

## Rules {#rules}

<Param name="rules" type="object" api="fields" />

An object that maps each field name to a CSS selector. A plain selector returns the text of the first match, trimmed and with whitespace collapsed, or `null` when nothing matches.

<template #code>

<!-- example: {"call": "scrape", "args": ["https://scrapingsandbox.com", {"heading": "h1", "firstProduct": ".product-card .product-name", "firstPrice": ".product-card .price"}, {"render": false}]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const { result } = await client.scrape('https://scrapingsandbox.com', {
  heading: 'h1',
  firstProduct: '.product-card .product-name',
  firstPrice: '.product-card .price',
}, {
  render: false,
});
console.log(result);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/scrape' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com",
  "fields": [
    {
      "name": "heading",
      "selector": "h1",
      "extract": "TEXT",
      "multiple": false
    },
    {
      "name": "firstProduct",
      "selector": ".product-card .product-name",
      "extract": "TEXT",
      "multiple": false
    },
    {
      "name": "firstPrice",
      "selector": ".product-card .price",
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
        'url': 'https://scrapingsandbox.com',
        'fields': [
            {
                'name': 'heading',
                'selector': 'h1',
                'extract': 'TEXT',
                'multiple': False,
            },
            {
                'name': 'firstProduct',
                'selector': '.product-card .product-name',
                'extract': 'TEXT',
                'multiple': False,
            },
            {
                'name': 'firstPrice',
                'selector': '.product-card .price',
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

## Lists {#lists}

<Param name="selector[]" type="string" api="multiple: true" />

End a selector with `[]` to get every match as an array. Arrays from the same parent line up by index, so `names[0]` and `prices[0]` belong to the same product.

<template #code>

<!-- example: {"call": "scrape", "args": ["https://scrapingsandbox.com", {"names": ".product-card .product-name[]", "prices": ".product-card .price[]"}, {"render": false}]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const { result } = await client.scrape('https://scrapingsandbox.com', {
  names: '.product-card .product-name[]',
  prices: '.product-card .price[]',
}, {
  render: false,
});
console.log(result);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/scrape' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com",
  "fields": [
    {
      "name": "names",
      "selector": ".product-card .product-name",
      "extract": "TEXT",
      "multiple": true
    },
    {
      "name": "prices",
      "selector": ".product-card .price",
      "extract": "TEXT",
      "multiple": true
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
                'name': 'names',
                'selector': '.product-card .product-name',
                'extract': 'TEXT',
                'multiple': True,
            },
            {
                'name': 'prices',
                'selector': '.product-card .price',
                'extract': 'TEXT',
                'multiple': True,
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

## Attributes {#attributes}

<Param name="selector@attr" type="string" api="extract: 'ATTR'" />

Add `@` and an attribute name to read the attribute instead of the text: `a@href`, `img@src`, `meta[name=description]@content`. `href` and `src` come back as absolute URLs. Combine with `[]` for every match.

<template #code>

<!-- example: {"call": "scrape", "args": ["https://scrapingsandbox.com", {"links": "a.product-card@href[]", "images": ".product-card img@src[]"}, {"render": false}]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const { result } = await client.scrape('https://scrapingsandbox.com', {
  links: 'a.product-card@href[]',
  images: '.product-card img@src[]',
}, {
  render: false,
});
console.log(result);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/scrape' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com",
  "fields": [
    {
      "name": "links",
      "selector": "a.product-card",
      "extract": "ATTR",
      "attribute": "href",
      "multiple": true
    },
    {
      "name": "images",
      "selector": ".product-card img",
      "extract": "ATTR",
      "attribute": "src",
      "multiple": true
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
                'name': 'links',
                'selector': 'a.product-card',
                'extract': 'ATTR',
                'attribute': 'href',
                'multiple': True,
            },
            {
                'name': 'images',
                'selector': '.product-card img',
                'extract': 'ATTR',
                'attribute': 'src',
                'multiple': True,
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

## Rule objects {#rule-objects}

<Param name="rule" type="{ selector, extract, attribute, multiple }" />

Use an object for anything the shorthand doesn't cover, such as inner HTML or an attribute name with special characters.

| Field | Type | Default | Description |
| --- | --- | --- | --- |
| `selector` | string | | CSS selector |
| `extract` | string | `text` | `text`, `html` (inner HTML) or `attr` |
| `attribute` | string | `href` | Attribute to read with `extract: 'attr'` |
| `multiple` | boolean | `false` | Return every match as an array |

<template #code>

<!-- example: {"call": "scrape", "args": ["https://scrapingsandbox.com", {"firstCard": {"selector": ".product-card", "extract": "html"}, "images": {"selector": ".product-card img", "extract": "attr", "attribute": "src", "multiple": true}}, {"render": false}]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const { result } = await client.scrape('https://scrapingsandbox.com', {
  firstCard: { selector: '.product-card', extract: 'html' },
  images: {
    selector: '.product-card img',
    extract: 'attr',
    attribute: 'src',
    multiple: true,
  },
}, {
  render: false,
});
console.log(result);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/scrape' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com",
  "fields": [
    {
      "name": "firstCard",
      "selector": ".product-card",
      "extract": "HTML",
      "multiple": false
    },
    {
      "name": "images",
      "selector": ".product-card img",
      "extract": "ATTR",
      "attribute": "src",
      "multiple": true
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
                'name': 'firstCard',
                'selector': '.product-card',
                'extract': 'HTML',
                'multiple': False,
            },
            {
                'name': 'images',
                'selector': '.product-card img',
                'extract': 'ATTR',
                'attribute': 'src',
                'multiple': True,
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

## Typed results {#typed}

Pass the shape of `result` as a type parameter to get typed fields in TypeScript. The API doesn't convert values: text comes back as strings, so parse prices and numbers yourself.

<template #code>

```ts
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const { result } = await client.scrape<{ names: string[]; prices: string[] }>(
  'https://scrapingsandbox.com',
  { names: '.product-card .product-name[]', prices: '.product-card .price[]' },
  { render: false }
);

const products = result.names.map((name, i) => ({
  name,
  price: Number(result.prices[i].replace(/[^0-9.]/g, '')),
}));
```

</template>
</ParamSection>
