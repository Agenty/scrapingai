import { describe, expect, it, vi } from 'vitest';
import {
  ScrapingAI,
  chunkMarkdown,
  fieldsToJsonSchema,
  fromAnthropic,
  fromOpenAI,
  parseJson,
  runTool,
  scrapingTools,
  toAnthropicTools,
  toOpenAITools,
  type ModelRequest,
} from '../src';

type Call = { url: string; body: any };

/** A client whose API answers every request from `respond` */
const mockClient = (respond: (call: Call) => unknown) => {
  const calls: Call[] = [];
  const fetch = vi.fn(async (url: string, init: RequestInit) => {
    const call = { url, body: JSON.parse(String(init.body)) };
    calls.push(call);
    return new Response(JSON.stringify(respond(call)), { headers: { 'Content-Type': 'application/json' } });
  });
  return { client: new ScrapingAI('test-key', { fetch: fetch as any, retries: 1 }), calls };
};

const page = (markdown: string) => mockClient(() => ({ result: markdown }));

describe('parseJson', () => {
  it('reads JSON inside code fences', () => {
    expect(parseJson('```json\n{"a":1}\n```')).toEqual({ value: { a: 1 }, truncated: false });
  });

  it('keeps the complete items of a cut-off list', () => {
    const { value, truncated } = parseJson('{"results":[{"a":1},{"a":2},{"a":');
    expect(value).toEqual({ results: [{ a: 1 }, { a: 2 }] });
    expect(truncated).toBe(true);
  });

  it('throws on prose', () => {
    expect(() => parseJson('Sorry, no data')).toThrow(/did not answer with JSON/);
  });
});

describe('chunkMarkdown', () => {
  it('keeps a short page whole', () => {
    expect(chunkMarkdown('# A\n\ntext', { maxTokens: 100 })).toEqual(['# A\n\ntext']);
  });

  it('splits at headings and stays under the limit', () => {
    const md = Array.from({ length: 6 }, (_, i) => `## Section ${i}\n\n${'word '.repeat(30)}`).join('\n\n');
    const chunks = chunkMarkdown(md, { maxTokens: 50 });
    expect(chunks.length).toBeGreaterThan(1);
    for (const c of chunks) expect(c.length).toBeLessThanOrEqual(200);
    expect(chunks[1].startsWith('## Section')).toBe(true);
  });

  it('cuts a block longer than the limit', () => {
    expect(chunkMarkdown('x'.repeat(1000), { maxTokens: 100 })).toHaveLength(3);
  });
});

describe('fieldsToJsonSchema', () => {
  it('builds a strict list schema from the fields shorthand', () => {
    expect(fieldsToJsonSchema({ name: 'string', price: 'number', note: 'Any discount' })).toEqual({
      type: 'object',
      properties: {
        results: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              price: { type: 'number' },
              note: { type: 'string', description: 'Any discount' },
            },
            required: ['name', 'price', 'note'],
            additionalProperties: false,
          },
        },
      },
      required: ['results'],
      additionalProperties: false,
    });
  });
});

