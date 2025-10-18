# Tasks: Retrieve Map Data

**Input**: Design documents from `/specs/002-retrieve-map-data/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: This feature includes unit tests per Constitution Principle V decision in plan.md

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and dependency management

- [x] T001 Install dotenv dependency with `npm install dotenv`
- [x] T002 [P] Install @types/node dev dependency with `npm install --save-dev @types/node` (if not present)
- [x] T003 [P] Create .env.example file in project root with placeholder values (API_ENDPOINT, USER_ID)
- [x] T004 [P] Update .gitignore to include .env file
- [x] T005 [P] Create src/clients directory
- [x] T006 [P] Create src/models directory
- [x] T007 [P] Create src/services directory
- [x] T008 [P] Create tests/unit directory

**Checkpoint**: Project structure and dependencies ready

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core error classes and types that ALL user stories depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T009 Create src/models/errors.ts with ConfigError class
- [x] T010 [P] Add ValidationError class to src/models/errors.ts
- [x] T011 [P] Add NetworkError class with statusCode and retryable properties to src/models/errors.ts
- [x] T012 [P] Create src/clients/types.ts with HttpResponse<T> interface

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Retrieve Goal Map (Priority: P1) 🎯 MVP

**Goal**: Fetch map data from remote server with valid credentials and display to user

**Independent Test**: Run application with valid .env credentials and verify map data is successfully retrieved with correct dimensions displayed

### Tests for User Story 1

**NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T013 [P] [US1] Create tests/unit/Config.test.ts with test for valid configuration
- [x] T014 [P] [US1] Add test to tests/unit/Config.test.ts for missing API_ENDPOINT throwing ConfigError
- [x] T015 [P] [US1] Add test to tests/unit/Config.test.ts for missing USER_ID throwing ConfigError
- [x] T016 [P] [US1] Add test to tests/unit/Config.test.ts for invalid URL format throwing ConfigError
- [x] T017 [P] [US1] Create tests/unit/Map.test.ts with test for valid goal structure
- [x] T018 [P] [US1] Add test to tests/unit/Map.test.ts for empty goal array throwing ValidationError
- [x] T019 [P] [US1] Add test to tests/unit/Map.test.ts for non-array goal throwing ValidationError
- [x] T020 [P] [US1] Add test to tests/unit/Map.test.ts for inconsistent row lengths throwing ValidationError
- [x] T021 [P] [US1] Create tests/unit/HttpClient.test.ts with test for successful request returning HttpResponse
- [x] T022 [P] [US1] Add test to tests/unit/HttpClient.test.ts for 5xx error retrying 3 times
- [x] T023 [P] [US1] Add test to tests/unit/HttpClient.test.ts for 4xx error (except 429) not retrying
- [x] T024 [P] [US1] Add test to tests/unit/HttpClient.test.ts for exponential backoff timing

### Implementation for User Story 1

- [x] T025 [P] [US1] Create src/models/Config.ts with constructor that loads dotenv and reads API_ENDPOINT from process.env
- [x] T026 [US1] Add USER_ID loading and validation to src/models/Config.ts constructor
- [x] T027 [US1] Add URL format validation (must be valid URL with http/https protocol) to src/models/Config.ts
- [x] T028 [US1] Add readonly getters for apiEndpoint and userId to src/models/Config.ts
- [x] T029 [P] [US1] Create src/models/Map.ts with constructor accepting goal and optional metadata
- [x] T030 [US1] Add goal structure validation to src/models/Map.ts (array of arrays, non-empty, rectangular grid)
- [x] T031 [US1] Add getRowCount() and getColCount() methods to src/models/Map.ts
- [x] T032 [US1] Make Map fields readonly for immutability in src/models/Map.ts
- [x] T033 [US1] Create src/clients/HttpClient.ts with get<T>(url: string) method signature
- [x] T034 [US1] Implement retry logic with exponential backoff in src/clients/HttpClient.ts (3 retries, 1s base delay)
- [x] T035 [US1] Add retryable error detection to src/clients/HttpClient.ts (5xx, 429, network errors)
- [x] T036 [US1] Add non-retryable error handling to src/clients/HttpClient.ts (4xx except 429)
- [x] T037 [US1] Implement native fetch call with 3-second timeout in src/clients/HttpClient.ts
- [x] T038 [US1] Add JSON parsing and HttpResponse<T> return in src/clients/HttpClient.ts
- [x] T039 [US1] Add logging for retry attempts with [HttpClient] prefix in src/clients/HttpClient.ts
- [x] T040 [US1] Create src/services/MapService.ts with getGoal() method
- [x] T041 [US1] Add Config loading in MapService.getGoal() method in src/services/MapService.ts
- [x] T042 [US1] Build API URL with encodeURIComponent for userId in src/services/MapService.ts
- [x] T043 [US1] Call HttpClient.get() and handle response in src/services/MapService.ts
- [x] T044 [US1] Create Map instance from response data in src/services/MapService.ts
- [x] T045 [US1] Add error handling and context to src/services/MapService.ts
- [x] T046 [US1] Update src/cli/index.ts to import and create MapService instance
- [x] T047 [US1] Add async/await call to mapService.getGoal() in src/cli/index.ts
- [x] T048 [US1] Display success message with map dimensions in src/cli/index.ts
- [x] T049 [US1] Add try-catch with error type checking in src/cli/index.ts (ConfigError, ValidationError, NetworkError)
- [x] T050 [US1] Add process.exit(0) for success and process.exit(1) for errors in src/cli/index.ts
- [x] T051 [US1] Run all tests with npm test and verify they pass
- [x] T052 [US1] Create .env file with real credentials (not in git)
- [x] T053 [US1] Manual test: run npm run megaverse-create and verify successful map retrieval with dimensions displayed

**Checkpoint**: User Story 1 complete - map retrieval works end-to-end with valid credentials

---

## Phase 4: User Story 2 - Handle Retrieval Failures Gracefully (Priority: P2)

**Goal**: Provide clear user feedback when map retrieval fails due to network, authentication, or server errors

**Independent Test**: Simulate various failure conditions (missing .env, invalid credentials, network timeout) and verify appropriate error messages are displayed

### Implementation for User Story 2

- [x] T054 [P] [US2] Add ConfigError error message formatting in src/cli/index.ts catch block with "Please check your .env file" hint
- [x] T055 [P] [US2] Add ValidationError error message formatting in src/cli/index.ts catch block
- [x] T056 [P] [US2] Add NetworkError error message formatting in src/cli/index.ts catch block
- [x] T057 [P] [US2] Add generic error fallback message in src/cli/index.ts catch block
- [x] T058 [US2] Add logging for retrieval attempts in src/services/MapService.ts with [MapService] prefix
- [x] T059 [US2] Add logging for successful retrieval with map dimensions in src/services/MapService.ts
- [x] T060 [US2] Add logging for failed retrieval with error details in src/services/MapService.ts
- [x] T061 [US2] Ensure credentials (USER_ID) are never logged in src/services/MapService.ts or src/clients/HttpClient.ts
- [x] T062 [US2] Manual test: remove .env file and verify clear ConfigError message displayed
- [x] T063 [US2] Manual test: use invalid API_ENDPOINT in .env and verify clear error message
- [~] T064 [US2] Manual test: simulate network timeout (disconnect network) and verify clear NetworkError message
- [~] T065 [US2] Manual test: verify all error scenarios show user-friendly messages without exposing credentials

**Checkpoint**: User Story 2 complete - all error scenarios provide clear user feedback

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [x] T066 [P] Verify .env is in .gitignore and not committed
- [x] T067 [P] Verify .env.example has placeholder values only
- [x] T068 [P] Review all console.log statements follow [Component] Message format
- [x] T069 [P] Review all models are immutable (readonly fields, no setters)
- [x] T070 [P] Verify TypeScript strict mode is enabled in tsconfig.json
- [x] T071 Run npm run lint and fix any linting errors
- [x] T072 Run npm run format and verify code formatting
- [x] T073 Verify all success criteria from spec.md (SC-001 through SC-006)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-4)**: All depend on Foundational phase completion
  - User Story 1 (P1) can start after Foundational
  - User Story 2 (P2) can start after User Story 1 (extends error handling)
- **Polish (Phase 5)**: Depends on all user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Depends on User Story 1 completion - Extends existing error handling with better messages and logging

### Within Each User Story

- Tests MUST be written and FAIL before implementation
- Error classes (Phase 2) before models
- Models before services
- Services before CLI integration
- Core implementation before manual testing

### Parallel Opportunities

- All Setup tasks (T001-T008) can run in parallel
- All Foundational tasks (T009-T012) can run in parallel
- All test creation tasks for US1 (T013-T024) can run in parallel
- Model creation tasks (T025-T032) can run in parallel after tests fail
- HttpClient and service implementation must be sequential (dependencies)
- Error message formatting tasks for US2 (T054-T057) can run in parallel
- Logging tasks for US2 (T058-T061) can run in parallel
- All Polish tasks (T066-T073) can run in parallel

---

## Parallel Example: User Story 1 Tests

```bash
# Launch all test creation for User Story 1 together:
Task: "Create tests/unit/Config.test.ts with test for valid configuration"
Task: "Add test to tests/unit/Config.test.ts for missing API_ENDPOINT"
Task: "Add test to tests/unit/Config.test.ts for missing USER_ID"
Task: "Add test to tests/unit/Config.test.ts for invalid URL format"
Task: "Create tests/unit/Map.test.ts with test for valid goal structure"
Task: "Add test to tests/unit/Map.test.ts for empty goal array"
Task: "Add test to tests/unit/Map.test.ts for non-array goal"
Task: "Add test to tests/unit/Map.test.ts for inconsistent row lengths"
Task: "Create tests/unit/HttpClient.test.ts with test for successful request"
Task: "Add test to tests/unit/HttpClient.test.ts for 5xx error retrying"
Task: "Add test to tests/unit/HttpClient.test.ts for 4xx error not retrying"
Task: "Add test to tests/unit/HttpClient.test.ts for exponential backoff timing"
```

## Parallel Example: User Story 1 Models

```bash
# Launch Config and Map model creation together:
Task: "Create src/models/Config.ts with constructor that loads dotenv"
Task: "Create src/models/Map.ts with constructor accepting goal and metadata"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001-T008)
2. Complete Phase 2: Foundational (T009-T012) - CRITICAL
3. Complete Phase 3: User Story 1 (T013-T053)
4. **STOP and VALIDATE**: Test User Story 1 independently with real API
5. Verify map retrieval works end-to-end

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → **MVP COMPLETE** (map retrieval works!)
3. Add User Story 2 → Test independently → Better error handling added
4. Each story adds value without breaking previous functionality

### Test-Driven Development

1. Write ALL tests for a user story first (ensure they FAIL)
2. Implement functionality to make tests pass
3. Run tests frequently during implementation
4. All tests must pass before marking story complete

---

## Notes

- [P] tasks = different files, no dependencies, can run in parallel
- [Story] label maps task to specific user story (US1, US2) for traceability
- Each user story should be independently completable and testable
- Tests must fail before implementing (TDD approach per plan.md decision)
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Success criteria verification happens in Polish phase (T073)
- User Story 2 builds on User Story 1 by adding better error messages and logging
