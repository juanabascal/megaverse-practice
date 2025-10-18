import { HttpClient } from '../clients/HttpClient';
import { Config } from '../models/Config';
import { Map } from '../models/Map';
import { ConfigError, ValidationError, NetworkError } from '../models/errors';

export class MapService {
  private readonly httpClient: HttpClient;

  constructor(httpClient?: HttpClient) {
    this.httpClient = httpClient || new HttpClient();
  }

  async getGoal(): Promise<Map> {
    try {
      const config = new Config();
      const url = `${config.apiEndpoint}/map/${encodeURIComponent(config.userId)}/goal`;

      console.log('[MapService] Retrieving goal map from API');

      const response = await this.httpClient.get<{ goal: string[][] }>(url);

      const map = new Map(response.data);

      console.log(
        `[MapService] Successfully retrieved map: ${map.goal.length}x${map.goal[0]?.length || 0} grid`
      );

      return map;
    } catch (error) {
      console.error(
        '[MapService] Failed to retrieve map:',
        error instanceof Error ? error.message : 'Unknown error'
      );

      if (
        error instanceof ConfigError ||
        error instanceof ValidationError ||
        error instanceof NetworkError
      ) {
        throw error;
      }

      throw new Error(
        `Unexpected error retrieving map: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }
}
