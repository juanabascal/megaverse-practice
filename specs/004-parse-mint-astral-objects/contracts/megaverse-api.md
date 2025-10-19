# API Contract: Megaverse API

**Feature**: 004-parse-mint-astral-objects
**Date**: 2025-10-19
**Version**: 1.0
**Status**: Design Complete

## Overview

This document defines the contract between the MegaverseApiClient and the external Megaverse API for minting astral objects. The contract specifies request/response formats, error handling, and retry behavior.

## Base Configuration

**Base URL**: Configured via environment variable `API_ENDPOINT`
**Authentication**: User ID provided via environment variable `USER_ID`
**Content Type**: `application/json`
**Retry Strategy**: 3 retries with exponential backoff (1s, 2s, 4s)

## Endpoints

### POST /api/polyanets

Mints a Polyanet object at the specified position in the megaverse grid.

#### Request

**Method**: `POST`
**Path**: `/api/polyanets`
**Headers**:

```
Content-Type: application/json
```

**Body**:

```json
{
  "row": <integer>,
  "column": <integer>,
  "<user_id_key>": "<string>"
}
```

**Parameters**:

- `row` (integer, required): The row position in the grid (0-indexed)
- `column` (integer, required): The column position in the grid (0-indexed)
- `<user_id_key>` (string, required): The user identifier from configuration (key name determined by USER_ID_KEY environment variable)

**Example**:

```json
{
  "row": 5,
  "column": 7,
  "<user_id_key>": "user-123-abc"
}
```

#### Success Response

**Status Code**: `200 OK`

**Body**:

```json
{
  "message": "Polyanet created successfully"
}
```

**Notes**:

- Exact response format may vary
- Client should accept any 2xx status as success
- Response body is informational only

#### Error Responses

##### 400 Bad Request

**Status Code**: `400 Bad Request`

**Body**:

```json
{
  "error": "Invalid request parameters",
  "details": "<error description>"
}
```

**Causes**:

- Missing required fields (row, column, user identifier)
- Invalid data types
- Negative position values

**Handling**: Do not retry, throw error immediately

##### 404 Not Found

**Status Code**: `404 Not Found`

**Body**:

```json
{
  "error": "Resource not found"
}
```

**Causes**:

- Invalid endpoint path
- User ID not found

**Handling**: Do not retry, throw error immediately

##### 429 Too Many Requests

**Status Code**: `429 Too Many Requests`

**Headers**:

```
Retry-After: <seconds>
```

**Body**:

```json
{
  "error": "Rate limit exceeded"
}
```

**Causes**:

- Client exceeded API rate limits

**Handling**:

- Retry with exponential backoff
- Respect `Retry-After` header if present
- Log retry attempt
- Fail after 3 retries

##### 500 Internal Server Error

**Status Code**: `500 Internal Server Error`

**Body**:

```json
{
  "error": "Internal server error",
  "message": "<error description>"
}
```

**Causes**:

- Server-side failures
- Database errors
- Temporary service disruptions

**Handling**:

- Retry with exponential backoff
- Log retry attempt
- Fail after 3 retries

##### 503 Service Unavailable

**Status Code**: `503 Service Unavailable`

**Headers**:

```
Retry-After: <seconds>
```

**Body**:

```json
{
  "error": "Service temporarily unavailable"
}
```

**Causes**:

- Service maintenance
- Temporary overload

**Handling**:

- Retry with exponential backoff
- Respect `Retry-After` header if present
- Log retry attempt
- Fail after 3 retries

---

## Retry Behavior

### Retryable Errors

The following errors should trigger automatic retry with exponential backoff:

- **Network errors**: Connection timeout, DNS resolution failure, socket errors
- **HTTP 429**: Rate limit exceeded
- **HTTP 500**: Internal server error
- **HTTP 503**: Service unavailable

### Non-Retryable Errors

The following errors should fail immediately without retry:

- **HTTP 400**: Bad request (client error)
- **HTTP 401**: Unauthorized (authentication error)
- **HTTP 403**: Forbidden (permission error)
- **HTTP 404**: Not found (resource error)
- **HTTP 4xx** (except 429): Client errors

### Retry Configuration

**Strategy**: Exponential backoff
**Max Retries**: 3
**Base Delay**: 1000ms
**Delay Progression**: 1s → 2s → 4s

**Algorithm**:

```
delay = baseDelay * (2 ^ retryAttempt)
- Attempt 1: 1000ms * 2^0 = 1000ms (1s)
- Attempt 2: 1000ms * 2^1 = 2000ms (2s)
- Attempt 3: 1000ms * 2^2 = 4000ms (4s)
```

**Retry-After Header**: When present in 429 or 503 responses, use this value instead of exponential backoff delay.

