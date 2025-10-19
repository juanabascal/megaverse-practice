import { AstralObject } from '../models/AstralObject';
import { MegaverseApiClient } from '../clients/MegaverseApiClient';
import { MapService } from './MapService';

export class MegaverseService {
  constructor(
    private readonly mapService: MapService,
    private readonly client: MegaverseApiClient
  ) {}

  async createMegaverse(): Promise<void> {
    console.log('[MegaverseService] Starting megaverse creation');
    const astralObjects = await this.mapService.getGoal();
    await this.mintAll(astralObjects);
    console.log('[MegaverseService] Megaverse creation complete');
  }

  async mintAll(objects: AstralObject[]): Promise<void> {
    console.log(`[MegaverseService] Starting minting process for ${objects.length} objects`);

    for (const obj of objects) {
      const mintData = obj.getMintData();

      if (mintData === null) {
        continue;
      }

      await this.client.mintPolyanet(mintData.row, mintData.column);
    }

    console.log('[MegaverseService] Minting process completed');
  }
}
