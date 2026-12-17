---
pageClass: reference-page
aside: false
---

# Client options

Options for `new ScrapingAI(apiKey, options)` or `new ScrapingAI(options)`. They apply to every request the client sends.

<ParamSection>

## API key {#api-key}

<Param name="apiKey" type="string" default="AGENTY_API_KEY" />

Your Agenty API key. Pass it as the first argument or as `apiKey`. Without either, the client reads the `AGENTY_API_KEY` environment variable and throws if that's empty too.

<template #code>

```js
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');
// or
const fromOptions = new ScrapingAI({ apiKey: process.env.AGENTY_API_KEY });
```

</template>
</ParamSection>

<ParamSection>

## Retries {#retries}

<Param name="retries" type="number" default="2" />

How many times to retry a request that fails with 429 (rate limited), a 5xx error or a network error. Waits double after each attempt, from about 0.5 s up to 8 s, and a `Retry-After` header from the API sets the wait instead. 400, 401 and 402 errors are never retried. Set `0` to turn retries off.

Failed requests don't cost credits, so retries are free.

<template #code>

```js
const client = new ScrapingAI('YOUR-API-KEY', { retries: 4 });
```

</template>
</ParamSection>

<ParamSection>

## Timeout {#timeout}

<Param name="timeout" type="number" default="120000" />

How long the client waits for each attempt, in milliseconds, before it gives up with a `ScrapingAIError` of status `0`. This is the client's own limit. The browser's navigation timeout is the separate [`timeout` page option](/reference/browser#timeout).

<template #code>

```js
const client = new ScrapingAI('YOUR-API-KEY', { timeout: 60_000 });
```

</template>
</ParamSection>

<ParamSection>

## Credit reporting {#on-response}

<Param name="onResponse" type="function" />

Called after every successful response with the API path, the credits the request cost, the credits left on your plan, and the time it took. The most recent credit numbers are also in `client.credits`.

<template #code>

```js
const client = new ScrapingAI('YOUR-API-KEY', {
  onResponse: ({ path, credits, durationMs }) => {
    console.log(path, credits?.charged, credits?.remaining, durationMs);
  },
});

await client.markdown('https://scrapingsandbox.com');
console.log(client.credits);
// { charged: 5, used: 105, limit: 1000, remaining: 895 }
```

</template>
</ParamSection>

<ParamSection>

## Base URL {#base-url}

<Param name="baseUrl" type="string" default="https://api.agenty.ai" />

The API host. Change it only to route requests through your own gateway or proxy.

<template #code>

```js
const client = new ScrapingAI('YOUR-API-KEY', {
  baseUrl: 'https://scraping-gateway.internal.example.com',
});
```

</template>
</ParamSection>

<ParamSection>

## Custom fetch {#fetch}

<Param name="fetch" type="function" default="globalThis.fetch" />

Any `fetch`-compatible function. Use it to add logging, to route through an HTTP agent, or to mock the API in your tests.

<template #code>

```js
import { fetch, Agent } from 'undici';

const dispatcher = new Agent({ connections: 20 });

const client = new ScrapingAI('YOUR-API-KEY', {
  fetch: (url, init) => fetch(url, { ...init, dispatcher }),
});
```

</template>
</ParamSection>
