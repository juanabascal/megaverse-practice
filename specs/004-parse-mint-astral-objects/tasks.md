# Tasks: Map Parsing and Astral Object Minting

**Input**: Design documents from `/specs/004-parse-mint-astral-objects/`
**Prerequisites**: plan.md, spec.md, data-model.md, contracts/megaverse-api.md, research.md

**Tests**: Test tasks included per Constitution Principle V requirement for test coverage

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions
- Single project: `src/`, `tests/` at repository root
- Project uses TypeScript 5.9.3 with Node.js
- Testing with Jest 30.2.0 and ts-jest 29.4.5

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Prepare configuration infrastructure needed by all user stories

- [ ] T001 [P] Update Config model to support USER_ID_KEY in src/models/Config.ts
- [ ] T002 [P] Add MintData type definition in src/models/types.ts (if not exists) or src/clients/types.ts

**Checkpoint**: Configuration infrastructure ready for model and service development

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core domain models that ALL user stories depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T003 [P] Create abstract AstralObject base class with position validation in src/models/AstralObject.ts
- [ ] T004 [P] Create Space model extending AstralObject in src/models/Space.ts
- [ ] T005 [P] Create Polyanet model extending AstralObject in src/models/Polyanet.ts
- [ ] T006 Create AstralObjectMapper factory class in src/models/AstralObjectMapper.ts (depends on T003, T004, T005)

**Checkpoint**: Foundation ready - all astral object models exist and can be instantiated independently

---

## Phase 3: User Story 1 - Parse Map Data into Domain Objects (Priority: P1) 🎯 MVP

**Goal**: Transform raw map data into structured Space and Polyanet objects with validated positions

**Independent Test**: Retrieve map data and verify each grid position is represented by the correct object type with accurate position coordinates

### Tests for User Story 1

**NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T007 [P] [US1] Unit test for AstralObject validation in tests/unit/models/AstralObject.test.ts
- [ ] T008 [P] [US1] Unit test for Space model in tests/unit/models/Space.test.ts
- [ ] T009 [P] [US1] Unit test for Polyanet model in tests/unit/models/Polyanet.test.ts
- [ ] T010 [P] [US1] Unit test for AstralObjectMapper factory in tests/unit/models/AstralObjectMapper.test.ts

### Implementation for User Story 1

- [ ] T011 [US1] Verify AstralObject implements position validation (non-negative integers) in src/models/AstralObject.ts
- [ ] T012 [US1] Verify Space.getMintData() returns null in src/models/Space.ts
- [ ] T013 [US1] Verify Polyanet.getMintData() returns {row, column} in src/models/Polyanet.ts
- [ ] T014 [US1] Verify AstralObjectMapper maps "SPACE" and "POLYANET" identifiers in src/models/AstralObjectMapper.ts
- [ ] T015 [US1] Add error handling for unknown identifiers in AstralObjectMapper in src/models/AstralObjectMapper.ts
- [ ] T016 [US1] Add logging for object creation in AstralObjectMapper in src/models/AstralObjectMapper.ts

**Checkpoint**: At this point, map data can be fully parsed into domain objects independently

---

## Phase 4: User Story 2 - Mint Polyanet Objects to the Megaverse (Priority: P2)

**Goal**: Enable minting of Polyanet objects to external API while skipping Space objects

**Independent Test**: Provide Polyanet objects and verify minting requests are sent with correct position data, while Space objects are skipped

### Tests for User Story 2

- [ ] T017 [P] [US2] Unit test for MegaverseApiClient retry logic in tests/unit/clients/MegaverseApiClient.test.ts
- [ ] T018 [P] [US2] Unit test for MegaverseApiClient error handling in tests/unit/clients/MegaverseApiClient.test.ts
- [ ] T019 [P] [US2] Unit test for MegaverseService minting orchestration in tests/unit/services/MegaverseService.test.ts

### Implementation for User Story 2

- [ ] T020 [P] [US2] Create MegaverseApiClient with mintPolyanet method in src/clients/MegaverseApiClient.ts
- [ ] T021 [US2] Implement retry logic with exponential backoff (1s, 2s, 4s) in MegaverseApiClient in src/clients/MegaverseApiClient.ts
- [ ] T022 [US2] Implement error handling for retryable errors (429, 5xx, network) in MegaverseApiClient in src/clients/MegaverseApiClient.ts
- [ ] T023 [US2] Implement immediate failure for non-retryable errors (4xx except 429) in MegaverseApiClient in src/clients/MegaverseApiClient.ts
- [ ] T024 [US2] Add retry attempt logging in MegaverseApiClient in src/clients/MegaverseApiClient.ts
- [ ] T025 [US2] Implement Retry-After header handling in MegaverseApiClient in src/clients/MegaverseApiClient.ts
- [ ] T026 [P] [US2] Create MegaverseService with mintAll method in src/services/MegaverseService.ts
- [ ] T027 [US2] Implement type-aware minting logic (call getMintData, skip if null) in MegaverseService in src/services/MegaverseService.ts
- [ ] T028 [US2] Add error propagation (fail fast on first error) in MegaverseService in src/services/MegaverseService.ts
- [ ] T029 [US2] Add logging for minting operations in MegaverseService in src/services/MegaverseService.ts

**Checkpoint**: At this point, Polyanets can be independently minted via MegaverseService

---

## Phase 5: User Story 3 - Execute Complete Map Minting from CLI (Priority: P3)

**Goal**: Execute full workflow (retrieve, parse, mint) from command line in single operation

**Independent Test**: Run CLI command and verify complete map is retrieved, parsed, and minted successfully

### Tests for User Story 3

