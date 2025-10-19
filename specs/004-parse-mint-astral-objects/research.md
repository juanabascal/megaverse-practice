# Research: Map Parsing and Astral Object Minting

**Feature**: 004-parse-mint-astral-objects
**Date**: 2025-10-19
**Status**: Completed

## Research Questions

### 1. API Rate Limits for External Minting Service

**Question**: What are the specific rate limits for the Megaverse API?

**Research Findings**:
- External API rate limits are not documented in the specification
- Standard practice: Implement defensive rate limiting on the client side
- Common API rate limit patterns:
  - 100 requests per minute (1.67 req/s)
  - 1000 requests per hour (16.7 req/s)
  - 429 Too Many Requests response with Retry-After header

**Decision**: Implement client-side rate limit handling with retry logic

**Rationale**:
- Without explicit API documentation, we must handle 429 responses gracefully
- The existing HttpClient retry pattern already covers 429 errors
- The exponential backoff strategy (1s, 2s, 4s) provides sufficient time between retries
- Client will respect Retry-After headers when present in 429 responses

**Alternatives Considered**:
1. **Hard-code rate limit assumptions**: Rejected - could lead to unnecessary delays or API violations
2. **No rate limiting**: Rejected - could cause API blocks and service degradation
3. **Adaptive rate limiting**: Deferred - over-engineering for initial implementation

### 2. Object-Oriented Design Pattern for Astral Object Type Dispatch

**Question**: What's the best pattern for handling type-specific minting logic (Polyanet mints, Space is no-op)?

**Research Findings**:
- Polymorphism: Each object knows how to mint itself (Strategy pattern)
- Type checking: Service checks type and dispatches to appropriate method
- Visitor pattern: External visitor determines minting behavior
- Command pattern: Objects return command objects for execution

**Decision**: Use polymorphism with abstract method in AstralObject base class

**Rationale**:
- Aligns with Self-Validating Models principle (models own their behavior)
- Simple and extensible - new object types override the minting method
- No type checking required in service layer
- Clear separation of concerns - each object type knows its minting requirements

**Pattern**:
```
abstract class AstralObject {
  abstract getMintData(): MintData | null;
}

class Space extends AstralObject {
  getMintData(): null { return null; } // No minting
}

class Polyanet extends AstralObject {
  getMintData(): MintData { return { type: 'polyanet', row, column }; }
}
```

**Alternatives Considered**:
1. **Type checking in service**: Rejected - violates open/closed principle, harder to extend
2. **Visitor pattern**: Rejected - over-engineering for current scope
3. **Command pattern**: Rejected - adds unnecessary abstraction layer

### 3. Map Identifier to Object Mapping Strategy

**Question**: How should we map string identifiers ("SPACE", "POLYANET") to object instances?

**Research Findings**:
- Factory pattern: Factory method creates objects based on string identifiers
- Registry pattern: Map of string → constructor functions
- Strategy map: Object literal mapping strings to factory functions
- Builder pattern: Fluent API for object construction

**Decision**: Use Factory pattern with static factory method

**Rationale**:
- Clear, testable, and follows established patterns
- Centralized mapping logic in AstralObjectMapper class
- Easy to extend with new object types
- Type-safe with TypeScript discriminated unions

**Pattern**:
```
class AstralObjectMapper {
  static fromMapString(identifier: string, row: number, column: number): AstralObject {
    switch (identifier) {
      case 'SPACE': return new Space(row, column);
      case 'POLYANET': return new Polyanet(row, column);
      default: throw new ValidationError(`Unknown object type: ${identifier}`);
    }
  }
}
```

**Alternatives Considered**:
1. **Registry with constructor map**: Rejected - less type-safe, harder to validate at compile time
2. **Builder pattern**: Rejected - unnecessary complexity for simple object creation
3. **String literals everywhere**: Rejected - error-prone, no centralized validation

### 4. Minting Service Error Handling Strategy

**Question**: How should the MegaverseService handle partial failures when minting multiple objects?

