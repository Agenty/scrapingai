---
pageClass: reference-page
aside: false
---

# JavaScript execution

Run your own code on the page before it's captured, turn the page's JavaScript off, or answer its network requests yourself.

<ParamSection>

## Run JavaScript {#scripts}

<Param name="scripts" type="object[]" api="addScriptTag" />

Scripts added to the page after it loads, in order. Each entry takes inline `content`, a `url` to load, and an optional `type` such as `module`. Up to 20 scripts.

Use them to scroll an infinite list, click "Load more", expand collapsed sections or remove a banner. Then wait for the result with [`waitFor`](/reference/browser#wait-for) or [`wait`](/reference/browser#wait): scripts run first, then the wait.

<template #code>

<!-- example: {"call": "html", "args": ["https://scrapingsandbox.com/infinite-scroll", {"scripts": [{"content": "window.scrollTo(0, document.body.scrollHeight)"}], "wait": 2000}]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const html = await client.html('https://scrapingsandbox.com/infinite-scroll', {
  scripts: [
    {
      content: 'window.scrollTo(0, document.body.scrollHeight)',
    },
  ],
  wait: 2000,
});
console.log(html);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/content' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com/infinite-scroll",
  "waitFor": 2000,
  "addScriptTag": [
    {
      "content": "window.scrollTo(0, document.body.scrollHeight)"
    }
  ]
}'
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/content',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={
        'url': 'https://scrapingsandbox.com/infinite-scroll',
        'waitFor': 2000,
        'addScriptTag': [
            {
                'content': 'window.scrollTo(0, document.body.scrollHeight)',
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

## Load more and wait {#load-more}

Combine a script with [`waitFor`](/reference/browser#wait-for) to wait for exactly what the script brings in, instead of a fixed time. The [infinite scroll page](https://scrapingsandbox.com/infinite-scroll) shows 20 products; scrolling to the bottom loads 20 more. This waits for the 21st card, so the HTML has 40 products.

To click a "Load more" button, use `document.querySelector('.load-more').click()` with the button's selector.

Scripts run inside the page with access to the DOM. An error thrown in your script doesn't fail the request, so check the result for the content you expect.

<template #code>

<!-- example: {"call": "scrape", "args": ["https://scrapingsandbox.com/infinite-scroll", {"names": ".product-card .product-name[]"}, {"scripts": [{"content": "window.scrollTo(0, document.body.scrollHeight)"}], "waitFor": ".product-card:nth-of-type(21)"}]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const { result } = await client.scrape('https://scrapingsandbox.com/infinite-scroll', {
  names: '.product-card .product-name[]',
}, {
  scripts: [
    {
      content: 'window.scrollTo(0, document.body.scrollHeight)',
    },
  ],
  waitFor: '.product-card:nth-of-type(21)',
});
console.log(result);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/scrape' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com/infinite-scroll",
  "waitFor": ".product-card:nth-of-type(21)",
  "addScriptTag": [
    {
      "content": "window.scrollTo(0, document.body.scrollHeight)"
    }
  ],
  "fields": [
    {
      "name": "names",
      "selector": ".product-card .product-name",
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
        'url': 'https://scrapingsandbox.com/infinite-scroll',
        'waitFor': '.product-card:nth-of-type(21)',
        'addScriptTag': [
            {
                'content': 'window.scrollTo(0, document.body.scrollHeight)',
            },
        ],
        'fields': [
            {
                'name': 'names',
                'selector': '.product-card .product-name',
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

<ParamSection>

## Add CSS {#styles}

<Param name="styles" type="object[]" api="addStyleTag" />

Stylesheets added to the page after it loads. Each entry takes inline `content` or a `url`. Handy for screenshots: hide cookie banners and chat bubbles, or force a light theme.

<template #code>

<!-- example: {"call": "screenshot", "args": ["https://scrapingsandbox.com", {"styles": [{"content": "header, footer { display: none !important }"}]}]} -->

::: code-group

```js [Node.js]
import { writeFile } from 'node:fs/promises';
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const image = await client.screenshot('https://scrapingsandbox.com', {
  styles: [{ content: 'header, footer { display: none !important }' }],
});
await writeFile('screenshot.png', image);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/screenshot' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com",
  "addStyleTag": [
    {
      "content": "header, footer { display: none !important }"
    }
  ]
}' \
  --output screenshot.png
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/screenshot',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={
        'url': 'https://scrapingsandbox.com',
        'addStyleTag': [{'content': 'header, footer { display: none !important }'}],
    },
)
response.raise_for_status()
with open('screenshot.png', 'wb') as f:
    f.write(response.content)
```

:::

<!-- /example -->

</template>
</ParamSection>

<ParamSection>

## Disable JavaScript {#javascript}

<Param name="javascript" type="boolean" default="true" api="setJavaScriptEnabled" />

Set `false` to load the page without running its JavaScript. You get the HTML the server sends, rendered by a real browser, which shows what search engines without JavaScript see.

Your own [`scripts`](#scripts) are added either way.

<template #code>

<!-- example: {"call": "html", "args": ["https://scrapingsandbox.com", {"javascript": false}]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const html = await client.html('https://scrapingsandbox.com', {
  javascript: false,
});
console.log(html);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/content' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com",
  "setJavaScriptEnabled": false
}'
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/content',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={
        'url': 'https://scrapingsandbox.com',
        'setJavaScriptEnabled': False,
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

## Mock requests {#intercept}

<Param name="intercept" type="object[]" api="requestInterceptors" />

Answers requests whose URL matches `pattern`, a regular expression, with your own `response`. A rule without a `response` aborts the request. The first matching rule wins. Up to 50 rules.

| Field | Type | Description |
| --- | --- | --- |
| `pattern` | string | Regular expression matched against the request URL |
| `response.body` | string | Response body |
| `response.contentType` | string | Default `text/plain` |
| `response.status` | number | Default `200` |
| `response.headers` | object | Extra response headers |

Use it to stub an API the page calls, to test how a page renders with given data, or to replace a slow script with an empty one. A request with `intercept` always runs on Agenty's own browsers.

<template #code>

<!-- example: {"call": "html", "args": ["https://scrapingsandbox.com", {"intercept": [{"pattern": "/api/recommendations", "response": {"body": "[]", "contentType": "application/json"}}, {"pattern": "chat-widget\\.js$"}]}]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const html = await client.html('https://scrapingsandbox.com', {
  intercept: [
    {
      pattern: '/api/recommendations',
      response: { body: '[]', contentType: 'application/json' },
    },
    { pattern: 'chat-widget\\.js$' },
  ],
});
console.log(html);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/content' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com",
  "requestInterceptors": [
    {
      "pattern": "/api/recommendations",
      "response": {
        "body": "[]",
        "contentType": "application/json"
      }
    },
    {
      "pattern": "chat-widget\\.js$"
    }
  ]
}'
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/content',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={
        'url': 'https://scrapingsandbox.com',
        'requestInterceptors': [
            {
                'pattern': '/api/recommendations',
                'response': {'body': '[]', 'contentType': 'application/json'},
            },
            {'pattern': 'chat-widget\\.js$'},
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
