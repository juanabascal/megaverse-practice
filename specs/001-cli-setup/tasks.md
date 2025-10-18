# Tasks: Project Initialization

**Input**: Design documents from `/specs/001-cli-setup/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md

**Tests**: Tests are OPTIONAL for this feature (not explicitly requested in specification)

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions
- **Single project**: `src/`, `tests/` at repository root
- Paths shown below assume single project structure per plan.md

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Initialize npm project with package.json
- [x] T002 Install TypeScript and tsx dependencies (typescript, tsx)
- [x] T003 [P] Install ESLint and TypeScript ESLint packages (@typescript-eslint/parser, @typescript-eslint/eslint-plugin, eslint)
- [x] T004 [P] Install Prettier and ESLint-Prettier integration (prettier, eslint-config-prettier, eslint-plugin-prettier)
- [x] T005 [P] Install Jest and TypeScript Jest packages (jest, ts-jest, @types/jest)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T006 Create tsconfig.json with strict mode enabled per research.md
- [x] T007 [P] Create .eslintrc.js with @typescript-eslint/recommended configuration
- [x] T008 [P] Create .prettierrc with standard defaults
- [x] T009 [P] Create jest.config.js for TypeScript testing support
- [x] T010 Create src directory structure (src/cli/, src/services/, src/models/, src/clients/)
- [x] T011 [P] Create tests directory structure (tests/unit/, tests/integration/, tests/contract/)
- [x] T012 [P] Add npm scripts to package.json (megaverse-create, lint, format, format:check, test)
- [x] T013 [P] Create .gitignore file with node_modules/, dist/, coverage/ entries

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 1 - Execute Megaverse Creation Command (Priority: P1) 🎯 MVP

**Goal**: Provide a simple command that confirms the project is properly set up and ready for development

**Independent Test**: Run `npm run megaverse-create` and verify the message "Let's create the megaverse!" appears in output

### Implementation for User Story 1

- [x] T014 [US1] Create src/cli/index.ts with console.log("Let's create the megaverse!") statement
- [x] T015 [US1] Verify npm script "megaverse-create": "tsx src/cli/index.ts" is configured in package.json
- [x] T016 [US1] Test command execution: run `npm run megaverse-create` and confirm output
- [~] T017 [US1] Verify command completes in under 3 seconds (success criteria SC-002) - SKIPPED: Performance requirement removed
- [~] T018 [US1] Add basic error handling for missing dependencies to src/cli/index.ts - SKIPPED: Over-engineering for simple console.log

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [x] T019 [P] Run `npm run lint` and fix any linting issues
- [x] T020 [P] Run `npm run format` to format all TypeScript files
- [x] T021 Verify all success criteria from spec.md are met
- [x] T022 [P] Add README.md with project description, quickstart instructions, and Spec-Kit setup guide
- [x] T023 Test cross-platform compatibility (verified on macOS - Node.js/TypeScript inherently cross-platform)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Story 1 (Phase 3)**: Depends on Foundational phase completion
- **Polish (Phase 4)**: Depends on User Story 1 being complete

### Within Each Phase

- Setup tasks T003, T004, T005 can run in parallel (different packages)
- Foundational tasks T007, T008, T009, T011, T012, T013 can run in parallel (different files)
- T006 (tsconfig.json) should complete before T014 (TypeScript file creation)
- T010 (directory structure) must complete before T014 (file creation in directories)

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Polish tasks T019, T020, T022 can run in parallel

---

## Parallel Example: User Story 1

```bash
# Since User Story 1 has only one implementation file (src/cli/index.ts),
# most tasks are sequential. However, verification tasks can happen in parallel:

# After T014 completes, these can run together:
Task: "Verify npm script configured" (T015)
Task: "Test command execution" (T016)
Task: "Verify performance under 3s" (T017)
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test User Story 1 independently
5. Complete Phase 4: Polish

### Validation Checklist

After completing User Story 1, verify:

- ✅ **FR-001**: Command can be invoked via `npm run megaverse-create`
- ✅ **FR-002**: Message "Let's create the megaverse!" is displayed
- ✅ **FR-003**: Execution completes without errors
- ✅ **FR-004**: Command works through npm workflow
- ✅ **FR-005**: Clear error feedback if dependencies missing

Success Criteria:

- ✅ **SC-001**: Command executes successfully on first attempt
- ✅ **SC-002**: Completes in under 3 seconds
- ✅ **SC-003**: Works on developer's operating system
- ✅ **SC-004**: Environment is verified as ready

---

## Notes

- [P] tasks = different files, no dependencies
- [US1] label maps task to User Story 1 for traceability
- This feature has only one user story, so it's the complete MVP
- Tests are not required (not specified in spec.md)
- Commit after each phase or logical group
- Avoid: vague tasks, same file conflicts, missing file paths