describe('extractWith', () => {
  it('sends the page Markdown, task and schema to the model', async () => {
    const { client, calls } = page('# Shop\n\nWidget $5');
    const model = vi.fn(async (_: ModelRequest) => '{"results":[{"name":"Widget","price":5}]}');
    const res = await client.extractWith('https://example.com', {
      model,
      prompt: 'Products',
      fields: { name: 'string', price: 'number' },
      country: 'us',
    });

    expect(calls[0].url).toBe('https://api.agenty.ai/v1/markdown');
    expect(calls[0].body.proxy).toBeTruthy();
    const req = model.mock.calls[0][0];
    expect(req.prompt).toContain('Products');
    expect(req.prompt).toContain('name, price');
    expect(req.prompt).toContain('Page URL: https://example.com');
    expect(req.prompt).toContain('Widget $5');
    expect(req.schemaName).toBe('results');
    expect(req.schema).toEqual(fieldsToJsonSchema({ name: 'string', price: 'number' }));
    expect(res).toEqual({ url: 'https://example.com', result: [{ name: 'Widget', price: 5 }], chunks: 1, tokens: 5 });
  });

  it('splits a long page and merges the lists without duplicates', async () => {
    const { client } = page(`## A\n\n${'a'.repeat(300)}\n\n## B\n\n${'b'.repeat(300)}`);
    const answers = [{ results: [{ n: 1 }, { n: 2 }] }, { results: [{ n: 2 }, { n: 3 }] }];
    const model = vi.fn(async (_: ModelRequest) => answers.shift());
    const res = await client.extractWith('https://example.com', { model, fields: { n: 'number' }, maxTokens: 100 });

    expect(model).toHaveBeenCalledTimes(2);
    expect(model.mock.calls[0][0].prompt).toContain('<page (part 1 of 2)>');
    expect(res.result).toEqual([{ n: 1 }, { n: 2 }, { n: 3 }]);
    expect(res.chunks).toBe(2);
  });

  it('sends only the first part for a non-list answer and says so', async () => {
    const { client } = page(`${'a'.repeat(500)}\n\n${'b'.repeat(500)}`);
    const model = vi.fn(async (_: ModelRequest) => '{"title":"A"}');
    const res = await client.extractWith('https://example.com', { model, prompt: 'The title', maxTokens: 150 });

    expect(model).toHaveBeenCalledTimes(1);
    expect(model.mock.calls[0][0].schema).toBeUndefined();
    expect(res).toMatchObject({ result: { title: 'A' }, truncated: true, chunks: 1 });
  });

  it('passes a custom schema through', async () => {
    const { client } = page('Title');
    const schema = { type: 'object', properties: { title: { type: 'string' } } };
    const model = vi.fn(async (_: ModelRequest) => ({ title: 'Title' }));
    const res = await client.extractWith('https://example.com', {
      model,
      schema: { $schema: 'https://json-schema.org/draft/2020-12/schema', ...schema },
    });
    expect(model.mock.calls[0][0]).toMatchObject({ schema, schemaName: 'answer' });
    expect(model.mock.calls[0][0].schema).not.toHaveProperty('$schema');
    expect(res.result).toEqual({ title: 'Title' });
  });

  it('checks its options', async () => {
    const { client } = page('x');
    const model = async () => '{}';
    await expect(client.extractWith('https://e.com', { model } as any)).rejects.toThrow(/prompt, fields or schema/);
    await expect(client.extractWith('https://e.com', { prompt: 'x' } as any)).rejects.toThrow(/needs a model/);
    await expect(
      client.extractWith('https://e.com', { model, fields: { a: 'string' }, schema: {} })
    ).rejects.toThrow(/not both/);
  });
});

describe('fromAnthropic', () => {
  const request: ModelRequest = { system: 'sys', prompt: 'page', schema: { type: 'object' }, schemaName: 'answer' };
  const reply = (extra = {}) => ({ stop_reason: 'end_turn', content: [{ type: 'text', text: '{"a":1}' }], ...extra });

  it('asks for structured output with fallbacks on the Claude API', async () => {
    const create = vi.fn(async () => reply());
    const client = { messages: { create: vi.fn() }, beta: { messages: { create } } };
    const answer = await fromAnthropic(client, { params: { output_config: { effort: 'low' } } })(request);

    expect(answer).toBe('{"a":1}');
    expect(create).toHaveBeenCalledWith({
      model: 'claude-opus-5-5',
      max_tokens: 16_000,
      system: 'sys',
      messages: [{ role: 'user', content: 'page' }],
      output_config: { effort: 'low', format: { type: 'json_schema', schema: { type: 'object' } } },
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
    });
  });

  it('uses messages.create when fallbacks are off', async () => {
    const create = vi.fn(async () => reply());
    await fromAnthropic({ messages: { create } }, { fallbacks: false, model: 'claude-haiku-5-5' })({
      ...request,
      schema: undefined,
    });
    expect(create).toHaveBeenCalledWith(expect.not.objectContaining({ output_config: expect.anything() }));
    expect((create.mock.calls[0] as any)[0].model).toBe('claude-haiku-5-5');
  });

  it('throws when the model declines', async () => {
    const create = vi.fn(async () => reply({ stop_reason: 'refusal', stop_details: { explanation: 'policy' } }));
    await expect(fromAnthropic({ messages: { create } }, { fallbacks: false })(request)).rejects.toThrow(/policy/);
  });
});