**Logging**: Each retry attempt should log:

```
[MegaverseApiClient] Retry attempt {attempt}/{maxRetries} for POST /api/polyanets after {delay}ms
```

---

## Client Implementation Contract

### MegaverseApiClient Interface

```typescript
class MegaverseApiClient {
  /**
   * Mints a Polyanet at the specified position.
   *
   * @param row - Grid row position (0-indexed, non-negative)
   * @param column - Grid column position (0-indexed, non-negative)
   * @returns Promise that resolves when minting succeeds
   * @throws NetworkError for retryable errors that exceeded max retries
   * @throws ValidationError for 400-level client errors
   * @throws Error for unexpected errors
   */
  async mintPolyanet(row: number, column: number): Promise<void>;
}
```

### Request Building

```typescript
// Build request body
const requestBody = {
  row: number,
  column: number,
  [userIdKey]: string, // from Config.userId, key from Config.userIdKey
};

// Build request
const url = `${config.apiEndpoint}/api/polyanets`;
const response = await httpClient.post(url, requestBody);
```

### Response Handling

```typescript
// Success (2xx)
if (response.status >= 200 && response.status < 300) {
  console.log(`[MegaverseApiClient] Polyanet minted at (${row}, ${column})`);
  return;
}

// Client errors (4xx except 429) - fail immediately
if (response.status >= 400 && response.status < 500 && response.status !== 429) {
  throw new ValidationError(`Failed to mint Polyanet: ${response.data.error}`);
}

// Retryable errors (429, 5xx, network) - handled by HttpClient
// Throw NetworkError after max retries exceeded
```

---

## Testing Contract

### Unit Tests

**Test Cases**:

1. ✅ Success response (200) → resolves without error
2. ✅ Bad request (400) → throws ValidationError, no retry
3. ✅ Rate limit (429) → retries 3 times with backoff, then throws NetworkError
4. ✅ Server error (500) → retries 3 times with backoff, then throws NetworkError
5. ✅ Network error → retries 3 times with backoff, then throws NetworkError
6. ✅ Retry-After header respected in 429 response
7. ✅ Logs retry attempts

### Integration Tests

**Test Cases**:

1. ✅ Mint Polyanet to real API succeeds
2. ✅ Invalid position returns 400 error
3. ✅ Invalid user ID returns 404 error
4. ✅ Rate limiting triggered and handled gracefully

---

## Future Extensions

### Additional Endpoints (Out of Scope)

The following endpoints are anticipated for future astral object types but not implemented in this feature:

- `POST /api/soloons` - Mint Soloon objects (with color parameter)
- `POST /api/comeths` - Mint Cometh objects (with direction parameter)
- `DELETE /api/polyanets` - Delete Polyanet objects (for cleanup/reset)

### Batch Operations (Out of Scope)

Future optimization may include batch minting:

- `POST /api/polyanets/batch` - Mint multiple Polyanets in single request
- Reduces round trips for large maps
- Requires API support

---

## Configuration Requirements

### Environment Variables

The following environment variables must be configured:

- `API_ENDPOINT` - Base URL for the API
- `USER_ID` - User identifier for authentication
- `USER_ID_KEY` - The key name to use for the user identifier in API requests (e.g., "username", "userId", etc.)

### Config Model Integration

The existing `Config` model provides:

- `config.apiEndpoint` - Maps to `API_ENDPOINT`
- `config.userId` - Maps to `USER_ID`
- `config.userIdKey` - Maps to `USER_ID_KEY`

**Usage**:

```typescript
const config = new Config();
const url = `${config.apiEndpoint}/api/polyanets`;
const requestBody = {
  row,
  column,
  [config.userIdKey]: config.userId,
};
```

---

## Compliance

This contract aligns with:

- **Constitution Principle IV**: Resilient External Communication
  - ✅ Automatic retries with exponential backoff
  - ✅ Default retry configuration (3 retries, 1s base delay)
  - ✅ Retries only for transient errors
  - ✅ Non-retryable errors fail immediately
  - ✅ Retry attempts logged

- **Constitution Principle II**: Ports & Adapters Architecture
  - ✅ Client encapsulates external API details
  - ✅ Service layer calls client through interface
  - ✅ No API details leak into domain models

---

## Revision History

| Version | Date       | Changes                                          |
| ------- | ---------- | ------------------------------------------------ |
| 1.0     | 2025-10-19 | Initial contract definition for Polyanet minting |

---

## Notes

- API endpoint and response formats are based on typical REST API patterns
- Actual API may vary; contract should be updated based on API documentation or testing
- Rate limits are handled reactively (no proactive throttling in MVP)
- All retryable errors use exponential backoff per constitution requirements
