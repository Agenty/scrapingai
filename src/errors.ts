/** An error answer from the Agenty API, or a request that never got one */
export class ScrapingAIError extends Error {
  /** HTTP status, 0 when the request failed before a response (network error, timeout) */
  readonly status: number;
  /** API path, such as `/v1/scrape` */
  readonly path: string;
  /** Parsed response body, when there was one */
  readonly body?: unknown;

  constructor(message: string, status: number, path: string, body?: unknown) {
    super(message);
    this.name = 'ScrapingAIError';
    this.status = status;
    this.path = path;
    this.body = body;
  }

  /** 401: missing or invalid API key, or the account is not active */
  get isAuthError() {
    return this.status === 401;
  }

  /** 402: the plan's page credits are used up */
  get isOutOfCredits() {
    return this.status === 402;
  }

  /** 429: too many requests per minute for the plan */
  get isRateLimited() {
    return this.status === 429;
  }
}
