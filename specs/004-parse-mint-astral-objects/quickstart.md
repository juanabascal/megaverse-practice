# Quickstart Guide: Map Parsing and Astral Object Minting

**Feature**: 004-parse-mint-astral-objects
**Date**: 2025-10-19
**Status**: Design Complete

## Overview

This guide provides a quick walkthrough of the map parsing and minting functionality. After implementation, users will be able to retrieve map data, parse it into structured astral objects, and mint those objects to the megaverse.

## Prerequisites

- Node.js and npm installed
- Environment variables configured:
  - `API_ENDPOINT` - API base URL
  - `USER_ID` - Your user identifier
- Dependencies installed: `npm install`

## Basic Usage

### 1. Run the CLI Command

```bash
npm run megaverse-create
```

This command will:

1. Retrieve the goal map from the API
2. Parse the map into Space and Polyanet objects
3. Mint all Polyanet objects to the megaverse
4. Log progress and results to the console

### 2. Expected Output

```
[MapService] Retrieving goal map from API
[MapService] Successfully retrieved map: 11x11 grid
[MegaverseService] Parsing map into astral objects
[MegaverseService] Found 15 Polyanets and 106 Spaces
[MegaverseService] Starting minting process
[MegaverseApiClient] Polyanet minted at (2, 2)
[MegaverseApiClient] Polyanet minted at (2, 8)
[MegaverseApiClient] Polyanet minted at (3, 3)
...
[MegaverseService] Successfully minted 15 Polyanets
```

### 3. Error Handling

If an error occurs during minting:

```
[MegaverseService] Parsing map into astral objects
[MegaverseService] Found 15 Polyanets and 106 Spaces
[MegaverseService] Starting minting process
[MegaverseApiClient] Polyanet minted at (2, 2)
[MegaverseApiClient] Retry attempt 1/3 for POST /api/polyanets after 1000ms
[MegaverseApiClient] Retry attempt 2/3 for POST /api/polyanets after 2000ms
[MegaverseService] Failed to mint map: Network error - max retries exceeded
```

The system will automatically retry transient errors (network issues, rate limits, server errors) up to 3 times before failing.

## Programmatic Usage

### Parse Map into Objects

```typescript
import { MapService } from './services/MapService';
import { AstralObjectMapper } from './models/AstralObjectMapper';

// Retrieve map
const mapService = new MapService();
const map = await mapService.getGoal();

// Parse into objects
const astralObjects = map.goal.flatMap((row, rowIndex) =>
  row.map((identifier, colIndex) =>
    AstralObjectMapper.fromMapString(identifier, rowIndex, colIndex)
  )
);

console.log(`Parsed ${astralObjects.length} astral objects`);
```

### Mint All Objects

```typescript
import { MegaverseService } from './services/MegaverseService';
import { MegaverseApiClient } from './clients/MegaverseApiClient';

const client = new MegaverseApiClient();
const service = new MegaverseService(client);

await service.mintAll(astralObjects);
console.log('Minting complete');
```

### Create Individual Objects

```typescript
import { Space } from './models/Space';
import { Polyanet } from './models/Polyanet';

// Create a Space object
const space = new Space(0, 0);
console.log(`Space at (${space.row}, ${space.column})`);
console.log(`Needs minting: ${space.getMintData() !== null}`); // false

// Create a Polyanet object
const polyanet = new Polyanet(5, 7);
console.log(`Polyanet at (${polyanet.row}, ${polyanet.column})`);
console.log(`Needs minting: ${polyanet.getMintData() !== null}`); // true

const mintData = polyanet.getMintData();
console.log(`Mint data:`, mintData); // { row: 5, column: 7 }
```

### Handle Validation Errors

```typescript
import { ValidationError } from './models/errors';
import { Polyanet } from './models/Polyanet';

try {
  // Invalid position (negative row)
  const polyanet = new Polyanet(-1, 5);
} catch (error) {
  if (error instanceof ValidationError) {
    console.error('Validation error:', error.message);
    // Output: Validation error: Row must be a non-negative integer
  }
}
```

## Architecture Overview

### Component Interaction

```
CLI Entry Point (cli/index.ts)
  ↓
MapService.getGoal()
  ↓ (returns Map)
AstralObjectMapper.fromMapString()
  ↓ (returns AstralObject[])
MegaverseService.mintAll()
  ↓ (for each object)
AstralObject.getMintData()
  ↓ (if not null)
MegaverseApiClient.mintPolyanet()
  ↓
External API
```

### Models (Domain Layer)

- **AstralObject** (abstract) - Base class with position and getMintData()
- **Space** - Empty space, getMintData() returns null
- **Polyanet** - Planet object, getMintData() returns minting data
- **AstralObjectMapper** - Factory for creating objects from strings

