---
pageClass: reference-page
aside: false
---

# Screenshots

`screenshot(target, options)` returns the image as a `Uint8Array`, which you can write to a file or upload as is. It takes all the [page options](/reference/browser). Ads and trackers aren't blocked by default for screenshots, and images load, so the page looks as a visitor sees it.

::: tip Try it without code
Paste a list of URLs into [Bulk Website Screenshot](https://agenty.com/tools/bulk-website-screenshot) to capture desktop, tablet and mobile screenshots in your browser.
:::

<ParamSection>

## Full page {#full-page}

<Param name="fullPage" type="boolean" default="true" api="options.fullPage" />

Captures the whole scrollable page. Set `false` to capture only the [viewport](/reference/browser#viewport), 1920 x 1080 by default.

<template #code>

<!-- example: {"call": "screenshot", "args": ["https://scrapingsandbox.com", {"fullPage": false}]} -->

::: code-group

```js [Node.js]
import { writeFile } from 'node:fs/promises';
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const image = await client.screenshot('https://scrapingsandbox.com', {
  fullPage: false,
});
await writeFile('screenshot.png', image);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/screenshot' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com",
  "options": {
    "fullPage": false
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
        'options': {'fullPage': False},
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

## Element {#selector}

<Param name="selector" type="string" />

Captures only the first element that matches this CSS selector: a chart, a product card, a table, a tweet. The image is the element's size. The request fails with `400` if nothing matches.

<template #code>

<!-- example: {"call": "screenshot", "args": ["https://scrapingsandbox.com", {"selector": ".product-card"}]} -->

::: code-group

```js [Node.js]
import { writeFile } from 'node:fs/promises';
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const image = await client.screenshot('https://scrapingsandbox.com', {
  selector: '.product-card',
});
await writeFile('screenshot.png', image);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/screenshot' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com",
  "selector": ".product-card"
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
        'selector': '.product-card',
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

## Region {#clip}

<Param name="clip" type="{ x, y, width, height }" api="options.clip" />

Captures a rectangle of the page, in CSS pixels from the top left. Handy for fixed-size social preview images.

<template #code>

<!-- example: {"call": "screenshot", "args": ["https://scrapingsandbox.com", {"clip": {"x": 0, "y": 0, "width": 1200, "height": 630}}]} -->

::: code-group

```js [Node.js]
import { writeFile } from 'node:fs/promises';
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const image = await client.screenshot('https://scrapingsandbox.com', {
  clip: { x: 0, y: 0, width: 1200, height: 630 },
});
await writeFile('screenshot.png', image);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/screenshot' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com",
  "options": {
    "clip": {
      "x": 0,
      "y": 0,
      "width": 1200,
      "height": 630
    }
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
        'options': {'clip': {'x': 0, 'y': 0, 'width': 1200, 'height': 630}},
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

## Format and quality {#type}

<Param name="type" type="string" default="png" api="options.type" />

`png`, `jpeg` or `webp`. JPEG and WebP files are much smaller; set `quality` from 0 to 100 for them. `quality` is ignored for PNG.

<template #code>

<!-- example: {"call": "screenshot", "args": ["https://scrapingsandbox.com", {"type": "webp", "quality": 80}]} -->

::: code-group

```js [Node.js]
import { writeFile } from 'node:fs/promises';
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const image = await client.screenshot('https://scrapingsandbox.com', {
  type: 'webp',
  quality: 80,
});
await writeFile('screenshot.webp', image);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/screenshot' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com",
  "options": {
    "type": "webp",
    "quality": 80
  }
}' \
  --output screenshot.webp
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/screenshot',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={
        'url': 'https://scrapingsandbox.com',
        'options': {'type': 'webp', 'quality': 80},
    },
)
response.raise_for_status()
with open('screenshot.webp', 'wb') as f:
    f.write(response.content)
```

:::

<!-- /example -->

</template>
</ParamSection>

<ParamSection>

## Scroll the page {#scroll-page}

<Param name="scrollPage" type="boolean" default="false" />

Scrolls through the page from top to bottom before the capture, then back to the top. Images that load on scroll (`loading="lazy"`) and scroll-triggered sections then appear in full-page screenshots.

<template #code>

<!-- example: {"call": "screenshot", "args": ["https://scrapingsandbox.com/infinite-scroll", {"scrollPage": true}]} -->

::: code-group

```js [Node.js]
import { writeFile } from 'node:fs/promises';
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const image = await client.screenshot('https://scrapingsandbox.com/infinite-scroll', {
  scrollPage: true,
});
await writeFile('screenshot.png', image);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/screenshot' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com/infinite-scroll",
  "scrollPage": true
}' \
  --output screenshot.png
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/screenshot',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={
        'url': 'https://scrapingsandbox.com/infinite-scroll',
        'scrollPage': True,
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

## Transparent background {#omit-background}

<Param name="omitBackground" type="boolean" default="false" api="options.omitBackground" />

Leaves out the default white background, so a page or element without its own background comes out transparent in a PNG. Useful for rendering logos and badges from HTML.

<template #code>

<!-- example: {"call": "screenshot", "args": [{"html": "<div style='padding:24px;font:600 48px sans-serif;color:#e8590c'>scrapingai</div>"}, {"omitBackground": true, "selector": "div"}]} -->

::: code-group

```js [Node.js]
import { writeFile } from 'node:fs/promises';
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const image = await client.screenshot({
  html: '<div style=\'padding:24px;font:600 48px sans-serif;color:#e8590c\'>scrapingai</div>',
}, {
  omitBackground: true,
  selector: 'div',
});
await writeFile('screenshot.png', image);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/screenshot' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "html": "<div style='\''padding:24px;font:600 48px sans-serif;color:#e8590c'\''>scrapingai</div>",
  "selector": "div",
  "options": {
    "omitBackground": true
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
        'html': '<div style=\'padding:24px;font:600 48px sans-serif;color:#e8590c\'>scrapingai</div>',
        'selector': 'div',
        'options': {'omitBackground': True},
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

## Hosted URL {#hosted}

<Param name="hosted" type="boolean" default="false" api="responseType: 'url'" />

Stores the image and returns `{ url }`, a public link, instead of the bytes. Use it when you'd upload the screenshot anyway, or to pass it to another service. Needs a URL target.

<template #code>

<!-- example: {"call": "screenshot", "args": ["https://scrapingsandbox.com", {"hosted": true}]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const { url } = await client.screenshot('https://scrapingsandbox.com', {
  hosted: true,
});
console.log(url);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/screenshot' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com",
  "responseType": "url"
}'
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/screenshot',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={
        'url': 'https://scrapingsandbox.com',
        'responseType': 'url',
    },
)
response.raise_for_status()
print(response.json()['url'])
```

:::

<!-- /example -->

</template>
</ParamSection>
