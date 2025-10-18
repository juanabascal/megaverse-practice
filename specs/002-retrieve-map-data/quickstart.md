# Quick Start: Retrieve Map Data

**Feature**: 002-retrieve-map-data
**Date**: 2025-10-18

## Overview

This guide provides implementation guidance for the map retrieval feature. It covers the high-level architecture, component interactions, and implementation order.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                         CLI Adapter                          │
│                     (src/cli/index.ts)                       │
│                                                              │
│  • Parse command/arguments (future)                          │
│  • Call MapService                                           │
│  • Handle errors and display to user                         │
│  • Keep thin - no business logic                             │
└──────────────────────┬───────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                      Service Layer                           │
│                   (src/services/MapService.ts)               │
│                                                              │
│  • Orchestrate map retrieval workflow                        │
│  • Load Config, validate credentials                         │
│  • Call HttpClient with endpoint URL                         │
│  • Parse response and create Map model                       │
│  • Translate errors to user-friendly messages                │
└──────────────────────┬──────────────────┬───────────────────┘
                       │                  │
                       ▼                  ▼
         ┌─────────────────────┐  ┌──────────────────────┐
         │   HttpClient        │  │   Config Model       │
         │ (src/clients/)      │  │ (src/models/)        │
         │                     │  │                      │
         │ • Make HTTP request │  │ • Load .env vars     │
         │ • Retry with        │  │ • Validate format    │
         │   exponential       │  │ • Provide typed      │
         │   backoff           │  │   access             │
         │ • Parse JSON        │  └──────────────────────┘
         │ • Return            │
         │   HttpResponse<T>   │
         └─────────┬───────────┘
                   │
                   ▼
         ┌─────────────────────┐
         │   Map Model         │
         │ (src/models/)       │
         │                     │
         │ • Validate goal     │
         │   structure         │
         │ • Provide typed     │
         │   access to data    │
         │ • Immutable         │
         └─────────────────────┘
