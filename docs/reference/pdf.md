---
pageClass: reference-page
aside: false
---

# PDF

`pdf(target, options)` renders a page to PDF and returns the bytes as a `Uint8Array`. It takes all the [page options](/reference/browser), and `{ html }` to turn your own templates into invoices, reports and tickets.

::: tip Try it without code
[Bulk URL to PDF](https://agenty.com/tools/bulk-url-to-pdf) converts a list of pages to PDF in your browser.
:::

<ParamSection>

## Paper format {#format}

<Param name="format" type="string" default="Letter" api="options.format" />

`Letter`, `Legal`, `Tabloid`, `Ledger`, or `A0` to `A6`. For a custom size, set `width` and `height` instead, in pixels.

<template #code>

<!-- example: {"call": "pdf", "args": ["https://scrapingsandbox.com/product/1", {"format": "A4"}]} -->

::: code-group

```js [Node.js]
import { writeFile } from 'node:fs/promises';
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const pdf = await client.pdf('https://scrapingsandbox.com/product/1', {
  format: 'A4',
});
await writeFile('page.pdf', pdf);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/pdf' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com/product/1",
  "options": {
    "format": "A4"
  }
}' \
  --output page.pdf
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/pdf',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={
        'url': 'https://scrapingsandbox.com/product/1',
        'options': {'format': 'A4'},
    },
)
response.raise_for_status()
with open('page.pdf', 'wb') as f:
    f.write(response.content)
```

:::

<!-- /example -->

</template>
</ParamSection>

<ParamSection>

## Layout {#layout}

<Param name="landscape" type="boolean" default="false" api="options.landscape" />

Turns the page sideways. Related layout options:

| Option | Type | Description |
| --- | --- | --- |
| `margin` | object | `top`, `right`, `bottom`, `left` with units, such as `'1cm'` |
| `scale` | number | Zoom, 0.1 to 2 |
| `pageRanges` | string | Pages to keep, such as `'1-3, 5'` |
| `preferCSSPageSize` | boolean | Use the page's CSS `@page` size over `format` |

<template #code>

<!-- example: {"call": "pdf", "args": ["https://scrapingsandbox.com/data-table", {"format": "A4", "landscape": true, "margin": {"top": "1cm", "bottom": "1cm", "left": "1cm", "right": "1cm"}}]} -->

::: code-group

```js [Node.js]
import { writeFile } from 'node:fs/promises';
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const pdf = await client.pdf('https://scrapingsandbox.com/data-table', {
  format: 'A4',
  landscape: true,
  margin: { top: '1cm', bottom: '1cm', left: '1cm', right: '1cm' },
});
await writeFile('page.pdf', pdf);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/pdf' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com/data-table",
  "options": {
    "format": "A4",
    "landscape": true,
    "margin": {
      "top": "1cm",
      "bottom": "1cm",
      "left": "1cm",
      "right": "1cm"
    }
  }
}' \
  --output page.pdf
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/pdf',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={
        'url': 'https://scrapingsandbox.com/data-table',
        'options': {
            'format': 'A4',
            'landscape': True,
            'margin': {
                'top': '1cm',
                'bottom': '1cm',
                'left': '1cm',
                'right': '1cm',
            },
        },
    },
)
response.raise_for_status()
with open('page.pdf', 'wb') as f:
    f.write(response.content)
```

:::

<!-- /example -->

</template>
</ParamSection>

<ParamSection>

## Backgrounds and media {#media}

<Param name="printBackground" type="boolean" default="false" api="options.printBackground" />

Browsers leave out background colors and images when printing. Set `printBackground: true` to keep them.

`media: 'screen'` renders with the page's screen styles instead of its print stylesheet, so the PDF looks like the page in a browser. REST API: `emulateMedia`.

<template #code>

<!-- example: {"call": "pdf", "args": ["https://scrapingsandbox.com", {"printBackground": true, "media": "screen"}]} -->

::: code-group

```js [Node.js]
import { writeFile } from 'node:fs/promises';
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const pdf = await client.pdf('https://scrapingsandbox.com', {
  printBackground: true,
  media: 'screen',
});
await writeFile('page.pdf', pdf);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/pdf' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com",
  "options": {
    "printBackground": true
  },
  "emulateMedia": "screen"
}' \
  --output page.pdf
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/pdf',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={
        'url': 'https://scrapingsandbox.com',
        'options': {'printBackground': True},
        'emulateMedia': 'screen',
    },
)
response.raise_for_status()
with open('page.pdf', 'wb') as f:
    f.write(response.content)
```

:::

<!-- /example -->

</template>
</ParamSection>

<ParamSection>

## Header and footer {#header-footer}

<Param name="displayHeaderFooter" type="boolean" default="false" api="options.displayHeaderFooter" />

Adds a header and footer to every page from `headerTemplate` and `footerTemplate`, HTML strings that can use these classes for values: `pageNumber`, `totalPages`, `date`, `title` and `url`. Leave room for them with `margin`.

<template #code>

<!-- example: {"call": "pdf", "args": ["https://scrapingsandbox.com", {"displayHeaderFooter": true, "headerTemplate": "<span style='font-size:9px' class='title'></span>", "footerTemplate": "<span style='font-size:9px'>Page <span class='pageNumber'></span> of <span class='totalPages'></span></span>", "margin": {"top": "2cm", "bottom": "2cm"}}]} -->

::: code-group

```js [Node.js]
import { writeFile } from 'node:fs/promises';
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const pdf = await client.pdf('https://scrapingsandbox.com', {
  displayHeaderFooter: true,
  headerTemplate: '<span style=\'font-size:9px\' class=\'title\'></span>',
  footerTemplate: '<span style=\'font-size:9px\'>Page <span class=\'pageNumber\'></span> of <span class=\'totalPages\'></span></span>',
  margin: { top: '2cm', bottom: '2cm' },
});
await writeFile('page.pdf', pdf);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/pdf' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "url": "https://scrapingsandbox.com",
  "options": {
    "margin": {
      "top": "2cm",
      "bottom": "2cm"
    },
    "displayHeaderFooter": true,
    "headerTemplate": "<span style='\''font-size:9px'\'' class='\''title'\''></span>",
    "footerTemplate": "<span style='\''font-size:9px'\''>Page <span class='\''pageNumber'\''></span> of <span class='\''totalPages'\''></span></span>"
  }
}' \
  --output page.pdf
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/pdf',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={
        'url': 'https://scrapingsandbox.com',
        'options': {
            'margin': {'top': '2cm', 'bottom': '2cm'},
            'displayHeaderFooter': True,
            'headerTemplate': '<span style=\'font-size:9px\' class=\'title\'></span>',
            'footerTemplate': '<span style=\'font-size:9px\'>Page <span class=\'pageNumber\'></span> of <span class=\'totalPages\'></span></span>',
        },
    },
)
response.raise_for_status()
with open('page.pdf', 'wb') as f:
    f.write(response.content)
```

:::

<!-- /example -->

</template>
</ParamSection>

<ParamSection>

## HTML to PDF {#html-to-pdf}

Pass `{ html }` to render your own markup. Styles, web fonts and images in the HTML load as on any page.

<template #code>

<!-- example: {"call": "pdf", "args": [{"html": "<h1>Invoice #1024</h1><p>Total: $49.00</p>"}, {"format": "A4", "printBackground": true}]} -->

::: code-group

```js [Node.js]
import { writeFile } from 'node:fs/promises';
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const pdf = await client.pdf({
  html: '<h1>Invoice #1024</h1><p>Total: $49.00</p>',
}, {
  format: 'A4',
  printBackground: true,
});
await writeFile('page.pdf', pdf);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/pdf' \
  -H 'Authorization: Bearer YOUR-API-KEY' \
  -H 'Content-Type: application/json' \
  -d '{
  "html": "<h1>Invoice #1024</h1><p>Total: $49.00</p>",
  "options": {
    "format": "A4",
    "printBackground": true
  }
}' \
  --output page.pdf
```

```python [Python]
import requests

response = requests.post(
    'https://api.agenty.ai/v1/pdf',
    headers={'Authorization': 'Bearer YOUR-API-KEY'},
    json={
        'html': '<h1>Invoice #1024</h1><p>Total: $49.00</p>',
        'options': {'format': 'A4', 'printBackground': True},
    },
)
response.raise_for_status()
with open('page.pdf', 'wb') as f:
    f.write(response.content)
```

:::

<!-- /example -->

</template>
</ParamSection>

<ParamSection>

## Hosted URL {#hosted}

<Param name="hosted" type="boolean" default="false" api="responseType: 'url'" />

Stores the PDF and returns `{ url }`, a public link, instead of the bytes. Needs a URL target.

<template #code>

<!-- example: {"call": "pdf", "args": ["https://scrapingsandbox.com", {"hosted": true}]} -->

::: code-group

```js [Node.js]
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI('YOUR-API-KEY');

const { url } = await client.pdf('https://scrapingsandbox.com', {
  hosted: true,
});
console.log(url);
```

```bash [cURL]
curl -X POST 'https://api.agenty.ai/v1/pdf' \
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
    'https://api.agenty.ai/v1/pdf',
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
