# Errors and retries

A failed request throws a `ScrapingAIError`. It has the HTTP `status`, the API `path`, the parsed response `body` and a readable `message`.

```js
import { ScrapingAI, ScrapingAIError } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

try {
  await client.scrape('https://scrapingsandbox.com', { title: 'h1' });
} catch (err) {
  if (!(err instanceof ScrapingAIError)) throw err;

  if (err.isAuthError) console.error('Check your API key');
  else if (err.isOutOfCredits) console.error('Upgrade at https://cloud.agenty.com/billings');
  else if (err.isRateLimited) console.error('Slow down');
  else console.error(err.status, err.message);
}
```

## Status codes

| Status | Meaning | Retried by the SDK |
| --- | --- | --- |
| `400` | Invalid parameters, or the browser couldn't load the page: a navigation timeout, a selector that never appeared, or a network error. `message` names the field or the error. | No |
| `401` | Missing or invalid API key, or the account isn't active | No |
| `402` | Your plan's credits are used up | No |
| `429` | Too many requests per minute for your plan | Yes |
| `5xx` | API error, or the browser needed for `proxy` or `intercept` is briefly unavailable | Yes |
| `0` | Network error or [client timeout](/guide/client#timeout), no response | Yes |

Failed requests never cost credits.

## The target page's status

A 404 or 500 from the site you're scraping is not an API error. The API renders the page and returns it, and [`page()`](/reference/formats#page) gives you its status:

```js
const { status, html } = await client.page('https://scrapingsandbox.com/product/9999');
if (status === 404) console.log('Product removed');
```

## Timeouts

There are two separate limits:

- The [`timeout` page option](/reference/browser#timeout) is how long the browser waits for the page to load, up to 60 s. Exceeding it fails the request with `400`.
- The [client `timeout`](/guide/client#timeout) is how long the SDK waits for the API's answer, 120 s by default.

Waiting for a selector that never appears also fails with `400` after 30 s. Check the selector in your browser's DevTools first.
