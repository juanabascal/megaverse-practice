#!/usr/bin/env node

/**
 * Megaverse CLI - Entry Point
 *
 * This is the main entry point for the Megaverse CLI application.
 * Currently outputs a confirmation message to verify the environment is set up correctly.
 */

console.log("Let's create the megaverse!");

import { MapService } from '../services/MapService';
import { ConfigError } from '../models/errors';

async function main() {
  try {
    const mapService = new MapService();
    const map = await mapService.getGoal();

    console.log(`Successfully retrieved map: ${map.goal.length}x${map.goal[0]?.length || 0} grid`);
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
