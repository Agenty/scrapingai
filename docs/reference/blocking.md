---
pageClass: reference-page
aside: false
---

# Blocking ads and resources

Ads, analytics and heavy media slow pages down and add noise to the HTML. The defaults depend on the method:

| Option | `html`, `page`, `text`, `markdown`, `scrape`, `extract`, `links` | `screenshot`, `pdf` |
| --- | --- | --- |
| `blockAds` | `true` | `false` |
| `blockTrackers` | `true` | `false` |
| `blockResources` | `['image', 'media', 'font']` | none |

The page's own HTML document is never blocked. These options apply when the page loads in the browser, not to `render: false` fetches.

<ParamSection>

## Block ads {#block-ads}

<Param name="blockAds" type="boolean" default="true" />

Blocks requests that match [EasyList](https://easylist.to), the filter list most ad blockers use. Some are answered with an empty stand-in script instead of an error, so pages that check for their ad library don't break.

Turn it off for ad verification or to see the page as a visitor without an ad blocker. Turn it on for screenshots without empty ad slots.

<template #code>

<!-- example: {"call": "screenshot", "args": ["https://scrapingsandbox.com", {"blockAds": true}]} -->

::: code-group

```js [Node.js]
import { writeFile } from 'node:fs/promises';
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const image = await client.screenshot('https://scrapingsandbox.com', {
  blockAds: true,
});
await writeFile('screenshot.png', image);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/screenshot' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com",
  "blockAds": true
}' \
  --output screenshot.png
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/screenshot',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={'url': 'https://scrapingsandbox.com', 'blockAds': True},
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

## Block trackers {#block-trackers}

<Param name="blockTrackers" type="boolean" default="true" />

Blocks analytics, tracking pixels and fingerprinting scripts on [EasyPrivacy](https://easylist.to). Pages load faster, and your scraping doesn't show up in the site's analytics.

<template #code>

<!-- example: {"call": "html", "args": ["https://scrapingsandbox.com", {"blockTrackers": false}]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const html = await client.html('https://scrapingsandbox.com', {
  blockTrackers: false,
});
console.log(html);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/content' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com",
  "blockTrackers": false
}'
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/content',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={
        'url': 'https://scrapingsandbox.com',
        'blockTrackers': False,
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

## Block resources {#block-resources}

<Param name="blockResources" type="string[] | false" default="['image', 'media', 'font']" api="rejectResourceTypes" />

Resource types the browser doesn't load. Images, video and fonts don't change the HTML, so skipping them saves time and bandwidth. `<img>` tags keep their `src` and `alt`.

Set `false` to load everything, for example when a script reads image sizes. Add `stylesheet` for the fastest loads when you only need text, but note that hidden elements may then show up.

Chrome's resource types: `document`, `stylesheet`, `image`, `media`, `font`, `script`, `texttrack`, `xhr`, `fetch`, `prefetch`, `eventsource`, `websocket`, `manifest`, `signedexchange`, `ping`, `cspviolationreport`, `preflight`, `other`.

<template #code>

<!-- example: {"call": "html", "args": ["https://scrapingsandbox.com", {"blockResources": ["image", "media", "font", "stylesheet"]}]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const html = await client.html('https://scrapingsandbox.com', {
  blockResources: ['image', 'media', 'font', 'stylesheet'],
});
console.log(html);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/content' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com",
  "rejectResourceTypes": [
    "image",
    "media",
    "font",
    "stylesheet"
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
        'rejectResourceTypes': ['image', 'media', 'font', 'stylesheet'],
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

## Block URLs {#block-urls}

<Param name="blockUrls" type="string[]" api="rejectRequestPattern" />

Regular expressions matched against every request URL. Matching requests aren't loaded. Use it to cut out a slow third-party script, a chat widget or a video embed that the ad lists don't cover.

To answer a request with your own response instead of blocking it, use [`intercept`](/reference/javascript#intercept).

<template #code>

<!-- example: {"call": "html", "args": ["https://scrapingsandbox.com", {"blockUrls": ["\\.mp4$", "hotjar\\.com", "intercom"]}]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const html = await client.html('https://scrapingsandbox.com', {
  blockUrls: ['\\.mp4$', 'hotjar\\.com', 'intercom'],
});
console.log(html);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/content' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com",
  "rejectRequestPattern": [
    "\\.mp4$",
    "hotjar\\.com",
    "intercom"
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
        'rejectRequestPattern': ['\\.mp4$', 'hotjar\\.com', 'intercom'],
    },
)
response.raise_for_status()
print(response.json()['result'])
```

:::

<!-- /example -->

</template>
</ParamSection>
