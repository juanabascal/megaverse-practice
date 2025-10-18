import { Map } from '../../src/models/Map';
import { ValidationError } from '../../src/models/errors';

describe('Map', () => {
  it('should create map with valid goal structure', () => {
    const validGoal = [
      ['POLYANET', 'SPACE', 'SPACE'],
      ['SPACE', 'SOLOON', 'SPACE'],
      ['SPACE', 'SPACE', 'COMETH'],
    ];

    const map = new Map({ goal: validGoal });

    expect(map.goal).toEqual(validGoal);
  });

  it('should throw ValidationError for empty goal array', () => {
    expect(() => new Map({ goal: [] })).toThrow(ValidationError);
    expect(() => new Map({ goal: [] })).toThrow('Map goal must be a non-empty array');
  });

  it('should throw ValidationError for non-array goal', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(() => new Map({ goal: 'not-an-array' as any })).toThrow(ValidationError);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(() => new Map({ goal: 'not-an-array' as any })).toThrow('Map goal must be an array');
  });

  it('should throw ValidationError for inconsistent row lengths', () => {
    const inconsistentGoal = [
      ['POLYANET', 'SPACE'],
      ['SPACE', 'SOLOON', 'SPACE'],
      ['SPACE', 'COMETH'],
    ];

    expect(() => new Map({ goal: inconsistentGoal })).toThrow(ValidationError);
    expect(() => new Map({ goal: inconsistentGoal })).toThrow(
      'Map rows must have consistent length'
    );
  });

  it('should throw ValidationError for non-array rows', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const invalidGoal = [['POLYANET', 'SPACE'], 'not-an-array' as any];

    expect(() => new Map({ goal: invalidGoal })).toThrow(ValidationError);
    expect(() => new Map({ goal: invalidGoal })).toThrow('All rows must be arrays');
  });
});