### Services (Business Logic Layer)

- **MapService** - Retrieves map data from API (existing)
- **MegaverseService** - Orchestrates parsing and minting workflow

### Clients (External Communication Layer)

- **HttpClient** - Base HTTP client with retry logic (existing)
- **MegaverseApiClient** - Megaverse API client for minting

## Configuration

### Environment Variables

Create a `.env` file in the project root:

```env
API_ENDPOINT=your-endpoint-here
USER_ID=your-user-id-here
USER_ID_KEY=user-id-key
```

### Config Model

The system uses the existing `Config` model to load environment variables:

```typescript
import { Config } from './models/Config';

const config = new Config();
console.log('API Endpoint:', config.apiEndpoint);
console.log('User ID:', config.userId);
console.log('User ID Key:', config.userIdKey);
```

## Testing

### Run All Tests

```bash
npm test
```

### Run Specific Test Suites

```bash
# Model tests
npm test -- models/AstralObject.test.ts
npm test -- models/Space.test.ts
npm test -- models/Polyanet.test.ts
npm test -- models/AstralObjectMapper.test.ts

# Client tests
npm test -- clients/MegaverseApiClient.test.ts

# Service tests
npm test -- services/MegaverseService.test.ts

# Integration tests
npm test -- integration/mint-workflow.test.ts
```

### Test Coverage

```bash
npm test -- --coverage
```

## Common Scenarios

### Scenario 1: Parse a Simple Map

**Input Map**:

```
[
  ["SPACE", "POLYANET", "SPACE"],
  ["POLYANET", "SPACE", "POLYANET"],
  ["SPACE", "POLYANET", "SPACE"]
]
```

**Code**:

```typescript
const objects = map.goal.flatMap((row, rowIdx) =>
  row.map((id, colIdx) => AstralObjectMapper.fromMapString(id, rowIdx, colIdx))
);

console.log(`Total objects: ${objects.length}`); // 9
const polyanets = objects.filter((obj) => obj instanceof Polyanet);
console.log(`Polyanets to mint: ${polyanets.length}`); // 4
```

### Scenario 2: Handle Unknown Object Types

**Input**: Map contains unknown identifier "UNKNOWN"

**Behavior**:

```typescript
try {
  const obj = AstralObjectMapper.fromMapString('UNKNOWN', 0, 0);
} catch (error) {
  console.error(error.message);
  // Output: Unknown astral object type: UNKNOWN
}
```

The system will fail fast with a clear error message.

### Scenario 3: Retry on Rate Limit

**Behavior**:
When the API returns 429 (rate limit), the client automatically retries:

1. First attempt fails with 429
2. Wait 1 second, retry
3. If still 429, wait 2 seconds, retry
4. If still 429, wait 4 seconds, retry
5. After 3 retries, throw NetworkError

**User Action**: Wait and re-run the command, or implement batching/throttling.

## Troubleshooting

### Issue: "Map goal must be a non-empty array"

**Cause**: API returned empty or invalid map data

**Solution**: Check API endpoint and user ID configuration

### Issue: "Row must be a non-negative integer"

**Cause**: Invalid position data in map or code

**Solution**: Verify map data integrity, check for negative indices

### Issue: "Unknown astral object type: X"

**Cause**: Map contains an object type not supported (only SPACE and POLYANET supported)

**Solution**: Update AstralObjectMapper to handle new type, or filter out unsupported types

### Issue: "Network error - max retries exceeded"

**Cause**: External API unavailable or rate limit exceeded

**Solution**:

1. Check internet connectivity
2. Verify API endpoint is correct
3. Wait and retry (rate limit may reset)
4. Check API status page

### Issue: "Failed to mint Polyanet: Invalid request parameters"

**Cause**: API rejected the request (400 error)

**Solution**:

1. Verify position values are non-negative
2. Check user ID is valid
3. Review API contract documentation

## Next Steps

After implementation:

1. Run `npm run megaverse-create` to mint your first map
2. Explore the codebase in `src/models/`, `src/services/`, and `src/clients/`
3. Write additional tests for edge cases
4. Extend with new astral object types (Soloon, Cometh)

## Additional Resources

- **Specification**: [spec.md](./spec.md) - Feature requirements and acceptance criteria
- **Implementation Plan**: [plan.md](./plan.md) - Technical architecture and design decisions
- **Data Model**: [data-model.md](./data-model.md) - Entity definitions and relationships
- **API Contract**: [contracts/megaverse-api.md](./contracts/megaverse-api.md) - External API specification
- **Research**: [research.md](./research.md) - Design decisions and alternatives considered

## Support

For questions or issues:

1. Review the specification and plan documents
2. Check the data model for entity definitions
3. Review the API contract for external communication details
4. Run tests to verify system behavior
