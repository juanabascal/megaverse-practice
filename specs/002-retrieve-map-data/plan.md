# Implementation Plan: Retrieve Map Data

**Branch**: `002-retrieve-map-data` | **Date**: 2025-10-18 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/002-retrieve-map-data/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Implement map data retrieval functionality to fetch goal map from remote server. The system will use environment-based credentials to authenticate HTTP requests, handle network errors gracefully with automatic retries, and validate retrieved data before making it available. This feature establishes the foundation for all map-related operations by implementing the core read operation with robust error handling and logging.

## Technical Context

**Language/Version**: TypeScript 5.9.3 with Node.js runtime (18+)
**Primary Dependencies**: Native fetch API, dotenv for environment variable management
**Storage**: N/A (environment variables via .env for credentials only)
**Testing**: Jest 30.2.0 with ts-jest
**Target Platform**: Node.js CLI application (macOS/Linux/Windows)
**Project Type**: Single project (existing src/ structure)
**Performance Goals**: Map retrieval within 3 seconds under normal network conditions
**Constraints**: Must handle network timeouts, require retry mechanism with exponential backoff
**Scale/Scope**: Single-user CLI tool, HTTP client with GET operations, environment-based configuration

**Technical Decisions** (see [research.md](./research.md) for details):
- HTTP Client: Native fetch with manual retry implementation (zero external HTTP dependencies)
- Environment Management: dotenv package with custom Config model validation
- Validation: Manual validation in models initially, can migrate to zod if complexity grows
- Error Handling: Custom error classes (ConfigError, ValidationError, NetworkError) for expected failures
- Logging: Simple console logging per constitution (`[Component] Message` format)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Principle I: Spec-Driven Development ✅
- Specification created first (spec.md) focusing on WHAT and WHY
- No implementation details in specification
- All requirements testable and unambiguous
- Success criteria are measurable and technology-agnostic

### Principle II: Ports & Adapters Architecture ✅
- Business logic (MapService) will be adapter-agnostic
- HTTP client in clients/ folder - separate from business logic
- CLI adapter remains thin - delegates to service layer
- Core logic independent of CLI, ready for future API adapters

### Principle III: Self-Validating Models ✅
- Map model will validate retrieved data structure
- Credentials model will validate environment configuration
- Invalid data will fail fast with clear error messages

### Principle IV: Resilient External Communication ✅
- HTTP client will implement automatic retries with exponential backoff
- Default: 3 retries with 1s base delay (1s, 2s, 4s)
- Retry only transient errors (network issues, 5xx, rate limits)
- Non-retryable errors (4xx except 429) fail immediately
- All retry attempts will be logged

### Principle V: Test Coverage ⚠️
- Tests are optional per constitution unless required in specification
- Specification does not explicitly require tests
- However, client retry logic and model validation should be tested for reliability
- **Decision**: Include unit tests for HTTP client retry behavior and model validation

**GATE STATUS**: ✅ PASSED - All principles aligned, proceeding to Phase 0

---

**POST-DESIGN RE-EVALUATION**: ✅ PASSED

After completing Phase 1 design (data models, contracts, quickstart), all constitutional principles remain satisfied:

- ✅ **Principle II**: Architecture maintains clear separation - HttpClient in clients/, MapService in services/, Map/Config in models/, CLI in cli/
- ✅ **Principle III**: All models self-validate - Config validates env vars, Map validates goal structure, both fail fast
- ✅ **Principle IV**: HttpClient implements retry logic with exponential backoff (3 retries, 1s base delay) for transient errors only
- ✅ **Code Quality**: Uses TypeScript strict mode, native fetch (minimal dependencies), simple console logging per constitution
- ✅ **Error Handling**: Custom error classes (ConfigError, ValidationError, NetworkError) for expected failures as specified in constitution

**No violations introduced during design phase.**

## Project Structure

### Documentation (this feature)

```
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```
src/
├── cli/
│   └── index.ts           # CLI entry point (existing) - will be updated to call MapService
├── clients/
│   └── HttpClient.ts      # New: Generic HTTP client with retry logic
├── models/
│   ├── Map.ts             # New: Map domain model with validation
│   └── Config.ts          # New: Configuration model for environment variables
└── services/
    └── MapService.ts      # New: Business logic for map operations

tests/
└── unit/
    ├── HttpClient.test.ts # New: Tests for retry behavior
    ├── Map.test.ts        # New: Tests for map validation
    └── Config.test.ts     # New: Tests for config validation

.env.example               # New: Template for environment variables (no real values)
.env                       # New: Actual credentials (gitignored)
.gitignore                 # Updated: Add .env
```

**Structure Decision**: Using single project structure (Option 1) as this is a CLI application. The existing `src/cli/` folder will be extended with `clients/`, `models/`, and `services/` folders following the Ports & Adapters architecture. The CLI adapter remains thin and delegates to MapService for business logic. HttpClient provides reusable HTTP functionality for future features.

## Complexity Tracking

*No constitutional violations - this section is empty.*

