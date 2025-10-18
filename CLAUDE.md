# Claude Code Guidelines for Megaverse Project

This document contains architectural decisions, coding conventions, and project-specific rules for the Megaverse project.

## Development Workflow: Spec-Driven Development

This project uses **GitHub Spec-Kit** for spec-driven development. Start with specifications before writing code.

### Spec-Kit Commands

- `/speckit.specify` - Create feature specifications from natural language descriptions
- `/speckit.clarify` - Resolve ambiguities and refine specifications
- `/speckit.plan` - Generate implementation plans from specifications
- `/speckit.implement` - Execute implementation based on plans
- `/speckit.analyze` - Review and analyze specifications
- `/speckit.checklist` - Generate validation checklists
- `/speckit.tasks` - Create task lists from specifications
- `/speckit.constitution` - View project constitution and principles

### Workflow Steps

1. **Specify**: Use `/speckit.specify <feature description>` to create a specification
2. **Clarify**: Resolve any `[NEEDS CLARIFICATION]` markers through questions
3. **Plan**: Generate implementation plan with technical details
4. **Implement**: Execute the plan with code implementation
5. **Validate**: Verify against success criteria and acceptance tests

### Specification Guidelines

- Specifications focus on **WHAT** and **WHY**, never **HOW**
- Written for business stakeholders, not developers
- No implementation details (languages, frameworks, APIs) in specs
- All requirements must be testable and unambiguous
- Success criteria must be measurable and technology-agnostic
- Maximum 3 `[NEEDS CLARIFICATION]` markers per spec
- Make informed guesses based on industry standards when details are unclear

## Project Structure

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

- **cli/**: CLI adapter - the current entry point for the application. Handles command parsing and user interaction.
- **clients/**: Clients that interact with external systems (APIs, databases, etc.). Should handle HTTP requests, retries, and API-specific logic.
- **models/**: Domain models representing business entities. Models are self-validating.
- **services/**: Business logic that orchestrates models and clients. Should be adapter-agnostic.

## Coding Conventions

### General Principles

- Follow **SOLID principles**
- Write **clean, self-documenting code**
- Use **meaningful variable and function names** that express intent
- Keep functions small and focused on a single responsibility
- Prefer composition over inheritance

### Comments

- Only include comments that explain **why**, not **what**
- Code should be self-descriptive through clear naming and structure
- Critical business logic or non-obvious decisions should be commented
- Avoid redundant comments that simply restate the code

### TypeScript Configuration

- Use **TypeScript in strict mode**
- Enable all strict type checking options
- Configure **ESLint** for code quality and consistency
- Configure **Prettier** for automatic code formatting
- No `any` types unless absolutely necessary (and documented why)

### Code Style

- Use **async/await** over raw promises
- Use **const** by default, **let** only when reassignment is needed
- Prefer **functional programming** patterns where appropriate
- Use **destructuring** for cleaner object and array access
- Use **arrow functions** for callbacks and short functions

## Business Logic Rules

### Model Validation

- All models must **self-validate** upon construction
- Validation should happen in the constructor or factory method
- Invalid data should fail fast with clear error messages
- Use validation libraries (e.g., zod, joi) if needed for complex validation

### Client Behavior

- All clients must implement **automatic retries** with **exponential backoff**
- Default retry configuration: **3 retries** with **1 second base delay** (1s, 2s, 4s)
- Retries should only happen for transient errors (network issues, 5xx errors, rate limits)
- Non-retryable errors (4xx except 429) should fail immediately
- Clients should log retry attempts for debugging

## Error Handling

- Use **exceptions for unexpected errors** (programmer errors, infrastructure failures)
- Use **Result pattern for expected failures** (validation errors, business rule violations)
- Provide clear, actionable error messages
- Include context in errors (what operation failed, relevant data)
- Handle errors at appropriate boundaries (don't catch and ignore)

## Dependency Injection

- Use **constructor injection** for all dependencies
- Dependencies should be injected as interfaces/abstractions, not concrete implementations
- Keep constructors simple - only assign dependencies, don't execute logic
- Factories can be used to simplify object creation with multiple dependencies

## Logging

- Use **simple console logging** (console.log, console.error)
- Log important events: startup, API calls, retries, errors
- Include relevant context in log messages
- Use consistent log format: `[Component] Message`

## Commit Messages

Keep commit messages **concise and focused**:

### Format

Use **conventional commit** format:
```
type: brief description

Optional body for additional context
```

### Types

- **feat**: New feature
- **fix**: Bug fix
- **docs**: Documentation changes
- **refactor**: Code refactoring (no functional changes)
- **test**: Adding or updating tests
- **chore**: Maintenance tasks, dependencies, tooling

### Guidelines

- Keep summary line **under 72 characters**
- Start with lowercase after type
- No period at the end of summary
- Be specific but concise
- Use commit body only when additional context is needed

### Examples

**Good**:
```
feat: add user authentication
fix: resolve retry logic for API timeouts
docs: update README with setup instructions
```

**Avoid**:
```
feat: implement CLI setup with TypeScript infrastructure, ESLint, Prettier, Jest testing framework, and comprehensive README with Spec-Kit integration guide
```

## Architecture: Ports and Adapters

- The system uses **Ports and Adapters** (Hexagonal Architecture)
- **CLI is the primary adapter** (entry point)
- Keep the system **open for additional adapters** (REST API, GraphQL, message queues)
- Business logic should be **adapter-agnostic**
- Define **port interfaces** that adapters implement
- Core domain logic should not depend on specific adapters

### Example Structure

```
User → CLI Adapter → Service (Business Logic) → API Client
                                              ↓
                                           Model (Self-validating)
```

All adapters (CLI, future REST API, GraphQL, etc.) are at the same architectural level and interact with the same core services.

## Testing

- Write tests for critical business logic
- Test models validate correctly
- Test clients handle retries and errors properly
- Mock external dependencies in unit tests
- Integration tests should verify end-to-end flows

## Future Extensibility

- Keep the codebase open for:
  - REST API adapter
  - GraphQL adapter
  - Message queue consumers (Kafka, RabbitMQ, etc.)
  - WebSocket server
- All entry points should use the same core services and business logic
- No business logic in adapters - keep them thin
