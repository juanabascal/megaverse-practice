#!/usr/bin/env node

/**
 * Megaverse CLI - Entry Point
 *
 * This is the main entry point for the Megaverse CLI application.
 * Orchestrates the creation of the megaverse by retrieving the goal map and minting astral objects.
 */

console.log("Let's create the megaverse!");

import { MapService } from '../services/MapService';
import { MegaverseService } from '../services/MegaverseService';
import { MegaverseApiClient } from '../clients/MegaverseApiClient';
import { HttpClient } from '../clients/HttpClient';
import { Config } from '../models/Config';
import { ConfigError } from '../models/errors';

async function main() {
  try {
    const config = new Config();
    const httpClient = new HttpClient();
    const mapService = new MapService(httpClient);
    const apiClient = new MegaverseApiClient(config, httpClient);
    const megaverseService = new MegaverseService(mapService, apiClient);

    await megaverseService.createMegaverse();

    process.exit(0);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    const errorName = error instanceof Error ? error.name : 'Error';

    console.error(`${errorName}: ${errorMessage}`);

    if (error instanceof ConfigError) {
      console.error('Please check your .env file');
    }

    process.exit(1);
  }
}

main();
