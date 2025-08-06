export class APIError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string
  ) {
    super(message);
    this.name = 'APIError';
  }
}

export class RateLimitError extends Error {
  constructor(
    message: string = 'Too many requests. Please try again later.',
    public retryAfter?: number
  ) {
    super(message);
    this.name = 'RateLimitError';
  }
}

export class ValidationError extends Error {
  constructor(
    message: string,
    public fields?: Record<string, string>
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}

export function handleOpenAIError(error: any): APIError {
  if (error.response) {
    // OpenAI API error
    return new APIError(
      error.response.data.error.message || 'OpenAI API error',
      error.response.status,
      error.response.data.error.code
    );
  }

  if (error.code === 'ECONNABORTED') {
    return new APIError('Request timeout', 408);
  }

  return new APIError('Internal server error', 500);
}

export function isRetryableError(error: Error): boolean {
  if (error instanceof APIError) {
    // Retry on rate limits, gateway timeouts, and internal server errors
    return [429, 408, 500, 502, 503, 504].includes(error.status);
  }
  return false;
}

export function getRetryDelay(error: Error, attempt: number): number {
  if (error instanceof RateLimitError && error.retryAfter) {
    return error.retryAfter;
  }
  // Exponential backoff with jitter
  const baseDelay = 1000; // 1 second
  const maxDelay = 30000; // 30 seconds
  const delay = Math.min(baseDelay * Math.pow(2, attempt), maxDelay);
  return delay + Math.random() * 1000; // Add up to 1 second of random jitter
} 