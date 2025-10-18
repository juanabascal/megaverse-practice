# API Contract: Map Goal Endpoint

**Feature**: 002-retrieve-map-data
**Date**: 2025-10-18
**API Base**: Configured via `API_ENDPOINT` environment variable

## Endpoint: Get Goal Map

Retrieves the goal map for a specific user.

### Request

**Method**: `GET`

**URL Pattern**: `{API_ENDPOINT}/map/{userId}/goal`

**Path Parameters**:

| Parameter | Type   | Required | Description                                   |
| --------- | ------ | -------- | --------------------------------------------- |
| userId    | string | Yes      | User identifier (from `USER_ID` env variable) |

**Query Parameters**: None

**Headers**:

| Header | Value            | Required    |
| ------ | ---------------- | ----------- |
| Accept | application/json | Recommended |

**Request Body**: None (GET request)

**Example Request**:

```http
GET {API_ENDPOINT}/map/{userId}/goal HTTP/1.1
Accept: application/json
```

### Response

#### Success Response (200 OK)

**Status Code**: `200`

**Content-Type**: `application/json`

**Response Body Schema**:

```typescript
{
  goal: unknown[][]  // 2D array representing the map grid
}
```

**Example Response**:

```json
{
  "goal": [
    ["POLYANET", "SPACE", "SPACE"],
    ["SPACE", "SOLOON", "SPACE"],
    ["SPACE", "SPACE", "COMETH"]
  ]
}
```

**Validation**:

- Response must contain `goal` field
- `goal` must be a 2D array (array of arrays)
- `goal` must be non-empty
- All inner arrays must have consistent length (rectangular grid)

#### Error Responses

##### 400 Bad Request

Invalid request format or parameters.

```json
{
  "error": "Invalid user ID format"
}
```

##### 401 Unauthorized

Invalid or missing authentication credentials.

```json
{
  "error": "Unauthorized"
}
```

##### 404 Not Found

User or goal map not found.

```json
{
  "error": "Goal map not found for user"
}
```

##### 429 Too Many Requests

Rate limit exceeded. **This is retryable**.

```json
{
  "error": "Rate limit exceeded"
}
```

**Headers**:

- `Retry-After`: Seconds to wait before retrying (if provided)

##### 500 Internal Server Error

Server-side error. **This is retryable**.

```json
{
  "error": "Internal server error"
}
```

##### 503 Service Unavailable

Service temporarily unavailable. **This is retryable**.

```json
{
  "error": "Service temporarily unavailable"
}
```

### Retry Behavior

The client will automatically retry requests under these conditions:

**Retryable Errors** (3 attempts with exponential backoff: 1s, 2s, 4s):

- Network errors (connection timeout, connection refused, DNS errors)
- HTTP 429 (Too Many Requests)
- HTTP 500 (Internal Server Error)
- HTTP 502 (Bad Gateway)
- HTTP 503 (Service Unavailable)
- HTTP 504 (Gateway Timeout)

**Non-Retryable Errors** (fail immediately):

- HTTP 400 (Bad Request)
- HTTP 401 (Unauthorized)
- HTTP 403 (Forbidden)
- HTTP 404 (Not Found)
- All other 4xx errors except 429

### Timeout

**Request Timeout**: 3 seconds (aligned with performance goal from spec)

If request exceeds timeout, it will be retried if retries remain.

### Error Handling Flow

```
1. Make request with timeout
2. If network error or retryable HTTP status:
   - Log retry attempt
   - Wait with exponential backoff
   - Retry (max 3 attempts)
3. If non-retryable error or max retries exceeded:
   - Throw NetworkError with details
4. If success (200):
   - Parse JSON response
   - Validate structure
   - Return HttpResponse<{ goal: unknown[][] }>
```

## Environment Configuration

The API endpoint and user ID are configured via environment variables:

**Required Environment Variables**:

| Variable     | Example    | Description                              |
| ------------ | ---------- | ---------------------------------------- |
| API_ENDPOINT | <REDACTED> | Base URL for the API (no trailing slash) |
| USER_ID      | <REDACTED> | User identifier                          |

**Configuration Files**:

`.env.example` (committed to git):

```bash
API_ENDPOINT=https://api.example.com
USER_ID=your-user-id-here
```

`.env` (gitignored, user creates):

```bash
API_ENDPOINT=<REDACTED>
USER_ID=<REDACTED>
```

## Security Considerations

1. **Credentials in Environment Variables**:
   - `USER_ID` is sensitive and must never be committed to version control
   - `.env` file must be in `.gitignore`
   - `.env.example` contains only placeholder values

2. **HTTPS Required**:
   - API endpoint must use HTTPS protocol
   - Config validation will reject HTTP URLs

3. **No Credentials in Logs**:
   - User ID must not appear in log messages
   - Error messages must not expose credentials
   - Only log sanitized information (e.g., "Failed to retrieve map" not "Failed for user X")

4. **URL Construction**:
   - User ID must be URL-encoded when constructing request URL
   - Prevents injection attacks via malformed user IDs

## Performance Requirements

From specification Success Criteria:

- **SC-001**: Map retrieval within 3 seconds under normal network conditions
  - Implemented via 3-second request timeout
  - Retries use exponential backoff (1s, 2s, 4s = 7s total maximum retry delay)
  - Total worst case: 3s × 3 attempts + 7s backoff = ~16s maximum

- **SC-004**: System successfully retries transient failures
  - Implemented via automatic retry mechanism
  - Up to 3 attempts for retryable errors
  - Exponential backoff prevents overwhelming server

## Logging Requirements

From specification FR-010:

All retrieval attempts must be logged with:

- Timestamp (automatic in console logs)
- Operation outcome (success/failure)
- Error details if applicable (message, status code if HTTP error)

**Log Examples**:

```
[HttpClient] GET /map/{userId}/goal
[HttpClient] Response status: 200
[HttpClient] Retrying request (attempt 2/3) after 1000ms
[HttpClient] Request failed after 3 attempts: HTTP 500 Internal Server Error
[MapService] Successfully retrieved map (3x3 grid)
[MapService] Failed to retrieve map: Network timeout
```

## Testing Recommendations

Contract tests should verify:

1. **Happy Path**:
   - GET request to correct URL
   - 200 response with valid goal structure
   - Map model validates successfully

2. **Authentication Errors**:
   - 401 response fails immediately (no retry)
   - Clear error message displayed

3. **Network Errors**:
   - Timeout triggers retry
   - Connection refused triggers retry
   - Max 3 attempts before final failure

4. **Rate Limiting**:
   - 429 response triggers retry
   - Exponential backoff applied

5. **Server Errors**:
   - 500 response triggers retry
   - 503 response triggers retry

6. **Invalid Responses**:
   - Missing goal field throws ValidationError
   - Empty goal array throws ValidationError
   - Malformed JSON throws appropriate error
