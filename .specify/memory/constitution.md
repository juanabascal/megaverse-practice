<!--
Sync Impact Report
==================
Version: 1.0.0 → 1.1.0 (Add commit message standards)

Modified Principles:
- N/A (No existing principles modified)

Added Sections:
- Code Quality Standards > Commit Messages: New subsection with conventional commit format requirements

Removed Sections:
- N/A

Templates Requiring Updates:
✅ .specify/templates/plan-template.md - No changes required
✅ .specify/templates/spec-template.md - No changes required
✅ .specify/templates/tasks-template.md - No changes required
✅ CLAUDE.md - Updated with commit message guidelines section

Follow-up TODOs:
- None
-->

# Megaverse Constitution

## Core Principles

### I. Spec-Driven Development (NON-NEGOTIABLE)

Every feature MUST begin with a specification before any implementation:
- Specifications focus on WHAT and WHY, never HOW
- Written for business stakeholders, not developers
- No implementation details (languages, frameworks, APIs) in specifications
- All requirements MUST be testable and unambiguous
- Success criteria MUST be measurable and technology-agnostic
- Maximum 3 `[NEEDS CLARIFICATION]` markers per specification
- Make informed guesses based on industry standards when details are unclear

**Rationale**: Spec-driven development ensures alignment between business needs and technical implementation, reduces rework from misunderstood requirements, and creates a single source of truth for what the feature should accomplish independent of how it's built.

### II. Ports & Adapters Architecture (Hexagonal Architecture)

The system MUST maintain clean separation between business logic and external concerns:
- Business logic MUST be adapter-agnostic (no dependencies on CLI, HTTP, or other I/O mechanisms)
- All adapters (CLI, REST API, GraphQL, message queues, etc.) are at the same architectural level
- Adapters MUST be thin - no business logic in adapters
- Define port interfaces that adapters implement
- Core domain logic MUST NOT depend on specific adapters or frameworks
- Keep the system open for additional adapters without modifying core logic

**Rationale**: Hexagonal architecture enables the system to be driven by different inputs (CLI, API, events) and tested in isolation. It protects business logic from infrastructure changes and allows the system to evolve independently in different dimensions.

### III. Self-Validating Models

All domain models MUST validate their own invariants:
- Validation MUST happen in the constructor or factory method
- Invalid data MUST fail fast with clear error messages
- Models are responsible for maintaining their own consistency
- Use validation libraries (e.g., zod, joi) for complex validation
- Validation rules derive from functional requirements in specifications

**Rationale**: Self-validating models prevent invalid states from propagating through the system, making bugs easier to catch and debug. They encode business rules in a single, testable location and serve as executable documentation of domain constraints.

### IV. Resilient External Communication

All external clients MUST implement automatic retries with exponential backoff:
- Default retry configuration: 3 retries with 1 second base delay (1s, 2s, 4s)
- Retries MUST only happen for transient errors (network issues, 5xx errors, rate limits)
- Non-retryable errors (4xx except 429) MUST fail immediately
- Clients MUST log retry attempts for debugging
- External communication failures MUST be handled gracefully with clear error context

**Rationale**: Distributed systems face transient failures. Automatic retries with exponential backoff increase reliability without manual intervention while preventing cascade failures through backoff. Proper retry logic is a non-negotiable aspect of production-ready systems.

### V. Test Coverage

Tests MUST cover critical business logic and integration points:
- Models MUST have validation tests
- Clients MUST have retry and error handling tests
- Mock external dependencies in unit tests
- Integration tests MUST verify end-to-end flows
- Tests are optional per feature unless explicitly required in specification
- When included, tests MUST be written first (TDD approach)

**Rationale**: Testing critical paths ensures the system behaves correctly and catches regressions early. While not every feature requires comprehensive tests, critical business logic and external integrations must be validated to maintain system reliability.

## Code Quality Standards

The codebase MUST adhere to these quality standards:

### SOLID Principles
- Follow all SOLID principles (Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion)
- Keep functions small and focused on a single responsibility
- Prefer composition over inheritance

### Clean Code
- Write self-documenting code with meaningful names
- Use clear variable and function names that express intent
- Only include comments that explain WHY, not WHAT
- Code should be self-descriptive through naming and structure
- Comment critical business logic or non-obvious decisions