- [ ] T030 [US3] Integration test for end-to-end CLI minting workflow in tests/integration/mint-workflow.test.ts

### Implementation for User Story 3

- [ ] T031 [US3] Update CLI entry point to orchestrate full workflow in src/cli/index.ts
- [ ] T032 [US3] Integrate MapService.getGoal() call in CLI in src/cli/index.ts
- [ ] T033 [US3] Integrate AstralObjectMapper parsing in CLI in src/cli/index.ts
- [ ] T034 [US3] Integrate MegaverseService.mintAll() call in CLI in src/cli/index.ts
- [ ] T035 [US3] Add progress logging to CLI (parsing, minting progress) in src/cli/index.ts
- [ ] T036 [US3] Add error handling and reporting in CLI in src/cli/index.ts

**Checkpoint**: All user stories are now functional - complete end-to-end workflow operational

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories or enhance overall quality

- [ ] T037 [P] Add JSDoc comments to all public methods in src/models/, src/services/, src/clients/
- [ ] T038 [P] Run ESLint and fix any issues across all new files
- [ ] T039 [P] Run Prettier and format all new TypeScript files
- [ ] T040 [P] Verify all new code follows TypeScript strict mode
- [ ] T041 Review and validate error messages for clarity across all components
- [ ] T042 Verify Constitution Principle compliance (self-validating models, ports & adapters, resilient communication)
- [ ] T043 Run full test suite and verify all tests pass
- [ ] T044 Test quickstart.md examples manually

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup (T001-T002) completion - BLOCKS all user stories
- **User Stories (Phase 3-5)**: All depend on Foundational phase (T003-T006) completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Polish (Phase 6)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - Independent of US1 (uses US1's models but doesn't modify them)
- **User Story 3 (P3)**: Requires US1 (parsing) and US2 (minting) to be complete for full workflow

### Within Each User Story

- Tests MUST be written and FAIL before implementation
- Models before services (Foundation provides models for US1)
- Services before CLI integration
- Core implementation before logging/error handling enhancements
- Story complete before moving to next priority

### Parallel Opportunities

#### Setup Phase (Phase 1)
- T001 and T002 can run in parallel (different files)

#### Foundational Phase (Phase 2)
- T003, T004, T005 can run in parallel (AstralObject, Space, Polyanet)
- T006 depends on T003-T005 completion

#### User Story 1 Tests
- T007, T008, T009, T010 can all run in parallel

#### User Story 2 Implementation
- T020 (MegaverseApiClient) and T026 (MegaverseService) can start in parallel
- T021-T025 are sequential within MegaverseApiClient
- T027-T029 are sequential within MegaverseService

#### Polish Phase (Phase 6)
- T037, T038, T039, T040 can all run in parallel (different concerns)

---

## Parallel Example: User Story 1 Tests

```bash
# Launch all tests for User Story 1 together:
Task: "Unit test for AstralObject validation in tests/unit/models/AstralObject.test.ts"
Task: "Unit test for Space model in tests/unit/models/Space.test.ts"
Task: "Unit test for Polyanet model in tests/unit/models/Polyanet.test.ts"
Task: "Unit test for AstralObjectMapper factory in tests/unit/models/AstralObjectMapper.test.ts"
```

## Parallel Example: User Story 2 Core Implementation

```bash
# These can start in parallel (different files):
Task: "Create MegaverseApiClient with mintPolyanet method in src/clients/MegaverseApiClient.ts"
Task: "Create MegaverseService with mintAll method in src/services/MegaverseService.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001-T002)
2. Complete Phase 2: Foundational (T003-T006) - CRITICAL
3. Complete Phase 3: User Story 1 (T007-T016)
4. **STOP and VALIDATE**: Test User Story 1 independently - verify map parsing works
5. Deploy/demo parsing functionality if ready

**MVP Value**: Users can retrieve and parse maps into structured domain objects

### Incremental Delivery

1. Complete Setup + Foundational → All models ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP! - Parsing works)
3. Add User Story 2 → Test independently → Deploy/Demo (Minting works)
4. Add User Story 3 → Test independently → Deploy/Demo (Full CLI workflow)
5. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup (Phase 1) together
2. Team completes Foundational (Phase 2) together - CRITICAL GATE
3. Once Foundational is done:
   - Developer A: User Story 1 (Parsing) - T007-T016
   - Developer B: User Story 2 (Minting) - T017-T029
   - Developer C: User Story 3 (CLI Integration) - waits for US1 & US2
4. US1 and US2 complete independently, then US3 integrates them

---

## Task Count Summary

- **Phase 1 (Setup)**: 2 tasks
- **Phase 2 (Foundational)**: 4 tasks
- **Phase 3 (User Story 1 - Parse)**: 10 tasks (4 tests + 6 implementation)
- **Phase 4 (User Story 2 - Mint)**: 13 tasks (3 tests + 10 implementation)
- **Phase 5 (User Story 3 - CLI)**: 7 tasks (1 test + 6 implementation)
- **Phase 6 (Polish)**: 8 tasks
- **Total**: 44 tasks

### Parallel Opportunities
- Phase 1: 2 tasks can run in parallel (100%)
- Phase 2: 3 out of 4 tasks can run in parallel (75%)
- User Story 1 Tests: 4 tests can run in parallel (100%)
- User Story 2: 2 core implementations can start in parallel
- Polish: 4 tasks can run in parallel (50%)

---

## Notes

- [P] tasks = different files, no dependencies within phase
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Verify tests fail before implementing (TDD approach)
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Constitution principles upheld: Self-validating models (US1), Resilient communication (US2), Ports & Adapters (all)
- Tests ensure critical business logic and integration points are covered per Principle V
