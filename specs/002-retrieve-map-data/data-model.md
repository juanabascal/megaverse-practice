# Data Model: Retrieve Map Data

**Feature**: 002-retrieve-map-data
**Date**: 2025-10-18

## Overview

This document defines the domain models for the map retrieval feature. All models are self-validating per Constitution Principle III - validation occurs in constructors/factory methods and invalid data fails fast with clear error messages.

## Domain Models

### 1. Config

**Purpose**: Represents application configuration loaded from environment variables.

**Responsibilities**:

- Load and validate environment variables
- Provide type-safe access to configuration values
- Fail fast if required configuration is missing or invalid

**Fields**:

| Field       | Type   | Required | Description                      | Validation Rules                                              |
| ----------- | ------ | -------- | -------------------------------- | ------------------------------------------------------------- |
| apiEndpoint | string | Yes      | Base URL for the API server      | Must be valid URL format, must start with http:// or https:// |
| userId      | string | Yes      | User identifier for API requests | Must be non-empty string, trimmed                             |

**Validation Rules**:

- apiEndpoint must be a valid URL
- apiEndpoint must use HTTP or HTTPS protocol
- userId must not be empty after trimming
- Both fields are required (no defaults)

**Error Handling**:

- Throws `ConfigError` if environment variables are missing
- Throws `ConfigError` if values fail validation
- Error messages must clearly state which variable is invalid and why

**Example Usage**:

```typescript
// Valid configuration
const config = new Config();
// Loads API_ENDPOINT and USER_ID from process.env
// Validates format and throws ConfigError if invalid

// Access values
const endpoint = config.apiEndpoint;
const userId = config.userId;
```

**State Transitions**: None (immutable after construction)

---

### 2. Map

**Purpose**: Represents the goal map retrieved from the server.

**Responsibilities**:

- Validate map structure from API response
- Provide type-safe access to map data
- Ensure map data integrity

**Fields**:

| Field    | Type        | Required | Description                     | Validation Rules                                                                     |
| -------- | ----------- | -------- | ------------------------------- | ------------------------------------------------------------------------------------ |
| goal     | unknown[][] | Yes      | 2D array representing map grid  | Must be array of arrays, must not be empty, inner arrays must have consistent length |
| metadata | MapMetadata | No       | Optional metadata about the map | If present, must be valid object                                                     |

**MapMetadata** (nested type):

| Field       | Type   | Required | Description                               |
| ----------- | ------ | -------- | ----------------------------------------- |
| retrievedAt | Date   | No       | Timestamp when map was retrieved          |
| source      | string | No       | Source identifier (e.g., "goal-endpoint") |

**Validation Rules**:

- goal must be an array
- goal must not be empty (at least one row)
- All rows must be arrays
- All rows must have the same length (rectangular grid)
- If metadata is provided, retrievedAt must be valid Date if present

**Error Handling**:

- Throws `ValidationError` if goal structure is invalid
- Error messages must specify what aspect of validation failed

**Example Usage**:

```typescript
// Valid map from API response
const map = new Map({
  goal: [
    ['POLYANET', 'SPACE', 'SPACE'],
    ['SPACE', 'SOLOON', 'SPACE'],
    ['SPACE', 'SPACE', 'COMETH'],
  ],
  metadata: {
    retrievedAt: new Date(),
    source: 'goal-endpoint',
  },
});

// Access values
const grid = map.goal; // 2D array
const rows = map.getRowCount(); // 3
const cols = map.getColCount(); // 3
```

**State Transitions**: None (immutable after construction)

---

### 3. HttpResponse<T>

**Purpose**: Represents the result of an HTTP request with type-safe response data.

**Responsibilities**:

- Wrap HTTP response with status code and data
- Provide type-safe access to response body
- Distinguish between successful and failed responses

**Fields**:

| Field   | Type                   | Required | Description                    |
| ------- | ---------------------- | -------- | ------------------------------ |
| status  | number                 | Yes      | HTTP status code (200-599)     |
| data    | T                      | Yes      | Response body parsed as type T |
| headers | Record<string, string> | No       | Response headers               |

**Validation Rules**:

