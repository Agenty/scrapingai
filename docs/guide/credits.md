# Credits

Each successful request costs credits from your plan. Failed requests, any response that isn't 2xx, are free.

New accounts get 1,000 free credits for a 7-day trial, no credit card needed: [sign up](https://cloud.agenty.com/signup). See [pricing](https://agenty.com/pricing) for plans.

| Request | Credits |
| --- | --- |
| `html`, `page`, `text`, `scrape` with `render: false` | 1 |
| `scrape`, `text` or `links` on [inline HTML](/reference/formats#inline-html) | 1 |
| `html`, `page`, `text`, `scrape` with JavaScript rendering (default) | 5 |
| `markdown`, `screenshot`, `pdf`, `links` | 5 |
| `extract` (browser + AI) | 10 |
| `redirects`, `sitemap`, `parse` | 1 |
| `emails` | 1 per URL |
| `proxy` or `country` | No extra cost |

A request with a proxy always loads the page in a browser, so `scrape(url, rules, { render: false, proxy: true })` costs 5 credits rather than 1.

## Check what a request cost

The API reports credits in these response headers, and the SDK reads them for you:

| Header | SDK field | Meaning |
| --- | --- | --- |
| `X-Credits-Charged` | `credits.charged` | Credits this request cost |
| `X-Credits-Used` | `credits.used` | Credits used this billing period |
| `X-Credits-Limit` | `credits.limit` | Credits in your plan |
| `X-Credits-Remaining` | `credits.remaining` | Credits left |

```js
await client.scrape('https://scrapingsandbox.com', { title: 'h1' }, { render: false });
console.log(client.credits);
// { charged: 1, used: 1206, limit: 100000, remaining: 98794 }
```

To log every request, pass [`onResponse`](/guide/client#on-response) to the client.

## Spend fewer credits

- Try `render: false` first. Most server-rendered pages come back the same without a browser, for 1 credit instead of 5.
- Use [`scrape`](/reference/scrape) with selectors instead of `extract` when the page layout is stable. AI extraction costs twice as much.
- Parse HTML you already have by passing [`{ html }`](/reference/formats#inline-html) instead of a URL.

When your plan's credits run out, requests fail with status `402` until you [upgrade](https://cloud.agenty.com/billings) or the period renews.
