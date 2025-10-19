# Implementation Plan: Map Parsing and Astral Object Minting

**Branch**: `004-parse-mint-astral-objects` | **Date**: 2025-10-19 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/004-parse-mint-astral-objects/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Transform raw map data into structured astral objects (Space, Polyanet) and enable minting of Polyanet objects to the megaverse via external API. The system will parse map string identifiers ("SPACE", "POLYANET") into typed domain objects with position data, then orchestrate minting operations through a type-aware service that calls the appropriate external API endpoints.

## Technical Context

**Language/Version**: TypeScript 5.9.3 with Node.js (ES2022 target)
**Primary Dependencies**: tsx (for execution), dotenv (for configuration), existing HttpClient (for API communication)
**Storage**: N/A (stateless parsing and minting operations)
**Testing**: Jest 30.2.0 with ts-jest 29.4.5
**Target Platform**: Node.js CLI application (darwin/linux)
**Project Type**: Single project (CLI adapter with domain models and services)
**Performance Goals**: Parse and mint maps of up to 100x100 grid positions within 60 seconds
**Constraints**: External API rate limits (NEEDS CLARIFICATION: specific rate limits unknown), retry logic with exponential backoff (1s, 2s, 4s per constitution)
**Scale/Scope**: Support 2 astral object types initially (Space, Polyanet), extensible to additional types

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Principle I: Spec-Driven Development ✅ PASS
- Specification created and validated before implementation
- Requirements are testable and unambiguous
- Success criteria are measurable and technology-agnostic
- No implementation details in specification

### Principle II: Ports & Adapters Architecture ✅ PASS
- Business logic (parsing, object creation) will be adapter-agnostic
- CLI remains thin adapter, no business logic in CLI layer
- Services orchestrate domain logic without CLI dependencies
- Clients handle external API communication with retry logic
- Architecture supports future adapters (REST API, GraphQL) without core logic changes

### Principle III: Self-Validating Models ✅ PASS
- AstralObject and subclasses will validate position data in constructors
- Invalid positions (negative, out-of-bounds) will fail fast
- Models maintain their own invariants
- Existing Map model follows this pattern

### Principle IV: Resilient External Communication ✅ PASS
- New MegaverseApiClient will implement retry logic with exponential backoff
- Default retry configuration: 3 retries, 1s base delay (1s, 2s, 4s)
- Retry only for transient errors (5xx, network issues, 429 rate limits)
- Non-retryable errors (4xx except 429) fail immediately
- Follows existing HttpClient retry pattern

### Principle V: Test Coverage ✅ PASS
- Model validation tests for AstralObject, Space, Polyanet
- Mapper tests for string identifier conversion
- Service tests for minting orchestration (mock client)
- Client tests for retry and error handling
- Integration tests for end-to-end CLI workflow

**Gate Result**: ✅ ALL GATES PASSED - Proceed to Phase 0

## Project Structure

### Documentation (this feature)

```
specs/004-parse-mint-astral-objects/
├── spec.md              # Feature specification
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
│   └── megaverse-api.md
├── checklists/
│   └── requirements.md  # Specification validation checklist
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```
src/
├── cli/
│   └── index.ts                    # CLI entry point (existing)
├── clients/
│   ├── HttpClient.ts               # Base HTTP client with retry logic (existing)
│   ├── MegaverseApiClient.ts       # NEW: Megaverse API client for minting operations
│   └── types.ts                    # Client types (existing)
├── models/
│   ├── Config.ts                   # Configuration model (existing)
│   ├── Map.ts                      # Map data model (existing)
│   ├── errors.ts                   # Error types (existing)
│   ├── AstralObject.ts             # NEW: Abstract base class for astral objects
│   ├── Space.ts                    # NEW: Space object (no minting)
│   ├── Polyanet.ts                 # NEW: Polyanet object (requires minting)
│   └── AstralObjectMapper.ts       # NEW: Maps string identifiers to objects
└── services/
    ├── MapService.ts               # Map retrieval service (existing)
    └── MegaverseService.ts         # NEW: Minting orchestration service

tests/
├── unit/
│   ├── models/
│   │   ├── AstralObject.test.ts   # NEW: Base class validation tests
│   │   ├── Space.test.ts          # NEW: Space object tests
│   │   ├── Polyanet.test.ts       # NEW: Polyanet object tests
│   │   └── AstralObjectMapper.test.ts  # NEW: Mapper tests
│   ├── clients/
│   │   └── MegaverseApiClient.test.ts  # NEW: Client retry/error tests
│   └── services/
│       └── MegaverseService.test.ts  # NEW: Service orchestration tests
└── integration/
    └── mint-workflow.test.ts      # NEW: End-to-end CLI minting test