```

## Component Responsibilities

### 1. CLI Adapter (`src/cli/index.ts`)

**Role**: Thin adapter that translates user commands to service calls

**Responsibilities**:

- Import and initialize MapService
- Call `mapService.getGoal()`
- Catch and display errors to user
- Exit with appropriate status codes

**Does NOT**:

- Contain business logic
- Make HTTP requests directly
- Validate data
- Handle retries

### 2. MapService (`src/services/MapService.ts`)

**Role**: Orchestrates the map retrieval workflow

**Responsibilities**:

- Load configuration via Config model
- Construct API URL from config
- Call HttpClient.get() with URL
- Parse response data
- Create and validate Map model
- Handle errors and provide context

**Dependencies** (constructor injection):

- HttpClient (optional, can create internally)
- Config (loaded internally)

### 3. HttpClient (`src/clients/HttpClient.ts`)

**Role**: Reusable HTTP client with retry logic

**Responsibilities**:

- Make HTTP GET requests using native fetch
- Implement retry logic with exponential backoff
- Parse JSON responses
- Return HttpResponse<T>
- Throw NetworkError on failure

**Configuration**:

- maxRetries: 3 (default)
- baseDelay: 1000ms (default)
- timeout: 3000ms (per spec requirement)

### 4. Config Model (`src/models/Config.ts`)

**Role**: Self-validating configuration model

**Responsibilities**:

- Load API_ENDPOINT and USER_ID from process.env
- Validate URL format and required fields
- Throw ConfigError if invalid
- Provide typed getters

### 5. Map Model (`src/models/Map.ts`)

**Role**: Self-validating map domain model

**Responsibilities**:

- Validate goal structure (2D array, non-empty, rectangular)
- Throw ValidationError if invalid
- Provide typed access to goal data
- Immutable after construction

## Implementation Order

### Phase 1: Foundation (Error Classes & Config)

1. **Create error classes** (`src/models/errors.ts`):

   ```typescript
   export class ConfigError extends Error {
     name = 'ConfigError';
   }
   export class ValidationError extends Error {
     name = 'ValidationError';
   }
   export class NetworkError extends Error {
     name = 'NetworkError';
     constructor(
       message: string,
       public statusCode?: number,
       public retryable: boolean = false
     ) {
       super(message);
     }
   }
   ```

2. **Implement Config model** (`src/models/Config.ts`):
   - Load dotenv at top of file
   - Validate API_ENDPOINT (URL format, HTTPS)
   - Validate USER_ID (non-empty)
   - Write tests

3. **Add dotenv dependency**:

   ```bash
   npm install dotenv
   npm install --save-dev @types/node
   ```

4. **Create .env.example and update .gitignore**

### Phase 2: HTTP Client

5. **Implement HttpClient** (`src/clients/HttpClient.ts`):
   - Implement retry logic with exponential backoff
   - Use native fetch API
   - Parse JSON responses
   - Return HttpResponse<T>
   - Write tests for retry behavior

6. **Define HttpResponse type** (in HttpClient.ts or separate types file):
   ```typescript
   export interface HttpResponse<T> {
     status: number;
     data: T;
     headers?: Record<string, string>;
   }
   ```

### Phase 3: Map Model & Service

7. **Implement Map model** (`src/models/Map.ts`):
   - Validate goal structure
   - Provide getters (getRowCount, getColCount, etc.)
   - Write tests

8. **Implement MapService** (`src/services/MapService.ts`):
   - Constructor injection for HttpClient (optional)
   - getGoal() method:
     - Load Config
     - Build URL: `${config.apiEndpoint}/map/${config.userId}/goal`
     - Call HttpClient.get<{ goal: unknown[][] }>()
     - Create Map from response.data
     - Return Map
   - Error handling with try-catch

### Phase 4: CLI Integration

9. **Update CLI** (`src/cli/index.ts`):
   - Import MapService
   - Call mapService.getGoal()
   - Display success message with map dimensions
   - Catch and display errors
   - Exit codes (0 for success, 1 for error)

10. **Manual testing**:
    - Create .env with real credentials
    - Run `npm run megaverse-create`
    - Verify map retrieval
    - Test error scenarios (invalid credentials, network issues)

## Error Handling Patterns

### At Service Level (MapService)

```typescript
async getGoal(): Promise<Map> {
  try {
    const config = new Config() // May throw ConfigError
    const url = `${config.apiEndpoint}/map/${encodeURIComponent(config.userId)}/goal`

    const response = await this.httpClient.get<{ goal: unknown[][] }>(url)

    if (response.status !== 200) {
      throw new NetworkError(
        `HTTP ${response.status}: Failed to retrieve map`,
        response.status,
        response.status >= 500 || response.status === 429
      )
    }

    return new Map(response.data) // May throw ValidationError
  } catch (error) {
    // Add context and re-throw
    if (error instanceof ConfigError ||
        error instanceof ValidationError ||
        error instanceof NetworkError) {
      throw error
    }
    // Unexpected error
    throw new Error(`Unexpected error retrieving map: ${error.message}`)
  }
}
```

### At CLI Level

```typescript
try {
  const mapService = new MapService();
  const map = await mapService.getGoal();
  console.log(`Successfully retrieved map: ${map.getRowCount()}x${map.getColCount()} grid`);
  process.exit(0);
} catch (error) {
  if (error instanceof ConfigError) {
    console.error(`Configuration error: ${error.message}`);
    console.error('Please check your .env file');
  } else if (error instanceof ValidationError) {
    console.error(`Invalid map data: ${error.message}`);
  } else if (error instanceof NetworkError) {
    console.error(`Network error: ${error.message}`);
  } else {
    console.error(`Unexpected error: ${error.message}`);
  }
  process.exit(1);
}
```

## Configuration Setup

### 1. Create .env.example (commit to git)

```bash
# API Configuration
API_ENDPOINT=https://api.example.com
USER_ID=your-user-id-here
```

### 2. Update .gitignore

```
# Environment variables
.env
```

### 3. User creates .env (not in git)

```bash
API_ENDPOINT=<REDACTED>
USER_ID=<REDACTED>
```

## Testing Strategy

### Unit Tests

**Config.test.ts**:

- Valid config loads successfully
- Missing API_ENDPOINT throws ConfigError
- Missing USER_ID throws ConfigError
- Invalid URL format throws ConfigError
- HTTP (not HTTPS) throws ConfigError

**HttpClient.test.ts**:

- Successful request returns HttpResponse
- Network error retries 3 times
- 5xx error retries 3 times
- 429 error retries 3 times
- 4xx error (except 429) does not retry
- Exponential backoff timing is correct

**Map.test.ts**:

- Valid goal creates Map successfully
- Empty goal throws ValidationError
- Non-array goal throws ValidationError
- Inconsistent row lengths throw ValidationError

### Integration Tests (optional)

- End-to-end flow: CLI → Service → Client → Map
- Mock HTTP responses
- Verify error propagation

## Dependencies

**Production**:

- `dotenv`: Environment variable management

**Development** (already present):

- `typescript`: Type checking
- `jest`: Testing framework
- `ts-jest`: TypeScript support for Jest
- `@types/node`: Node.js type definitions

## Success Criteria Verification

After implementation, verify against spec Success Criteria:

- ✅ **SC-001**: Map retrieval within 3 seconds (verify with real API)
- ✅ **SC-002**: Network failures handled gracefully (test with disconnected network)
- ✅ **SC-003**: Invalid credentials detected before request (test with missing .env)
- ✅ **SC-004**: Transient failures retried automatically (test with simulated 500 error)
- ✅ **SC-005**: All attempts logged (verify console output)
- ✅ **SC-006**: Credentials secure (verify .env in .gitignore, not in logs)

## Next Steps

After completing this implementation:

1. Run `/speckit.tasks` to generate detailed task breakdown
2. Execute tasks in dependency order
3. Test against live API
4. Verify all success criteria met
5. Ready for next feature (e.g., map manipulation)
