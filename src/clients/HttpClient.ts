import { NetworkError } from '../models/errors';
import { HttpResponse } from './types';

export class HttpClient {
  private readonly maxRetries: number = 3;
  private readonly baseDelay: number = 1000;
  private readonly timeout: number = 3000;

  async get<T>(url: string): Promise<HttpResponse<T>> {
    return this.retryWithBackoff(async () => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      try {
        const response = await fetch(url, {
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        const data = await response.json();

        if (!response.ok) {
          const isRetryable = this.isRetryableError(response.status);
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const errorMessage = (data as any)?.error || 'Request failed';
          console.error(`[HttpClient] Error response: ${response.status} - ${errorMessage}`, data);
          throw new NetworkError(
            `HTTP ${response.status}: ${errorMessage}`,
            response.status,
            isRetryable
          );
        }

        return {
          status: response.status,
          data: data as T,
        };
      } catch (error) {
        clearTimeout(timeoutId);

        if (error instanceof NetworkError) {
          throw error;
        }

        console.error('[HttpClient] Network/fetch error:', error);
        throw new NetworkError(
          error instanceof Error ? error.message : 'Network error',
          undefined,
          true
        );
      }
    });
  }

  async post<T>(url: string, body: unknown): Promise<HttpResponse<T>> {
    return this.retryWithBackoff(async () => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(body),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        const data = await response.json();

        if (!response.ok) {
          const isRetryable = this.isRetryableError(response.status);
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const errorMessage = (data as any)?.error || 'Request failed';
          console.error(`[HttpClient] Error response: ${response.status} - ${errorMessage}`, data);
          throw new NetworkError(
            `HTTP ${response.status}: ${errorMessage}`,
            response.status,
            isRetryable
          );
        }

        return {
          status: response.status,
          data: data as T,
        };
      } catch (error) {
        clearTimeout(timeoutId);

        if (error instanceof NetworkError) {
          throw error;
        }

        console.error('[HttpClient] Network/fetch error:', error);
        throw new NetworkError(
          error instanceof Error ? error.message : 'Network error',
          undefined,
          true
        );
      }
    });
  }

  private async retryWithBackoff<T>(fn: () => Promise<T>): Promise<T> {
    let lastError: NetworkError | undefined;

    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        if (!(error instanceof NetworkError)) {
          throw error;
        }

        lastError = error;

        if (!error.retryable) {
          console.error(`[HttpClient] Non-retryable error:`, error.message);
          throw error;
        }

        if (attempt === this.maxRetries) {
          console.error(`[HttpClient] Max retries exceeded:`, error.message);
          throw error;
        }

        const delay = this.baseDelay * Math.pow(2, attempt);
        console.error(`[HttpClient] Error (will retry): ${error.message}`);
        console.log(
          `[HttpClient] Retrying request (attempt ${attempt + 2}/${this.maxRetries + 1}) after ${delay}ms`
        );

        await this.sleep(delay);
      }
    }

    throw lastError!;
  }

  private isRetryableError(statusCode: number): boolean {
    return statusCode >= 500 || statusCode === 429;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
