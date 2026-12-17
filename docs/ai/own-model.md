# Use your own AI model

`extractWith()` extracts structured data with your own model and API key. ScrapingAI loads the page in a real browser and turns it into Markdown. Your model reads the Markdown and returns JSON.

Use it instead of [`extract()`](/reference/extract) when you want to pick the model, keep AI spend on your own provider account, run a local model, or send pages to a provider your company already approved. Your model key stays in your code; only the page request goes to Agenty.

```ts
import Anthropic from '@anthropic-ai/sdk';
import { ScrapingAI, fromAnthropic } from 'scrapingai';

const client = new ScrapingAI();

const { result } = await client.extractWith('https://scrapingsandbox.com', {
  model: fromAnthropic(new Anthropic()),
  prompt: 'The first 5 products',
  fields: { name: 'string', price: 'number' },
});
// [{ name: '...', price: 29.99 }, ...]
```

Each call costs 5 credits for the Markdown, and your provider bills the model call. `extract()` costs 10 credits with the model included.

## Options

`extractWith(url, options)` takes:

| Option | Type | Description |
| --- | --- | --- |
| `model` | `Model` | Required. Your model, from `fromAnthropic()`, `fromOpenAI()` or [your own function](#any-other-model). |
| `prompt` | `string` | What to extract, in plain words. |
| `fields` | `object` | Fields of each item, the same shorthand as [`extract()`](/reference/extract#fields). The result is a list. |
| `schema` | `object` | Your own JSON Schema for the answer, in place of `fields`. |
| `maxTokens` | `number` | Most page tokens sent in one model call. Longer pages are [split](#long-pages). Default `100000`. |
| `concurrency` | `number` | Model calls running at the same time for a split page. Default `3`. |

It also takes the [Markdown options](/reference/formats#markdown) and every [page option](/reference/browser), such as `country`, `waitFor` or `blockAds`.

Give a `prompt`, `fields` or `schema`. With `fields`, the result is a list of items. With `schema`, it's whatever the schema describes. With a prompt alone, the model picks the shape.

The result has `url`, `result`, `chunks` (how many parts the page was split into) and `tokens` (estimated page tokens sent). `truncated: true` means part of the answer or the page was left out; see [Long pages](#long-pages).

## Claude

Install the [Anthropic SDK](https://www.npmjs.com/package/@anthropic-ai/sdk) and pass your client to `fromAnthropic()`. It reads `ANTHROPIC_API_KEY` from the environment.

```bash
npm install @anthropic-ai/sdk
```

```ts
import Anthropic from '@anthropic-ai/sdk';
import { fromAnthropic } from 'scrapingai';

const model = fromAnthropic(new Anthropic(), {
  model: 'claude-opus-5-5', // the default
  maxTokens: 16000,         // most output tokens, the default
});
```

`fromAnthropic()` uses [structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs), so the answer always matches your fields or schema. It also turns on server-side fallbacks: when the model declines a request, the Claude API runs it again on a fallback model in the same call. Amazon Bedrock, Vertex AI and Microsoft Foundry don't support fallbacks, so set `fallbacks: false` there:

```ts
import { AnthropicBedrockMantle } from '@anthropic-ai/bedrock-sdk';

const model = fromAnthropic(new AnthropicBedrockMantle({ awsRegion: 'us-east-1' }), {
  model: 'anthropic.claude-opus-5-5',
  fallbacks: false,
});
```

Pass any other Messages API parameter in `params`, for example a lower effort for simple pages:

```ts
const model = fromAnthropic(new Anthropic(), {
  params: { output_config: { effort: 'low' } },
});
```

## OpenAI and compatible APIs

`fromOpenAI()` works with the [OpenAI SDK](https://www.npmjs.com/package/openai) and any API that follows its Chat Completions format. Point `baseURL` at the provider:

```bash
npm install openai
```

```ts
import OpenAI from 'openai';
import { fromOpenAI } from 'scrapingai';

// OpenAI
const model = fromOpenAI(new OpenAI(), { model: 'your-model' });

// Ollama on your machine
const local = fromOpenAI(
  new OpenAI({ baseURL: 'http://localhost:11434/v1', apiKey: 'ollama' }),
  { model: 'llama3.1' }
);
```

| Provider | `baseURL` |
| --- | --- |
| Gemini | `https://generativelanguage.googleapis.com/v1beta/openai/` |
| OpenRouter | `https://openrouter.ai/api/v1` |
| Groq | `https://api.groq.com/openai/v1` |
| Ollama | `http://localhost:11434/v1` |
| vLLM | your server, e.g. `http://localhost:8000/v1` |

`fromOpenAI()` asks for a strict JSON Schema answer. If your provider or model only supports JSON mode, set `responseFormat: 'json_object'`: the model is still asked for JSON, but the schema isn't enforced. Other Chat Completions parameters go in `params`.

## Any other model

A model is a function that takes a request and returns the answer, as JSON text or as a parsed value. Use it for any SDK that `fromAnthropic()` and `fromOpenAI()` don't cover:

```ts
import type { Model } from 'scrapingai';

const model: Model = async ({ system, prompt, schema, schemaName }) => {
  // Call your model with these and return its JSON answer
};
```

| Field | Description |
| --- | --- |
| `system` | Instructions for the model: extract from the page, answer with JSON only. |
| `prompt` | Your prompt and fields, the page URL, and the page Markdown inside `<page>` tags. |
| `schema` | JSON Schema of the answer. Missing when you gave only a `prompt`. |
| `schemaName` | `results` for a list, `answer` otherwise, for APIs that name schemas. |

ScrapingAI parses a text answer for you. It strips code fences and, when a long list was cut off, keeps every complete item and sets `truncated: true`.

With the [Vercel AI SDK](https://ai-sdk.dev), any of its providers works through `generateObject`:

```ts
import { generateObject, jsonSchema } from 'ai';
import { openai } from '@ai-sdk/openai';
import type { Model } from 'scrapingai';

const model: Model = async ({ system, prompt, schema }) => {
  const { object } = await generateObject({
    model: openai('your-model'),
    system,
    prompt,
    schema: jsonSchema(schema ?? { type: 'object' }),
  });
  return object;
};
```

## Your own schema

Pass a JSON Schema in `schema` for nested data or a single object instead of a list. With Zod 4, convert yours with `z.toJSONSchema()` and parse the result for typed output:

```ts
import { z } from 'zod';

const Page = z.object({
  title: z.string(),
  products: z.array(z.object({ name: z.string(), price: z.number() })),
});

const { result } = await client.extractWith('https://scrapingsandbox.com', {
  model,
  prompt: 'The page title and every product',
  schema: z.toJSONSchema(Page),
});
const page = Page.parse(result);
```

Structured outputs on Claude and OpenAI need `additionalProperties: false` on each object. `fields` sets it for you; `z.toJSONSchema()` sets it on `z.object()` by default.

## Long pages

ScrapingAI splits a page longer than `maxTokens` (default 100,000) at headings, then at paragraphs.

- With `fields`, each part goes to the model, up to `concurrency` at a time, and the lists are merged with duplicate items removed.
- With `schema` or a prompt alone, the answer needs the whole page at once, so only the first part is sent and the result has `truncated: true`. Raise `maxTokens` if your model's context window allows it.

You can also cut the page down before it reaches the model, which saves tokens on any page. `ignoreTags` drops more of the page, and `waitFor` makes sure the content you want has loaded:

```ts
await client.extractWith('https://scrapingsandbox.com', {
  model,
  fields: { name: 'string', price: 'number', rating: 'number' },
  ignoreTags: ['nav', 'footer', 'header', 'aside', 'form', 'img'],
  waitFor: '.product-card',
});
```

To use the same helpers in your own pipeline, `chunkMarkdown(markdown, { maxTokens })`, `estimateTokens(text)`, `parseJson(text)` and `fieldsToJsonSchema(fields)` are exported too.

## Related

- [Agent tools](/ai/agent-tools): let your model call ScrapingAI itself, in a tool loop.
- [Documents for RAG](/ai/documents): load pages as chunks for embeddings.
- [Extract data with AI](/reference/extract): the same extraction with Agenty's model, in one request.
