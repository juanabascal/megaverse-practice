import { Config } from '../models/Config';
import { HttpClient } from './HttpClient';
import { NetworkError, ValidationError } from '../models/errors';

export class MegaverseApiClient {
  constructor(
    private readonly config: Config,
    private readonly httpClient: HttpClient
  ) {}

  async mintPolyanet(row: number, column: number): Promise<void> {
    const url = `${this.config.apiEndpoint}/polyanets`;
    const body = {
      row,
      column,
      [this.config.userIdKey]: this.config.userId,
    };

    try {
      await this.httpClient.post(url, body);
      console.log(`[MegaverseApiClient] Polyanet minted at (${row}, ${column})`);
    } catch (error) {
      if (error instanceof NetworkError && !error.retryable) {
        throw new ValidationError(`Failed to mint Polyanet: ${error.message}`);
      }
      throw error;
    }
  }
}