describe('fromOpenAI', () => {
  const completion = (message: object) => ({ choices: [{ message }] });

  it('asks for a strict JSON schema', async () => {
    const create = vi.fn(async () => completion({ content: '{"a":1}' }));
    const answer = await fromOpenAI({ chat: { completions: { create } } }, { model: 'm' })({
      system: 'sys',
      prompt: 'page',
      schema: { type: 'object' },
      schemaName: 'results',
    });
    expect(answer).toBe('{"a":1}');
    expect((create.mock.calls[0] as any)[0]).toMatchObject({
      model: 'm',
      messages: [
        { role: 'system', content: 'sys' },
        { role: 'user', content: 'page' },
      ],
      response_format: { type: 'json_schema', json_schema: { name: 'results', schema: { type: 'object' }, strict: true } },
    });
  });

  it('falls back to JSON mode without a schema, and reports refusals', async () => {
    const create = vi.fn(async () => completion({ content: null, refusal: 'no' }));
    const model = fromOpenAI({ chat: { completions: { create } } }, { model: 'm' });
    await expect(model({ system: 's', prompt: 'p', schemaName: 'answer' })).rejects.toThrow(/declined/);
    expect((create.mock.calls[0] as any)[0].response_format).toEqual({ type: 'json_object' });
    expect(() => fromOpenAI({ chat: { completions: { create } } }, {} as any)).toThrow(/model name/);
  });
});

describe('scrapingTools', () => {
  it('leaves out extract_data unless asked', () => {
    const { client } = page('');
    expect(scrapingTools(client).map((t) => t.name)).toEqual([
      'get_page_markdown',
      'scrape_page',
      'extract_links',
      'capture_screenshot',
      'get_sitemap_urls',
    ]);
    expect(scrapingTools(client, { tools: ['extract_data'] }).map((t) => t.name)).toEqual(['extract_data']);
  });

  it('converts to Claude and OpenAI tool definitions', () => {
    const tools = scrapingTools(page('').client, { tools: ['get_page_markdown'] });
    expect(toAnthropicTools(tools)[0]).toEqual({
      name: 'get_page_markdown',
      description: tools[0].description,
      input_schema: tools[0].inputSchema,
    });
    expect(toOpenAITools(tools)[0]).toEqual({
      type: 'function',
      function: { name: 'get_page_markdown', description: tools[0].description, parameters: tools[0].inputSchema },
    });
  });

  it('runs a tool from a JSON string and cuts long pages', async () => {
    const { client, calls } = page('x'.repeat(100));
    const tools = scrapingTools(client, { maxTokens: 10 });
    const out = await runTool(tools, 'get_page_markdown', '{"url":"https://example.com","country":"de"}');
    expect(calls[0].body.url).toBe('https://example.com');
    expect(out.isError).toBe(false);
    expect(out.content).toBe(`${'x'.repeat(40)}\n\n[Cut off after 10 tokens of 25]`);
  });

  it('returns scrape results as JSON and errors as text', async () => {
    const { client, calls } = mockClient((call) =>
      call.url.endsWith('/v1/scrape') ? { status: 200, result: { title: 'Hi' } } : { result: [] }
    );
    const tools = scrapingTools(client);
    const ok = await runTool(tools, 'scrape_page', { url: 'https://example.com', selectors: { title: 'h1' } });
    expect(ok).toEqual({ content: '{"title":"Hi"}', isError: false });
    expect(calls[0].body.url).toBe('https://example.com');
    expect(await runTool(tools, 'nope', {})).toEqual({ content: 'Unknown tool: nope', isError: true });
    expect((await runTool(tools, 'get_page_markdown', '{bad')).isError).toBe(true);
  });
});

describe('documents', () => {
  it('loads pages as LangChain-shaped chunks', async () => {
    const { client } = mockClient((call) => ({
      result: call.body.url.endsWith('/a') ? `## One\n\n${'a'.repeat(30)}\n\n## Two\n\n${'b'.repeat(30)}` : '',
    }));
    const docs = await client.documents(['https://e.com/a', 'https://e.com/b'], { chunkTokens: 10 });
    expect(docs).toEqual([
      { pageContent: `## One\n\n${'a'.repeat(30)}`, metadata: { source: 'https://e.com/a', chunk: 1, chunks: 2 } },
      { pageContent: `## Two\n\n${'b'.repeat(30)}`, metadata: { source: 'https://e.com/a', chunk: 2, chunks: 2 } },
    ]);
  });
});
