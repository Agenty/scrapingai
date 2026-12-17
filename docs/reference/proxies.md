---
pageClass: reference-page
aside: false
---

# Proxies

Without a proxy, pages load from Agenty's servers. Route a request through a proxy when a site blocks datacenter traffic, rate-limits you, or shows different content by country. Proxies cost no extra credits.

<ParamSection>

## Proxy {#proxy}

<Param name="proxy" type="boolean | string" default="false" />

`true` routes the request through a proxy in any country. A 2-letter country code, such as `'us'` or `'de'`, picks the country, the same as [`country`](#country).

A request with a proxy always loads the page in the browser, so `render: false` has no effect and the request costs 5 credits. If the proxy network is briefly unavailable, the request fails with `503` and the SDK retries it.

<template #code>

<!-- example: {"call": "html", "args": ["https://scrapingsandbox.com", {"proxy": true}]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const html = await client.html('https://scrapingsandbox.com', {
  proxy: true,
});
console.log(html);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/content' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com",
  "proxy": true
}'
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/content',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={'url': 'https://scrapingsandbox.com', 'proxy': True},
)
response.raise_for_status()
print(response.json()['result'])
```

:::

<!-- /example -->

</template>
</ParamSection>

<ParamSection>

## Geolocation {#country}

<Param name="country" type="string" api="proxy" />

Loads the page from a proxy in this country, given as an [ISO 3166-1](https://en.wikipedia.org/wiki/ISO_3166-1_alpha-2) 2-letter code: `us`, `gb`, `de`, `fr`, `in`, `jp` and so on. Use it to see local prices, currencies, languages and geo-blocked content.

`country: 'de'` is a shortcut for `proxy: 'de'`. The SDK checks the code's format before sending.

<template #code>

<!-- example: {"call": "page", "args": ["https://scrapingsandbox.com", {"country": "de"}]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const { html, status, title } = await client.page('https://scrapingsandbox.com', {
  country: 'de',
});
console.log(status, title);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/content' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com",
  "proxy": "de"
}'
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/content',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={'url': 'https://scrapingsandbox.com', 'proxy': 'de'},
)
response.raise_for_status()
print(response.json()['result'])
```

:::

<!-- /example -->

</template>
</ParamSection>
