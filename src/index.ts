import { ScrapingAI } from './client';

export { ScrapingAI };
export type { Page } from './client';
export { ScrapingAIError } from './errors';
export * from './types';
export {
  chunkMarkdown,
  estimateTokens,
  fieldsToJsonSchema,
  parseJson,
  type ExtractWithOptions,
  type ExtractWithResult,
  type JsonSchema,
  type Model,
  type ModelRequest,
} from './ai';
export {
  fromAnthropic,
  fromOpenAI,
  type AnthropicClientLike,
  type FromAnthropicOptions,
  type FromOpenAIOptions,
  type OpenAIClientLike,
} from './models';
export {
  runTool,
  scrapingTools,
  toAnthropicTools,
  toOpenAITools,
  type DocumentsOptions,
  type PageDocument,
  type ScrapingTool,
  type ScrapingToolName,
  type ScrapingToolsOptions,
} from './tools';

export default ScrapingAI;
