import { HttpClient } from '../clients/HttpClient';
import { Config } from '../models/Config';
import { Map } from '../models/Map';
import { AstralObject } from '../models/AstralObject';
import { AstralObjectMapper } from '../models/AstralObjectMapper';
import { ConfigError, ValidationError, NetworkError } from '../models/errors';

export class MapService {
  private readonly httpClient: HttpClient;

  constructor(httpClient?: HttpClient) {
    this.httpClient = httpClient || new HttpClient();
  }

  async getGoal(): Promise<AstralObject[]> {
    try {
      const config = new Config();
      const url = `${config.apiEndpoint}/map/${encodeURIComponent(config.userId)}/goal`;

      console.log('[MapService] Retrieving goal map from API');

      const response = await this.httpClient.get<{ goal: string[][] }>(url);

      const map = new Map(response.data);

      console.log(
        `[MapService] Successfully retrieved map: ${map.goal.length}x${map.goal[0]?.length || 0} grid`
      );

      console.log('[MapService] Parsing map into astral objects');
      const astralObjects = map.goal.flatMap((row, rowIndex) =>
        row.map((identifier, colIndex) =>
          AstralObjectMapper.fromMapString(identifier, rowIndex, colIndex)
        )
      );

      console.log(`[MapService] Parsed ${astralObjects.length} astral objects`);

      return astralObjects;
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
