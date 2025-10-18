# Research: Retrieve Map Data

**Date**: 2025-10-18
**Feature**: 002-retrieve-map-data

## Research Questions

### 1. HTTP Client Library Selection

**Question**: Which HTTP client library should be used for making API requests with retry capabilities?

**Options Evaluated**:

1. **Native fetch (Node.js 18+)**
   - Built-in to Node.js, no external dependency
   - Requires manual retry implementation
   - Modern Promise-based API
   - Lightweight and fast

2. **axios**
   - Most popular HTTP client (100M+ weekly downloads)
   - Rich ecosystem with interceptors
   - Good TypeScript support
   - Requires external retry library (axios-retry) or manual implementation
   - Larger dependency footprint

3. **got**
   - Built-in retry mechanism with exponential backoff
   - TypeScript-first design
   - Smaller than axios but still feature-rich
   - Strong HTTP/2 support

4. **node-fetch**
   - Polyfill for native fetch
   - No longer needed on Node.js 18+
   - Requires manual retry implementation

**Decision**: Use **native fetch** with manual retry implementation

**Rationale**:

- Node.js runtime is modern (package.json uses tsx which requires modern Node)
- Zero external dependencies for HTTP requests reduces attack surface
- Manual retry implementation is straightforward and gives full control
- Aligns with constitution principle of keeping dependencies minimal
- Retry logic will be encapsulated in HttpClient class, making it reusable

**Alternatives Considered**:

- axios: Rejected due to unnecessary dependency when native fetch is available
- got: Considered for built-in retry, but adds dependency when manual retry is simple
- node-fetch: Unnecessary polyfill for modern Node.js

### 2. Environment Variable Management

**Question**: How should environment variables be loaded and validated?

**Options Evaluated**:

1. **dotenv package**
   - Industry standard (25M+ weekly downloads)
   - Simple .env file parsing
   - Minimal overhead
   - No built-in validation

2. **Manual process.env access**
   - No dependencies
   - Requires manual file reading and parsing
   - More error-prone

3. **env-var package**
   - Built-in validation
   - Type conversion
   - Additional dependency

**Decision**: Use **dotenv** package with custom validation in Config model

**Rationale**:

- dotenv is the de facto standard for .env file management
- Minimal, well-tested, stable dependency
- Validation belongs in domain model (Config) per constitution Principle III
- Separation of concerns: dotenv loads, Config validates
- TypeScript strict mode + Config model provides type safety

**Alternatives Considered**:

- Manual parsing: Rejected as reinventing the wheel and error-prone
- env-var: Rejected as validation should be in domain model, not library

### 3. Map Data Validation Strategy

**Question**: How should retrieved map data be validated for correctness?

**Options Evaluated**:

1. **Manual validation in model constructor**
   - No dependencies
   - Full control over error messages
   - Explicit business rules

2. **zod schema validation**
   - Declarative schema definition
   - TypeScript type inference
   - Rich validation capabilities
   - Additional dependency

3. **joi validation**
   - Similar to zod
   - Older, more established
   - Less TypeScript-friendly

**Decision**: Start with **manual validation**, migrate to **zod** if complexity grows

**Rationale**:

- Initial map structure may be simple (unknown until first API call)
- Manual validation allows rapid iteration without learning library
- If map structure becomes complex, zod provides better maintainability
- Constitution allows validation libraries for complex validation (Principle III)
- Can refactor to zod later without breaking external contracts

**Alternatives Considered**:

- zod upfront: Premature when map structure is unknown
- joi: Less TypeScript-friendly than zod

### 4. Error Handling Pattern

**Question**: Should errors use exceptions or Result pattern?

**Decision**: Use **exceptions for unexpected errors**, **custom error classes for expected failures**

**Rationale**:

- Constitution specifies: exceptions for unexpected errors (programmer errors, infrastructure failures)
- Network errors, validation failures are "expected" in this domain
- Custom error classes (ConfigError, ValidationError, NetworkError) provide clear categorization
- Try-catch at service boundary (MapService) translates to user-friendly messages
- CLI adapter handles errors and displays to user

**Pattern**:

```typescript
// Domain errors (expected)
class ConfigError extends Error {
  name = 'ConfigError';
}
class ValidationError extends Error {
  name = 'ValidationError';
}
class NetworkError extends Error {
  name = 'NetworkError';
}

// Service layer catches and handles gracefully
// Unexpected errors (programmer bugs) bubble up naturally
```

### 5. Logging Strategy

**Question**: How should logging be implemented?

**Decision**: Use **simple console logging** as specified in constitution

**Rationale**:

- Constitution Code Quality Standards explicitly specify: "Use simple console logging (console.log, console.error)"
- Log format: `[Component] Message` per constitution
- Log important events: startup, API calls, retries, errors
- No need for logging library at this stage
- Can upgrade to winston/pino later if needed

**Pattern**:

```typescript
console.log('[HttpClient] Retrying request (attempt 2/3)...');
console.error('[MapService] Failed to retrieve map:', error.message);
```

## Best Practices

### HTTP Client with Retry Logic

**Pattern**: Exponential backoff with jitter

```typescript
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt === maxRetries || !isRetryable(error)) {
        throw error;
      }
      const delay = baseDelay * Math.pow(2, attempt);
      await sleep(delay);
    }
  }
}
```

**Retryable Conditions**:

- Network errors (ECONNREFUSED, ETIMEDOUT, etc.)
- HTTP 5xx errors (server errors)
- HTTP 429 (rate limiting)

**Non-Retryable Conditions**:

- HTTP 4xx errors (except 429)
- Validation errors
- Configuration errors

### Environment Configuration

**Best Practices**:

- .env file in .gitignore (never committed)
- .env.example with placeholder values (committed)
- Fail fast on startup if required env vars missing
- Validate env vars in Config model constructor
- No default values for credentials (require explicit configuration)

**Pattern**:

```typescript
// .env.example
API_ENDPOINT=https://api.example.com
USER_ID=your-user-id-here

// .env (gitignored, user creates)
API_ENDPOINT=<REDACTED>
USER_ID=<REDACTED>
```

### TypeScript Strict Mode

**Configuration**: Ensure tsconfig.json has:

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictPropertyInitialization": true,
    "noImplicitThis": true,
    "alwaysStrict": true
  }
}
```

## Summary

The technical approach uses native Node.js capabilities where possible (fetch API), adding minimal dependencies only where industry standards exist (dotenv for env management). Retry logic is implemented manually for full control and transparency. Validation follows constitution principles with self-validating models. Error handling uses custom error classes for expected failures, letting unexpected errors bubble up naturally.

**Dependencies to Add**:

- dotenv (required for .env file parsing)
- @types/node (if not already present, for Node.js types)

**No Dependencies Needed**:

- HTTP client library (using native fetch)
- Validation library (manual validation initially)
- Logging library (using console per constitution)
