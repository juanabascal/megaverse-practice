# Megaverse

A practice project exploring API interactions by building 2D spaces with astral objects like 🪐POLYanets, 🌙SOLoons, and ☄comETHs.

## Prerequisites

- **Node.js 18+** ([download](https://nodejs.org/))
- **npm** (comes with Node.js)

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Run the Application

```bash
npm run megaverse-create
```

You should see:
```
Let's create the megaverse!
```

## Development

### Project Structure

```
src/
├── cli/              # CLI adapter (entry point)
├── clients/          # External API clients
├── models/           # Domain models
└── services/         # Business logic

tests/
├── unit/             # Unit tests
├── integration/      # Integration tests
└── contract/         # Contract tests
```

### Available Scripts

- `npm run megaverse-create` - Run the CLI command
- `npm test` - Run tests with Jest
- `npm run lint` - Lint TypeScript files with ESLint
- `npm run format` - Auto-format code with Prettier
- `npm run format:check` - Check code formatting

### Architecture

This project follows **Hexagonal Architecture** (Ports & Adapters):
- **Adapters** (`src/cli/`): Interface with the outside world
- **Services** (`src/services/`): Business logic orchestration
- **Models** (`src/models/`): Self-validating domain entities
- **Clients** (`src/clients/`): External API communication

### Code Quality

- **TypeScript**: Strict mode enabled
- **ESLint**: Enforces code quality and best practices
- **Prettier**: Maintains consistent code formatting
- **Jest**: Testing framework for unit and integration tests

## AI-Powered Spec-Driven Development with Spec-Kit

This project uses **GitHub Spec-Kit** for AI-assisted spec-driven development. Spec-Kit enables you to work with AI coding assistants (like Claude Code, Cursor, GitHub Copilot, etc.) to build features systematically.

### Setup Spec-Kit

1. **Clone Spec-Kit** (if not already included):
   ```bash
   # Spec-Kit is already set up in .specify/ directory
   ```

2. **Available Commands** (use with your AI assistant):
   - `/speckit.specify <feature description>` - Create feature specification from natural language
   - `/speckit.clarify` - Resolve ambiguities in specifications
   - `/speckit.plan` - Generate technical implementation plan
   - `/speckit.tasks` - Create detailed task breakdown
   - `/speckit.implement` - Execute implementation with AI assistance
   - `/speckit.analyze` - Analyze cross-artifact consistency
   - `/speckit.checklist` - Generate validation checklists
   - `/speckit.constitution` - View project principles and governance

### Spec-Driven Workflow

1. **Specify**: Describe what you want to build in plain language
   ```
   /speckit.specify Add user authentication with email and password
   ```

2. **Clarify**: AI asks targeted questions to resolve any ambiguities
   ```
   /speckit.clarify
   ```

3. **Plan**: Generate technical implementation plan with architecture decisions
   ```
   /speckit.plan
   ```

4. **Tasks**: Create dependency-ordered task list
   ```
   /speckit.tasks
   ```

5. **Implement**: Execute tasks with AI assistance
   ```
   /speckit.implement
   ```

6. **Validate**: Verify against success criteria from the specification

### Why Spec-Kit?

- **Consistent**: All features follow the same structured approach
- **Collaborative**: Business stakeholders can read/approve specs (no technical jargon)
- **Traceable**: Track from user story → spec → plan → tasks → implementation
- **AI-Native**: Designed for AI coding assistants to understand and execute
- **Quality-Focused**: Built-in validation checklists and constitutional compliance

### Learn More

- Spec-Kit Repository: [github.com/spec-kit](https://github.com/spec-kit/spec-kit) (example - replace with actual URL)
- Feature Specifications: See `specs/` directory for examples
- Project Constitution: `.specify/memory/constitution.md`
- Development Guidelines: `CLAUDE.md`

## License

ISC