- status must be valid HTTP status code (100-599)
- data must be present (can be null/undefined if that's the actual response)

**Error Handling**:

- No validation errors (wrapper type)
- Construction always succeeds if called correctly

**Example Usage**:

```typescript
// Successful response
const response: HttpResponse<{ goal: unknown[][] }> = {
  status: 200,
  data: { goal: [[...], [...]] },
  headers: { 'content-type': 'application/json' }
}

// Error response
const errorResponse: HttpResponse<{ error: string }> = {
  status: 404,
  data: { error: 'Not found' }
}
```

**State Transitions**: None (immutable)

---

## Custom Error Classes

All custom errors extend the base `Error` class and set a descriptive `name` property.

### ConfigError

**Extends**: Error
**Purpose**: Thrown when environment configuration is invalid or missing
**Usage**: Configuration validation failures

**Example**:

```typescript
throw new ConfigError('Missing required environment variable: API_ENDPOINT');
throw new ConfigError('Invalid API_ENDPOINT: must start with http:// or https://');
```

---

### ValidationError

**Extends**: Error
**Purpose**: Thrown when domain model validation fails
**Usage**: Map structure validation, data format validation

**Example**:

```typescript
throw new ValidationError('Map goal must be a non-empty array');
throw new ValidationError('Map rows must have consistent length');
```

---

### NetworkError

**Extends**: Error
**Purpose**: Thrown when HTTP requests fail due to network issues
**Usage**: HTTP client errors, timeouts, connection failures

**Properties**:

| Property   | Type                | Description                   |
| ---------- | ------------------- | ----------------------------- |
| statusCode | number \| undefined | HTTP status code if available |
| retryable  | boolean             | Whether error is retryable    |

**Example**:

```typescript
throw new NetworkError('Request timeout after 3000ms', { retryable: true });
throw new NetworkError('HTTP 500: Internal Server Error', {
  statusCode: 500,
  retryable: true,
});
throw new NetworkError('HTTP 404: Not Found', {
  statusCode: 404,
  retryable: false,
});
```

---

## Model Relationships

```
Config
  └─> Used by: HttpClient, MapService

HttpClient
  └─> Returns: HttpResponse<T>
  └─> Throws: NetworkError

Map
  └─> Created from: HttpResponse<{ goal: unknown[][] }>
  └─> Throws: ValidationError

MapService
  └─> Uses: Config, HttpClient, Map
  └─> Returns: Map
  └─> Throws: ConfigError, ValidationError, NetworkError
```

## Validation Flow

1. **Application Startup**:
   - Config constructor loads environment variables
   - Validates apiEndpoint and userId
   - Throws ConfigError if invalid → Application terminates with clear error message

2. **Map Retrieval Request**:
   - MapService calls HttpClient with Config values
   - HttpClient makes request, retries on NetworkError if retryable
   - Returns HttpResponse<unknown> on success
   - Throws NetworkError on final failure

3. **Map Construction**:
   - MapService receives HttpResponse
   - Extracts data and passes to Map constructor
   - Map validates goal structure
   - Throws ValidationError if invalid
   - Returns valid Map on success

4. **Error Handling at CLI Boundary**:
   - CLI catches ConfigError → Display config error message
   - CLI catches ValidationError → Display data validation error
   - CLI catches NetworkError → Display network error with retry info
   - CLI catches unknown Error → Display generic error (unexpected)

## Immutability

All domain models are **immutable** after construction:

- No setter methods
- Fields are readonly
- Array/object fields should be frozen or defensively copied
- Models can have query methods (getters) but not mutation methods

**Rationale**: Immutability prevents invalid state transitions and makes models thread-safe and easier to reason about.

## Type Safety

All models leverage TypeScript's type system:

- Strict mode enabled (per constitution)
- No `any` types except for unknown API response data (will be validated)
- Use `unknown` for unvalidated external data, narrow to specific types after validation
- Generic types (e.g., `HttpResponse<T>`) for type-safe wrappers

## Testing Strategy

Each model should have unit tests covering:

1. **Config**:
   - Valid configuration succeeds
   - Missing API_ENDPOINT throws ConfigError
   - Missing USER_ID throws ConfigError
   - Invalid URL format throws ConfigError
   - Empty userId throws ConfigError

2. **Map**:
   - Valid goal structure succeeds
   - Empty goal array throws ValidationError
   - Non-array goal throws ValidationError
   - Inconsistent row lengths throw ValidationError
   - Metadata validation (if present)

3. **Error Classes**:
   - Error name is set correctly
   - Error message is preserved
   - NetworkError statusCode and retryable flags work correctly
