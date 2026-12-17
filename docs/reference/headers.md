---
pageClass: reference-page
aside: false
---

# Headers and cookies

Send your own headers, user agent, cookies and credentials to the site you're scraping.

<ParamSection>

## Headers {#headers}

<Param name="headers" type="object" api="setExtraHTTPHeaders" />

Extra HTTP headers sent with every request the page makes. Use them for an `Accept-Language`, an API token the site expects, or any header the site checks.

Headers are sent as you give them: no prefix, no forwarding flag. They also apply to `render: false` fetches.

<template #code>

<!-- example: {"call": "html", "args": ["https://scrapingsandbox.com", {"headers": {"Accept-Language": "fr-FR,fr;q=0.9", "X-Requested-With": "XMLHttpRequest"}}]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const html = await client.html('https://scrapingsandbox.com', {
  headers: {
    'Accept-Language': 'fr-FR,fr;q=0.9',
    'X-Requested-With': 'XMLHttpRequest',
  },
});
console.log(html);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/content' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com",
  "setExtraHTTPHeaders": {
    "Accept-Language": "fr-FR,fr;q=0.9",
    "X-Requested-With": "XMLHttpRequest"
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
        'setExtraHTTPHeaders': {
            'Accept-Language': 'fr-FR,fr;q=0.9',
            'X-Requested-With': 'XMLHttpRequest',
        },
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

## User agent {#user-agent}

<Param name="userAgent" type="string" />

The browser's user agent. By default it's a current desktop Chrome on Windows, or the [device's](/reference/browser#device) user agent when you set one. It also applies to `render: false` fetches.

To see what a user agent string claims, paste it into the [User Agent Parser](https://agenty.com/tools/user-agent-parser).

<template #code>

<!-- example: {"call": "html", "args": ["https://scrapingsandbox.com", {"userAgent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15"}]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const html = await client.html('https://scrapingsandbox.com', {
  userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
});
console.log(html);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/content' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com",
  "userAgent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15"
}'
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/content',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={
        'url': 'https://scrapingsandbox.com',
        'userAgent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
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

## Referer {#referer}

<Param name="referer" type="string" api="goToOptions.referer" />

The `Referer` sent with the page request, as if the visitor came from that page. Some sites show different content to visitors from search engines.

<template #code>

<!-- example: {"call": "html", "args": ["https://scrapingsandbox.com", {"referer": "https://www.google.com/"}]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const html = await client.html('https://scrapingsandbox.com', {
  referer: 'https://www.google.com/',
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
    "referer": "https://www.google.com/"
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
        'goToOptions': {'referer': 'https://www.google.com/'},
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

## Cookies {#cookies}

<Param name="cookies" type="string | object | object[]" />

Cookies set in the browser before the page loads. Pass them in whichever form you have:

- A string, as in a `Cookie` header: `'session=abc123; currency=EUR'`
- An object: `{ session: 'abc123', currency: 'EUR' }`
- A list of cookie objects, with `name`, `value` and optional `domain`, `path`, `url`, `expires` (Unix seconds), `httpOnly`, `secure` and `sameSite` (`Strict`, `Lax`, `None`)

Cookies without a `url` or `domain` are set for the target URL.

To turn a `Cookie` header or a browser export into readable fields, use the [Cookie Parser](https://agenty.com/tools/cookie-parser).

<template #code>

<!-- example: {"call": "html", "args": ["https://scrapingsandbox.com", {"cookies": "session=abc123; currency=EUR"}]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const html = await client.html('https://scrapingsandbox.com', {
  cookies: 'session=abc123; currency=EUR',
});
console.log(html);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/content' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com",
  "cookies": [
    {
      "name": "session",
      "value": "abc123",
      "url": "https://scrapingsandbox.com"
    },
    {
      "name": "currency",
      "value": "EUR",
      "url": "https://scrapingsandbox.com"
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
        'cookies': [
            {
                'name': 'session',
                'value': 'abc123',
                'url': 'https://scrapingsandbox.com',
            },
            {
                'name': 'currency',
                'value': 'EUR',
                'url': 'https://scrapingsandbox.com',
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

## Basic authentication {#auth}

<Param name="auth" type="object" api="authenticate" />

A `username` and `password` for sites behind HTTP basic authentication, such as staging environments. For login forms, set the session cookie with [`cookies`](#cookies) instead.

<template #code>

<!-- example: {"call": "html", "args": ["https://staging.example.com", {"auth": {"username": "admin", "password": "secret"}}]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const html = await client.html('https://staging.example.com', {
  auth: { username: 'admin', password: 'secret' },
});
console.log(html);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/content' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://staging.example.com",
  "authenticate": {
    "username": "admin",
    "password": "secret"
  }
}'
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/content',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={
        'url': 'https://staging.example.com',
        'authenticate': {'username': 'admin', 'password': 'secret'},
    },
)
response.raise_for_status()
print(response.json()['result'])
```

:::

<!-- /example -->

</template>
</ParamSection>
