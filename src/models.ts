import type { Model } from './ai';

/* eslint-disable @typescript-eslint/no-explicit-any */

/** The part of an `@anthropic-ai/sdk` client that `fromAnthropic` uses */
export interface AnthropicClientLike {
  messages: { create(params: any): Promise<any> };
  beta?: { messages: { create(params: any): Promise<any> } };
}

export interface FromAnthropicOptions {
  /** Default `claude-opus-5-5` */
  model?: string;
  /** Most output tokens. Default 16,000. */
  maxTokens?: number;
  /**
   * When the model declines a request, the Claude API can run it again on a
   * fallback model in the same call. Default `'default'`; set `false` on
   * Amazon Bedrock, Vertex AI and Microsoft Foundry, which don't support it.
   */
  fallbacks?: 'default' | false;
  /** Any other Messages API parameters, e.g. `{ output_config: { effort: 'low' } }` */
  params?: Record<string, unknown>;
}

/**
 * Uses Claude through your own `@anthropic-ai/sdk` client and API key.
 *
 * ```ts
 * import Anthropic from '@anthropic-ai/sdk';
 * const model = fromAnthropic(new Anthropic());
 * ```
 */
export const fromAnthropic = (client: AnthropicClientLike, options: FromAnthropicOptions = {}): Model => {
  const { model = 'claude-opus-5-5', maxTokens = 16_000, fallbacks = 'default', params = {} } = options;
  return async ({ system, prompt, schema }) => {
    const { output_config, ...rest } = params as { output_config?: Record<string, unknown> };
    const body: Record<string, unknown> = {
      model,
      max_tokens: maxTokens,
      system,
      messages: [{ role: 'user', content: prompt }],
      ...rest,
    };
    const outputConfig = { ...output_config, ...(schema ? { format: { type: 'json_schema', schema } } : {}) };
    if (Object.keys(outputConfig).length) body.output_config = outputConfig;

    const useFallbacks = fallbacks === 'default' && client.beta;
    const message = useFallbacks
      ? await client.beta!.messages.create({ ...body, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' })
      : await client.messages.create(body);

    if (message.stop_reason === 'refusal') {
      throw new Error(`The model declined the request: ${message.stop_details?.explanation ?? 'no reason given'}`);
    }
    return (message.content as { type: string; text?: string }[])
      .filter((block) => block.type === 'text')
      .map((block) => block.text)
      .join('');
  };
};

/** The part of an `openai` client that `fromOpenAI` uses */
export interface OpenAIClientLike {
  chat: { completions: { create(params: any): Promise<any> } };
}

export interface FromOpenAIOptions {
  /** The model name, e.g. the one your provider lists */
  model: string;
  /**
   * `json_schema` (default) makes the answer match the schema. Use
   * `json_object` for providers that only support JSON mode.
   */
  responseFormat?: 'json_schema' | 'json_object';
  /** Any other Chat Completions parameters */
  params?: Record<string, unknown>;
}

/**
 * Uses any OpenAI-compatible API through your own `openai` client: OpenAI,
 * Azure OpenAI, Gemini, Groq, OpenRouter, Ollama, vLLM and others.
 *
 * ```ts
 * import OpenAI from 'openai';
 * const model = fromOpenAI(new OpenAI(), { model: 'your-model' });
 * ```
 */
export const fromOpenAI = (client: OpenAIClientLike, options: FromOpenAIOptions): Model => {
  const { model, responseFormat = 'json_schema', params = {} } = options ?? ({} as FromOpenAIOptions);
  if (!model) throw new TypeError('fromOpenAI needs a model name');
  return async ({ system, prompt, schema, schemaName }) => {
    const completion = await client.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: prompt },
      ],
      response_format:
        schema && responseFormat === 'json_schema'
          ? { type: 'json_schema', json_schema: { name: schemaName, schema, strict: true } }
          : { type: 'json_object' },
      ...params,
    });
    const message = completion.choices?.[0]?.message;
    if (message?.refusal) throw new Error(`The model declined the request: ${message.refusal}`);
    return message?.content ?? '';
  };
};