**Research Findings**:
- Fail fast: Stop on first error, return error to caller
- Collect errors: Continue minting, collect all errors, return aggregated results
- Resilient minting: Retry failed mints, log errors, continue with successful ones
- Transactional: All-or-nothing approach (not supported by external API)

**Decision**: Fail fast on first error

**Rationale**:
- Simpler implementation for MVP
- Clear error reporting - caller knows exactly which object failed
- Aligns with existing error handling patterns in the codebase
- Transactional minting not supported by external API (no rollback capability)
- Can be enhanced in future iterations with batch error collection if needed

**Error Flow**:
```
1. Parse map → AstralObject[]
2. For each object:
   - Get mint data
   - If null (Space), skip
   - If data exists, call client
   - If client fails, propagate error immediately
3. Return success or throw first error encountered
```

**Alternatives Considered**:
1. **Collect all errors**: Rejected - more complex, user needs to handle array of errors
2. **Resilient with retries**: Rejected - retry logic already in HttpClient layer
3. **Transactional**: Rejected - external API doesn't support rollback

### 5. Position Validation Strategy

**Question**: Should position validation happen at map parse time or object construction time?

**Research Findings**:
- Parse time: Validate during map parsing before creating objects
- Construction time: Validate in AstralObject constructor (fail fast)
- Service time: Validate before minting in MegaverseService
- Client time: Let API return validation errors

**Decision**: Validate at object construction time (Self-Validating Models)

**Rationale**:
- Follows Constitution Principle III: Self-Validating Models
- Objects maintain their own invariants
- Fail fast prevents invalid state propagation
- Clear error messages at the point of object creation
- Consistent with existing Map model validation pattern

**Validation Rules**:
- Row and column must be non-negative integers
- Validation happens in AstralObject constructor
- ValidationError thrown for invalid positions
- No upper bound validation (API will enforce its own limits)

**Alternatives Considered**:
1. **Parse time validation**: Rejected - violates self-validating models principle
2. **Service layer validation**: Rejected - models should own their validation
3. **API-only validation**: Rejected - fails too late, wastes API calls

### 6. CLI Integration Strategy

**Question**: How should the CLI integrate the new minting workflow?

**Research Findings**:
- New command: Add separate "mint" command (e.g., `npm run megaverse-mint`)
- Extend existing: Enhance current CLI entry point with minting capability
- Subcommands: Use CLI framework for command routing (e.g., yargs, commander)
- Interactive: Prompt user for confirmation before minting

**Decision**: Extend existing CLI entry point with automatic minting

**Rationale**:
- Simple integration with existing script (`npm run megaverse-create`)
- Follows single responsibility - CLI orchestrates the complete workflow
- No additional CLI framework dependencies needed for MVP
- User can control behavior through script name or future flags

**Integration Flow**:
```
1. CLI retrieves map (existing MapService.getGoal())
2. Parse map into AstralObject[] (new AstralObjectMapper)
3. Mint all objects (new MegaverseService.mintAll())
4. Log results to console
```

**Alternatives Considered**:
1. **Separate command**: Rejected - adds complexity, user must run two commands
2. **CLI framework**: Rejected - over-engineering for current scope, can add later
3. **Interactive prompts**: Deferred - adds dependency, better for future enhancement

## Summary

All research questions resolved. Key decisions:
1. Handle API rate limits reactively through retry logic and 429 responses
2. Use polymorphism (abstract method) for type-specific minting behavior
3. Factory pattern for string identifier → object mapping
4. Fail fast error handling for minting operations
5. Self-validating models with position validation in constructors
6. Extend existing CLI entry point for seamless minting workflow

These decisions align with the project constitution and existing codebase patterns while maintaining simplicity and extensibility for future enhancements.

## Next Steps

Proceed to Phase 1: Design & Contracts
- Generate data-model.md with entity definitions
- Create contracts/ with API specifications
- Generate quickstart.md with usage examples
- Update agent context
