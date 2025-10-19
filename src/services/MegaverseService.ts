import { MegaverseApiClient } from '../clients/MegaverseApiClient';
import { MapService } from './MapService';
import { isMintable, Mintable } from '../models/Mintable';

export class MegaverseService {
  constructor(
    private readonly mapService: MapService,
    private readonly client: MegaverseApiClient
  ) {}

  async createMegaverse(): Promise<void> {
    console.log('[MegaverseService] Starting megaverse creation');
    const astralObjects = await this.mapService.getGoal();
    const mintableObjects = astralObjects.filter((obj) => isMintable(obj));

    await this.mintAll(mintableObjects as Mintable[]);
    console.log('[MegaverseService] Megaverse creation complete');
  }

  async mintAll(objects: Mintable[]): Promise<void> {
    console.log(`[MegaverseService] Starting minting process for ${objects.length} objects`);

    for (const obj of objects) {
      await this.client.mintAstralObject(obj);
    }

    console.log('[MegaverseService] Minting process completed');
  }
}
