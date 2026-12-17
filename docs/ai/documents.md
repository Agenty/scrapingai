# Documents for RAG

`client.documents(urls)` loads pages as Markdown and splits them into chunks for embeddings and retrieval. Each chunk has the shape of a LangChain document, so it goes straight into a vector store.

```ts
import { ScrapingAI } from 'scrapingai';

const client = new ScrapingAI();

const docs = await client.documents([
  'https://scrapingsandbox.com',
  'https://scrapingsandbox.com/data-table',
]);
// [{ pageContent: '## ...', metadata: { source: 'https://scrapingsandbox.com', chunk: 1, chunks: 4 } }, ...]
```

Chunks are split at headings first, then at paragraphs, so a section stays together when it fits. Each page costs 5 credits.

## Options

| Option | Type | Description |
| --- | --- | --- |
| `chunkTokens` | `number` | Most tokens in one chunk. Default `1000`. |
| `concurrency` | `number` | Pages loaded at the same time. Default `3`. |

It also takes the [Markdown options](/reference/formats#markdown) and every [page option](/reference/browser), such as `country` or `waitFor`.

## LangChain

Wrap each chunk in a `Document` and add it to any vector store:

```ts
import { Document } from '@langchain/core/documents';

const docs = await client.documents(urls);
await vectorStore.addDocuments(docs.map((doc) => new Document(doc)));
```

## LlamaIndex

```ts
import { Document } from 'llamaindex';

const docs = (await client.documents(urls)).map(
  (doc) => new Document({ text: doc.pageContent, metadata: doc.metadata })
);
```

## A whole site

Read the URLs from the sitemap, then load them. Filter the list first, since each page costs credits:

```ts
const { links } = await client.sitemap('https://example.com');
const docs = await client.documents(links.filter((url) => url.includes('/blog/')).slice(0, 50));
```

To split Markdown you already have, use `chunkMarkdown(markdown, { maxTokens })`.
