---
pageClass: reference-page
aside: false
---

# Headless browser

Options that control how the page loads: in a browser or over plain HTTP, what to wait for, how long, and what screen it sees. They work with `html`, `page`, `text`, `markdown`, `scrape`, `extract`, `screenshot`, `pdf` and `links`.

<ParamSection>

## JavaScript rendering {#render}

<Param name="render" type="boolean" default="true" />

By default the page loads in headless Chrome, its JavaScript runs, and you get the HTML as a visitor would see it. That costs 5 credits.

Many pages render on the server and come back the same without a browser. Set `render: false` to fetch the HTML over plain HTTP instead. It's faster and costs 1 credit. Only `headers` and `userAgent` apply to a plain fetch; the browser options on this page don't.

`render` is an option of `html`, `page`, `text` and `scrape`. The other methods always use the browser.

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

## Wait for a fixed time {#wait}

<Param name="wait" type="number" default="0" api="waitFor" />

Milliseconds to wait after the page loads, up to 60000. Use it when content appears after a delay you can't target with a selector, such as an animation or a lazy-loaded widget.

A fixed wait is slower than it needs to be on fast pages and too short on slow ones. Prefer [`waitFor`](#wait-for) when the content you need has a selector.

<template #code>

<!-- example: {"call": "html", "args": ["https://scrapingsandbox.com/infinite-scroll", {"wait": 2000}]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const html = await client.html('https://scrapingsandbox.com/infinite-scroll', {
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
  "waitFor": 2000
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

## Wait for selector {#wait-for}

<Param name="waitFor" type="string" api="waitFor" />

A CSS selector to wait for. The page is captured as soon as a matching element is in the DOM, up to 30 seconds. If it never appears, the request fails with `400` rather than returning a page without your data.

If you set both `waitFor` and `wait`, `waitFor` is used.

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

## Wait for browser {#wait-until}

<Param name="waitUntil" type="string" default="domcontentloaded" api="goToOptions.waitUntil" />

When navigation counts as finished:

- `domcontentloaded` (default): the HTML is parsed. Fastest, and enough for most pages.
- `load`: the page and its subresources have loaded.
- `networkidle0`: no network connections for at least 500 ms.
- `networkidle2`: no more than 2 network connections for at least 500 ms. Good for pages that keep a socket or polling request open.

<template #code>

<!-- example: {"call": "html", "args": ["https://scrapingsandbox.com", {"waitUntil": "networkidle2"}]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const html = await client.html('https://scrapingsandbox.com', {
  waitUntil: 'networkidle2',
});
console.log(html);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/content' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com",
  "goToOptions": {
    "waitUntil": "networkidle2"
  }
}'
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/content',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={
        'url': 'https://scrapingsandbox.com',
        'goToOptions': {'waitUntil': 'networkidle2'},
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

## Timeout {#timeout}

<Param name="timeout" type="number" default="30000" api="goToOptions.timeout" />

How long the browser waits for navigation, in milliseconds, from 100 to 60000. A page that takes longer fails with `400`. Raise it for slow sites, lower it to fail fast.

This is the page's timeout. The client's overall request timeout is a [client option](/guide/client#timeout).

<template #code>

<!-- example: {"call": "html", "args": ["https://scrapingsandbox.com", {"timeout": 45000}]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const html = await client.html('https://scrapingsandbox.com', {
  timeout: 45000,
});
console.log(html);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/content' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com",
  "goToOptions": {
    "timeout": 45000
  }
}'
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/content',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={
        'url': 'https://scrapingsandbox.com',
        'goToOptions': {'timeout': 45000},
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

## Viewport {#viewport}

<Param name="viewport" type="object" default="{ width: 1920, height: 1080 }" />

The browser window size. Responsive sites change their layout and content by width, and screenshots are this size unless `fullPage` is on.

| Field | Type | Description |
| --- | --- | --- |
| `width`, `height` | number | Size in CSS pixels, 1 to 10000. A missing one defaults to 1920 or 1080. |
| `deviceScaleFactor` | number | Pixel ratio, up to 10. `2` gives retina screenshots. |
| `isMobile` | boolean | Use mobile layout rules (meta viewport) |
| `hasTouch` | boolean | Report a touch screen |
| `isLandscape` | boolean | Landscape orientation |

<template #code>

<!-- example: {"call": "screenshot", "args": ["https://scrapingsandbox.com", {"viewport": {"width": 1280, "height": 720, "deviceScaleFactor": 2}}]} -->

::: code-group

```js [Node.js]
import { writeFile } from 'node:fs/promises';
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const image = await client.screenshot('https://scrapingsandbox.com', {
  viewport: { width: 1280, height: 720, deviceScaleFactor: 2 },
});
await writeFile('screenshot.png', image);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/screenshot' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com",
  "viewport": {
    "width": 1280,
    "height": 720,
    "deviceScaleFactor": 2
  }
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
        'viewport': {'width': 1280, 'height': 720, 'deviceScaleFactor': 2},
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

## Device {#device}

<Param name="device" type="string" default="desktop" />

Emulates a device: its screen size, touch support and an Android Chrome user agent, so sites serve their mobile or tablet pages.

| Value | Viewport |
| --- | --- |
| `desktop` | 1920 x 1080 |
| `mobile` | 412 x 915 at 2.625x, touch |
| `tablet` | 800 x 1280 at 2x, touch |

A [`viewport`](#viewport) or [`userAgent`](/reference/headers#user-agent) you pass overrides the device's values.

<template #code>

<!-- example: {"call": "screenshot", "args": ["https://scrapingsandbox.com", {"device": "mobile"}]} -->

::: code-group

```js [Node.js]
import { writeFile } from 'node:fs/promises';
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const image = await client.screenshot('https://scrapingsandbox.com', {
  device: 'mobile',
});
await writeFile('screenshot.png', image);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/screenshot' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com",
  "device": "mobile"
}' \
  --output screenshot.png
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/screenshot',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={'url': 'https://scrapingsandbox.com', 'device': 'mobile'},
)
response.raise_for_status()
with open('screenshot.png', 'wb') as f:
    f.write(response.content)
```

:::

<!-- /example -->

</template>
</ParamSection>