```

**Structure Decision**: Single project structure (Option 1) is appropriate for this CLI application. All business logic resides in models/ and services/, with cli/ serving as a thin adapter. The existing structure already follows ports and adapters architecture, with HttpClient providing resilient external communication. This feature extends the existing structure with new models (astral objects), a new client (MegaverseApiClient), and a new service (MegaverseService) for minting orchestration.

## Complexity Tracking

*No constitutional violations - this section is empty.*

---

## Post-Design Constitution Check

*Re-evaluation after Phase 1 design completion*

### Principle I: Spec-Driven Development ✅ PASS
- ✅ Specification remained free of implementation details throughout design
- ✅ Design artifacts (data-model, contracts, quickstart) derive from specification
- ✅ All functional requirements from spec mapped to design components
- ✅ Success criteria remain measurable and technology-agnostic

### Principle II: Ports & Adapters Architecture ✅ PASS
- ✅ **Data Model**: AstralObject hierarchy is adapter-agnostic (no CLI/HTTP dependencies)
- ✅ **Service Layer**: MegaverseService orchestrates pure business logic (parsing, minting workflow)
- ✅ **Client Layer**: MegaverseApiClient encapsulates external API details
- ✅ **CLI Adapter**: Remains thin, delegates to service layer
- ✅ Future adapters (REST API, GraphQL) can reuse MegaverseService without modification
- ✅ No business logic leak into adapters or clients

### Principle III: Self-Validating Models ✅ PASS
- ✅ **AstralObject**: Validates position in constructor (row/column non-negative)
- ✅ **Space/Polyanet**: Inherit validation, maintain own invariants
- ✅ **AstralObjectMapper**: Validates string identifiers, throws ValidationError for unknowns
- ✅ Fail fast strategy: Invalid data rejected at object creation
- ✅ Clear error messages: ValidationError with descriptive text

### Principle IV: Resilient External Communication ✅ PASS
- ✅ **MegaverseApiClient**: Implements retry with exponential backoff (1s, 2s, 4s)
- ✅ **Max Retries**: 3 attempts per constitution requirement
- ✅ **Retry Logic**: Only transient errors (429, 5xx, network issues)
- ✅ **Non-Retryable**: 4xx errors (except 429) fail immediately
- ✅ **Logging**: All retry attempts logged with context
- ✅ **API Contract**: Documented in contracts/megaverse-api.md

### Principle V: Test Coverage ✅ PASS
- ✅ **Unit Tests**: Defined for all models (AstralObject, Space, Polyanet, Mapper)
- ✅ **Client Tests**: Retry and error handling tests for MegaverseApiClient
- ✅ **Service Tests**: Minting orchestration tests for MegaverseService (with mocks)
- ✅ **Integration Tests**: End-to-end CLI workflow test (mint-workflow.test.ts)
- ✅ **Coverage**: All critical business logic and integration points covered

### Code Quality Standards ✅ PASS
- ✅ **SOLID Principles**:
  - Single Responsibility: Each class has one clear purpose
  - Open/Closed: Polymorphic getMintData() allows extension without modification
  - Liskov Substitution: Space and Polyanet are substitutable for AstralObject
  - Interface Segregation: Clean interfaces (no bloated abstractions)
  - Dependency Inversion: Service depends on client abstraction, not implementation
- ✅ **Clean Code**: Self-documenting names (AstralObject, getMintData, mintPolyanet)
- ✅ **TypeScript Strict Mode**: All types defined, no `any` types in design
- ✅ **Error Handling**: Clear exceptions for unexpected, Result pattern not needed (fail fast)
- ✅ **Dependency Injection**: Constructor injection for MegaverseService (client dependency)

**Post-Design Gate Result**: ✅ ALL GATES PASSED - Ready for Phase 2 (Task Generation)

**Design Quality Summary**:
- Architecture maintains clean separation between domain, service, and infrastructure layers
- All constitutional principles upheld without exceptions or violations
- Design is extensible (new astral types easily added)
- Design is testable (all components have clear interfaces for mocking)
- Design follows existing codebase patterns (Config, Map, HttpClient)

---

## Phase 2: Next Steps

The planning phase is complete. Proceed with `/speckit.tasks` to generate the implementation task list.

**Generated Artifacts**:
- ✅ plan.md - Implementation plan (this file)
- ✅ research.md - Research decisions and rationale
- ✅ data-model.md - Entity definitions and relationships
- ✅ contracts/megaverse-api.md - External API contract
- ✅ quickstart.md - Usage guide and examples

**Ready For**:
- `/speckit.tasks` - Generate ordered implementation tasks
- `/speckit.implement` - Execute implementation (after tasks generated)

