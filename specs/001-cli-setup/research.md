# Research: Project Initialization

**Feature**: 001-cli-setup
**Date**: 2025-10-18
**Purpose**: Technology selection and best practices for TypeScript CLI project initialization

## Technology Decisions

### Decision 1: TypeScript Execution Runtime

**Decision**: Use `tsx` for running TypeScript files directly

**Rationale**:
- `tsx` provides zero-config TypeScript execution for Node.js
- No build step required during development (faster iteration)
- Supports latest TypeScript features out of the box
- Widely adopted in modern TypeScript projects
- Works seamlessly with npm scripts

**Alternatives Considered**:
- `ts-node`: More established but slower, requires additional configuration
- `esbuild-register`: Fast but less feature-complete for TypeScript execution
- Compile-first approach (tsc): Adds build complexity for simple scripts

### Decision 2: Package Manager

**Decision**: Use `npm` (default Node.js package manager)

**Rationale**:
- Universal - comes bundled with Node.js
- No additional installation required
- Meets constitutional requirement: "standard developer machines without additional setup"
- Project already has package.json initialized
- Sufficient for project needs

**Alternatives Considered**:
- `yarn`: Faster but requires separate installation
- `pnpm`: Most efficient but less universal, additional setup

### Decision 3: TypeScript Configuration

**Decision**: Enable strict mode with all strict type checking options

**Rationale**:
- Constitutional requirement: "Use TypeScript in strict mode with all strict type checking enabled"
- Catches bugs at compile time
- Enforces type safety across codebase
- Industry best practice for new TypeScript projects

**Configuration**:
```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "strictPropertyInitialization": true,
    "noImplicitThis": true,
    "alwaysStrict": true
  }
}
```

### Decision 4: Code Quality Tools

**Decision**: Configure ESLint + Prettier

**Rationale**:
- Constitutional requirement: "Configure ESLint for code quality and consistency, Configure Prettier for automatic code formatting"
- ESLint catches code quality issues and enforces best practices
- Prettier ensures consistent formatting across team
- Both tools are industry standard for TypeScript projects

**ESLint Configuration**:
- Extend `@typescript-eslint/recommended`
- Enable rules for SOLID principles and clean code

**Prettier Configuration**:
- Standard defaults
- Integrate with ESLint to avoid conflicts

**Alternatives Considered**:
- Rome/Biome: Newer all-in-one tool but less mature ecosystem
- TSLint: Deprecated in favor of ESLint

### Decision 5: Testing Framework

**Decision**: Configure Jest for future testing

**Rationale**:
- Most popular testing framework for TypeScript/JavaScript
- Rich ecosystem and extensive documentation
- Supports unit, integration, and contract testing
- Zero-config for most use cases
- Aligns with constitutional test structure (unit/, integration/, contract/)

**Alternatives Considered**:
- Vitest: Faster but newer, smaller ecosystem
- Mocha + Chai: More modular but requires more configuration

### Decision 6: Project Structure

**Decision**: Implement hexagonal architecture from day one

**Rationale**:
- Constitutional requirement: "Ports & Adapters Architecture (Hexagonal Architecture)"
- Easier to establish structure early than refactor later
- Clear separation of concerns from the start
- Supports future addition of adapters (REST API, GraphQL, etc.)

**Structure**:
- `src/cli/`: Adapter layer (thin, delegates to services)
- `src/services/`: Business logic orchestration
- `src/models/`: Domain entities (self-validating)
- `src/clients/`: External API communication

## Best Practices

### npm Scripts Convention

**Pattern**: Use descriptive script names prefixed by domain

Example:
```json
{
  "scripts": {
    "megaverse-create": "tsx src/cli/index.ts"
  }
}
```

**Rationale**:
- Clear intent from script name
- Namespaced to avoid conflicts
- Easy to discover via `npm run`

### Error Handling Strategy

**Pattern**: Use console.error for errors, process.exit(1) for failures

**Rationale**:
- Constitutional logging requirement: "Use simple console logging (console.log, console.error)"
- Standard Node.js practice for CLI tools
- Clear distinction between success (exit 0) and failure (exit 1)

### Console Output

**Pattern**: Use console.log for standard output

**Rationale**:
- Success criteria requires: "displays the confirmation message"
- Standard output stream (stdout) is the correct destination
- Allows piping and redirection if needed

## Implementation Notes

### Minimal Dependencies

For this feature, only essential dependencies:
- `typescript`: Type checking and compilation
- `tsx`: TypeScript execution
- `eslint` + `@typescript-eslint/*`: Linting
- `prettier`: Formatting
- `jest` + `ts-jest`: Testing (infrastructure only)

**Rationale**: Keep dependencies minimal to reduce complexity and installation time

### Configuration Files Location

All config files at repository root:
- `tsconfig.json`
- `.eslintrc.js`
- `.prettierrc`
- `jest.config.js`
- `package.json`

**Rationale**: Standard convention for Node.js projects, expected by tooling

### Entry Point

**File**: `src/cli/index.ts`

**Content**: Minimal - just console.log statement

**Rationale**:
- Satisfies functional requirement FR-002: "display the message 'Let's create the megaverse!'"
- Keeps CLI adapter thin (constitutional principle II)
- Ready for expansion when business logic is needed

## Summary

All technology choices align with constitutional principles and industry best practices. No unresolved clarifications remain. The implementation can proceed to Phase 1: Design & Contracts.