### TypeScript Configuration
- Use TypeScript in strict mode with all strict type checking enabled
- Configure ESLint for code quality and consistency
- Configure Prettier for automatic code formatting
- No `any` types unless absolutely necessary (and documented why)

### Code Style
- Use `async/await` over raw promises
- Use `const` by default, `let` only when reassignment needed
- Prefer declarative over imperative programming
  - Use array methods (`.map()`, `.filter()`, `.every()`, `.some()`, `.find()`) instead of for loops
  - Use functional composition where appropriate
  - Avoid mutation and side effects in loops
- Use destructuring for cleaner object and array access
- Use arrow functions for callbacks and short functions

### Error Handling
- Use exceptions for unexpected errors (programmer errors, infrastructure failures)
- Use Result pattern for expected failures (validation errors, business rule violations)
- Provide clear, actionable error messages
- Include context in errors (what operation failed, relevant data)
- Handle errors at appropriate boundaries (don't catch and ignore)

### Dependency Injection
- Use constructor injection for all dependencies
- Dependencies should be injected as interfaces/abstractions, not concrete implementations
- Keep constructors simple - only assign dependencies, don't execute logic
- Factories can be used to simplify object creation with multiple dependencies

### Logging
- Use simple console logging (console.log, console.error)
- Log important events: startup, API calls, retries, errors
- Include relevant context in log messages
- Use consistent log format: `[Component] Message`

### Commit Messages
- Keep commit messages concise and focused
- Use conventional commit format: `type: brief description`
- Types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`
- Description should be clear in under 72 characters
- Avoid verbose explanations in the summary line
- Use commit body for additional context if needed (optional)

**Rationale**: Concise commit messages improve git log readability and make it easier to understand project history at a glance. Conventional commit format enables automated tooling and clear categorization of changes.

## Development Workflow

### Spec-Kit Workflow Steps

1. **Specify**: Use `/speckit.specify <feature description>` to create a specification
2. **Clarify**: Resolve any `[NEEDS CLARIFICATION]` markers through questions
3. **Plan**: Generate implementation plan with technical details
4. **Implement**: Execute the plan with code implementation
5. **Validate**: Verify against success criteria and acceptance tests

### Project Structure

The codebase follows this structure:
```
/
├── src/
│   ├── cli/           # CLI adapter (entry point)
│   ├── clients/       # External API clients and HTTP communication
│   ├── models/        # Domain models and entities
│   └── services/      # Business logic and orchestration
```

Future adapters (api/, graphql/, etc.) will be added as siblings to cli/.

### Folder Responsibilities

- **cli/**: CLI adapter - handles command parsing and user interaction (current entry point)
- **clients/**: Interact with external systems (APIs, databases, etc.) - handle HTTP, retries, API-specific logic
- **models/**: Domain models representing business entities - self-validating
- **services/**: Business logic orchestrating models and clients - adapter-agnostic

### Future Extensibility

Keep the codebase open for:
- REST API adapter
- GraphQL adapter
- Message queue consumers (Kafka, RabbitMQ, etc.)
- WebSocket server

All entry points MUST use the same core services and business logic.

## Governance

This constitution supersedes all other practices and documentation. All development work MUST comply with these principles.

### Amendment Process

1. Amendments MUST be documented with clear rationale
2. Amendments require version bump according to semantic versioning:
   - **MAJOR**: Backward incompatible governance/principle removals or redefinitions
   - **MINOR**: New principle/section added or materially expanded guidance
   - **PATCH**: Clarifications, wording, typo fixes, non-semantic refinements
3. Amendment proposals MUST include migration plan for affected code
4. All stakeholders MUST review and approve constitutional changes

### Compliance Review

1. All pull requests MUST verify compliance with constitution principles
2. Code reviews MUST check for violations:
   - Business logic in adapters (Principle II violation)
   - Non-validated models (Principle III violation)
   - Clients without retry logic (Principle IV violation)
   - Implementation details in specifications (Principle I violation)
3. Complexity that violates principles MUST be explicitly justified in pull request
4. Use CLAUDE.md for runtime development guidance and detailed conventions

### Version Control

- Constitution changes MUST be committed with descriptive messages
- Version number MUST be updated with each amendment
- Ratification and amendment dates MUST be maintained

**Version**: 1.1.0 | **Ratified**: 2025-10-18 | **Last Amended**: 2025-10-18
