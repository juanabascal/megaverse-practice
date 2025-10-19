# Data Model: Map Parsing and Astral Object Minting

**Feature**: 004-parse-mint-astral-objects
**Date**: 2025-10-19
**Status**: Design Complete

## Overview

This document defines the domain models for parsing map data into astral objects and orchestrating their minting. The design follows the Self-Validating Models principle (Constitution III) and supports the Ports & Adapters architecture (Constitution II).

## Entity Definitions

### AstralObject (Abstract Base Class)

**Purpose**: Base class for all objects that can exist in the megaverse grid.

**Attributes**:

- `row: number` - The row position in the grid (0-indexed, non-negative)
- `column: number` - The column position in the grid (0-indexed, non-negative)

**Behavior**:

- `constructor(row: number, column: number)` - Validates position data, throws ValidationError if invalid
- `abstract getMintData(): MintData | null` - Returns minting data or null if object doesn't need minting

**Validation Rules**:

- Row must be a non-negative integer
- Column must be a non-negative integer
- Both validated in constructor (fail fast)

**Relationships**:

- Parent of Space and Polyanet
- Used by AstralObjectMapper to create instances
- Used by MegaverseService for minting operations

---

### Space (extends AstralObject)

**Purpose**: Represents empty space in the megaverse grid. Does not require minting.

**Attributes**:

- Inherits `row` and `column` from AstralObject
- No additional attributes

**Behavior**:

- `constructor(row: number, column: number)` - Calls super constructor for validation
- `getMintData(): null` - Always returns null (no minting needed)

**Validation Rules**:

- Inherits position validation from AstralObject

**Relationships**:

- Child of AstralObject
- Created by AstralObjectMapper when parsing "SPACE" identifiers

**Map Identifier**: `"SPACE"`

---

### Polyanet (extends AstralObject)

**Purpose**: Represents a planet-like object in the megaverse. Requires minting via external API.

**Attributes**:

- Inherits `row` and `column` from AstralObject
- No additional attributes (extensible for future properties like color, size)

**Behavior**:

- `constructor(row: number, column: number)` - Calls super constructor for validation
- `getMintData(): MintData` - Returns object with minting parameters `{ row, column }`

**Validation Rules**:

- Inherits position validation from AstralObject

**Relationships**:

- Child of AstralObject
- Created by AstralObjectMapper when parsing "POLYANET" identifiers
- Minted by MegaverseService via MegaverseApiClient

**Map Identifier**: `"POLYANET"`

---

### AstralObjectMapper (Factory)

**Purpose**: Factory for creating AstralObject instances from map string identifiers.

**Attributes**:

- No instance attributes (static factory)

**Behavior**:

- `static fromMapString(identifier: string, row: number, column: number): AstralObject`
  - Maps string identifiers to concrete object types
  - Throws ValidationError for unknown identifiers
  - Returns appropriate AstralObject subclass instance

**Mapping Rules**:

- `"SPACE"` → `new Space(row, column)`
- `"POLYANET"` → `new Polyanet(row, column)`
- Unknown → `throw ValidationError`

**Validation Rules**:

- Identifier must be a recognized string (case-sensitive)
- Position validation delegated to object constructors

**Relationships**:

- Creates AstralObject instances
- Used by MegaverseService to parse map data

---

## Type Definitions

### MintData

**Purpose**: Encapsulates the data required to mint an astral object via API.

**Structure**:

```typescript
interface MintData {
  row: number;
  column: number;
}
```

**Usage**:

- Returned by `AstralObject.getMintData()` for mintable objects
- Passed to `MegaverseApiClient.mintPolyanet()`
- `null` indicates no minting required (e.g., Space)

---

## State Transitions

### Astral Object Lifecycle

```
1. Raw Map Data (string[][])
   ↓
2. Parse via AstralObjectMapper.fromMapString()
   ↓
3. AstralObject instance created (Space or Polyanet)
   ↓ (validation in constructor)
4. Valid AstralObject with position data
   ↓
5. MegaverseService.mintAll() called
   ↓
6. For each object: getMintData()
   ↓
   ├─ null (Space) → Skip minting
   └─ MintData (Polyanet) → Call MegaverseApiClient.mintPolyanet()
```

### Minting State

Astral objects are immutable once created. Minting is an external operation that doesn't modify the object state. The object provides minting data; the service executes the minting.

**States**:

1. **Created**: Object constructed with valid position
2. **Mint Data Retrieved**: `getMintData()` called, returns data or null
3. **Minting Requested**: Service calls client with mint data (for Polyanet only)
4. **Minted**: External API confirms creation (tracked externally, not in object)

---

## Validation Summary

### AstralObject (Base)

- ✅ Row must be non-negative integer
- ✅ Column must be non-negative integer
- ❌ No upper bounds (API enforces limits)

### Space

- ✅ Inherits position validation
- ✅ getMintData() always returns null

### Polyanet

- ✅ Inherits position validation
- ✅ getMintData() always returns valid MintData

### AstralObjectMapper

- ✅ Identifier must be "SPACE" or "POLYANET"
- ✅ Unknown identifiers throw ValidationError
- ✅ Position validation delegated to constructors

---

## Extension Points

### Adding New Astral Object Types

To add a new type (e.g., Soloon, Cometh):

1. **Create new class** extending AstralObject
2. **Implement getMintData()** - return MintData with type-specific parameters or null
3. **Update AstralObjectMapper** - add case for new identifier
4. **Update MegaverseApiClient** - add minting method if needed
5. **Update MegaverseService** - no changes needed (polymorphic handling)

**Example**:

```typescript
class Soloon extends AstralObject {
  constructor(
    row: number,
    column: number,
    private color: string
  ) {
    super(row, column);
    // Validate color
  }

  getMintData(): MintData {
    return { row: this.row, column: this.column, color: this.color };
  }
}
```

### Type-Specific Minting Logic

Each object type encapsulates its own minting requirements:

- Space: No minting (returns null)
- Polyanet: Basic position minting
- Future types: Can include additional properties (color, size, etc.)

The service doesn't need to know about type-specific logic - it delegates to `getMintData()`.

---

## Design Decisions

### Why Abstract Base Class?

- Enforces common interface (`getMintData()`)
- Enables polymorphic handling in service layer
- Supports position validation in single location
- Aligns with Self-Validating Models principle

### Why Factory Pattern for Mapping?

- Centralized string → object mapping
- Type-safe with TypeScript
- Easy to extend with new types
- Clear error handling for unknown identifiers

### Why getMintData() Returns Nullable?

- Enables no-op behavior for Space without type checking
- Clearer intent than boolean flags
- Separates minting concern from object identity
- Service can handle null uniformly

---

## Relationships Diagram

```
Map (existing)
  └─ goal: string[][]
        ↓ (parsed by)
     AstralObjectMapper.fromMapString()
        ↓ (creates)
     AstralObject (abstract)
        ├─ Space (getMintData() → null)
        └─ Polyanet (getMintData() → MintData)
              ↓ (used by)
           MegaverseService.mintAll()
              ↓ (calls)
           MegaverseApiClient.mintPolyanet()
              ↓ (HTTP POST)
           External API
```

---

## Next Steps

- Generate API contracts in `contracts/megaverse-api-api.md`
- Create quickstart guide in `quickstart.md`
- Update agent context with new technology decisions
