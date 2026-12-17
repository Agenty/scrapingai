# Agent tools

`scrapingTools()` turns ScrapingAI into tools for your own agent. Your model decides when to read a page, follow links or take a screenshot. The tools run on Agenty with your ScrapingAI key, and your model runs on your own provider account.

```ts
import { ScrapingAI, scrapingTools, toAnthropicTools, toOpenAITools, runTool } from 'scrapingai';

const tools = scrapingTools(new ScrapingAI());

toAnthropicTools(tools); // for the Claude Messages API
toOpenAITools(tools);    // for OpenAI Chat Completions
await runTool(tools, name, input); // runs a call your model made
```

If your agent runs in an app that supports MCP, such as Claude, Cursor or VS Code, use the [MCP server](/ai/mcp) instead. It has the same tools and needs no code.

## Tools

| Tool | What it does | Credits |
| --- | --- | --- |
| `get_page_markdown` | Loads a page in a browser and returns its main content as Markdown. | 5 |
| `scrape_page` | Extracts values with CSS selectors, e.g. `{ "title": "h1", "prices": ".price[]" }`. | 5 |
| `extract_links` | Lists the links on a page with their anchor text. | 5 |
| `capture_screenshot` | Takes a screenshot and returns a public URL of the image. | 5 |
| `get_sitemap_urls` | Lists the page URLs in a site's sitemap. | 1 |
| `extract_data` | Extracts JSON with Agenty's AI from a prompt. Not included by default. | 10 |

Every page tool takes an optional `country`, a two-letter code, to load the page through a proxy in that country.

## Options

| Option | Type | Description |
| --- | --- | --- |
| `tools` | `string[]` | Tools to include. Default: all except `extract_data`. |
| `maxTokens` | `number` | Most tokens of page text one call returns. The rest is cut, with a note telling the model it was cut. Default `25000`. |

```ts
const tools = scrapingTools(client, {
  tools: ['get_page_markdown', 'extract_links'],
  maxTokens: 10000,
});
```

## Running a tool call

`runTool(tools, name, input)` runs the tool your model asked for and returns `{ content, isError }`. `content` is text: the page Markdown, or JSON for structured results. It never throws. When a page fails to load or the input is wrong, `isError` is `true` and `content` holds the error message, so you can send it back and let the model try something else.

`input` can be an object, as Claude sends it, or a JSON string, as OpenAI sends it.

## Claude

A tool loop with the [Anthropic SDK](https://www.npmjs.com/package/@anthropic-ai/sdk): send the tools, run each tool call, send the results back, and stop when Claude answers without calling a tool.

```ts
import Anthropic from '@anthropic-ai/sdk';
import { ScrapingAI, scrapingTools, toAnthropicTools, runTool } from 'scrapingai';

const anthropic = new Anthropic();
const tools = scrapingTools(new ScrapingAI());

const messages: Anthropic.Beta.BetaMessageParam[] = [
  { role: 'user', content: 'What are the three cheapest products on https://scrapingsandbox.com?' },
];

while (true) {
  const response = await anthropic.beta.messages.create({
    model: 'claude-opus-5-5',
    max_tokens: 16000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    tools: toAnthropicTools(tools),
    messages,
  });
  messages.push({ role: 'assistant', content: response.content });

  if (response.stop_reason !== 'tool_use') {
    for (const block of response.content) if (block.type === 'text') console.log(block.text);
    break;
  }

  // Run every tool call, then send all results back in one message
  const results: Anthropic.Beta.BetaToolResultBlockParam[] = [];
  for (const block of response.content) {
    if (block.type !== 'tool_use') continue;
    const { content, isError } = await runTool(tools, block.name, block.input);
    results.push({ type: 'tool_result', tool_use_id: block.id, content, is_error: isError });
  }
  messages.push({ role: 'user', content: results });
}
```

`fallbacks: 'default'` lets the Claude API rerun a declined request on a fallback model. Leave it and the `betas` line out on Amazon Bedrock, Vertex AI and Microsoft Foundry.

## OpenAI and compatible APIs

The same loop with the [OpenAI SDK](https://www.npmjs.com/package/openai). It works with any provider that supports Chat Completions tool calling; set `baseURL` as shown in [Use your own model](/ai/own-model#openai-and-compatible-apis).

```ts
import OpenAI from 'openai';
import { ScrapingAI, scrapingTools, toOpenAITools, runTool } from 'scrapingai';

const openai = new OpenAI();
const tools = scrapingTools(new ScrapingAI());

const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
  { role: 'user', content: 'What are the three cheapest products on https://scrapingsandbox.com?' },
];

while (true) {
  const completion = await openai.chat.completions.create({
    model: 'your-model',
    tools: toOpenAITools(tools),
    messages,
  });
  const message = completion.choices[0].message;
  messages.push(message);

  if (!message.tool_calls?.length) {
    console.log(message.content);
    break;
  }

  for (const call of message.tool_calls) {
    if (call.type !== 'function') continue;
    const { content } = await runTool(tools, call.function.name, call.function.arguments);
    messages.push({ role: 'tool', tool_call_id: call.id, content });
  }
}
```

## Vercel AI SDK

Wrap each tool with `tool()` and `jsonSchema()`, and the [AI SDK](https://ai-sdk.dev) runs the loop for you with any of its providers:

```ts
import { generateText, jsonSchema, stepCountIs, tool } from 'ai';
import { openai } from '@ai-sdk/openai';
import { ScrapingAI, scrapingTools } from 'scrapingai';

const tools = Object.fromEntries(
  scrapingTools(new ScrapingAI()).map((t) => [
    t.name,
    tool({ description: t.description, inputSchema: jsonSchema(t.inputSchema), execute: t.execute }),
  ])
);

const { text } = await generateText({
  model: openai('your-model'),
  tools,
  stopWhen: stepCountIs(10),
  prompt: 'What are the three cheapest products on https://scrapingsandbox.com?',
});
```

## Keeping costs in check

Every tool call is a ScrapingAI request, and every page your model reads adds tokens on your provider bill.

- Lower `maxTokens` when your agent only needs the top of each page.
- Leave out tools your agent doesn't need, so the model can't call them.
- Cap the number of loop turns. The AI SDK example stops after 10 steps; add a counter to the manual loops.
- Read [`client.credits`](/guide/credits) after a run to see what it cost.

## Related

- [MCP server](/ai/mcp): the same tools in Claude, Cursor, VS Code and other MCP apps.
- [Use your own model](/ai/own-model): one-call extraction when you know what data you want.
