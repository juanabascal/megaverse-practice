import { Config } from '../models/Config';
import { HttpClient } from './HttpClient';
import { NetworkError, ValidationError } from '../models/errors';
import { Mintable, MintableType } from '../models/Mintable';

const mintUrlMap: Record<MintableType, string> = {
  [MintableType.Polyanet]: 'polyanets',
  [MintableType.Soloon]: 'soloons',
  [MintableType.Cometh]: 'comeths',
};

export class MegaverseApiClient {
  constructor(
    private readonly config: Config,
    private readonly httpClient: HttpClient
  ) {}

  async mintAstralObject(astralObject: Mintable): Promise<void> {
    const mintData = astralObject.getMintData();

    const endpoint = mintUrlMap[astralObject.getType() as keyof typeof mintUrlMap];

    if (!endpoint) {
      throw new Error(`No mint endpoint defined for object type: ${astralObject.constructor.name}`);
    }

    const url = `${this.config.apiEndpoint}/${endpoint}`;
    const body = {
      ...mintData,
      [this.config.userIdKey]: this.config.userId,
    };

    try {
      await this.httpClient.post(url, body);
      console.log(
        `[MegaverseApiClient] ${astralObject.getType()} minted at (${mintData.row}, ${mintData.column})`
      );
    } catch (error) {
      if (error instanceof NetworkError && !error.retryable) {
        throw new ValidationError(`Failed to mint Polyanet: ${error.message}`);
      }
      throw error;
    }
  }
}
