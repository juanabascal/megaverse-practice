import { AstralObjectMapper } from '../../../src/models/AstralObjectMapper';
import { Space } from '../../../src/models/Space';
import { Polyanet } from '../../../src/models/Polyanet';
import { ValidationError } from '../../../src/models/errors';

describe('AstralObjectMapper', () => {
  beforeEach(() => {
    jest.spyOn(console, 'log').mockImplementation();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should create Space from "SPACE" identifier', () => {
    const obj = AstralObjectMapper.fromMapString('SPACE', 3, 4);

    expect(obj).toBeInstanceOf(Space);
    expect(obj.row).toBe(3);
    expect(obj.column).toBe(4);
    expect(obj.getMintData()).toBeNull();
  });

  it('should create Polyanet from "POLYANET" identifier', () => {
    const obj = AstralObjectMapper.fromMapString('POLYANET', 5, 7);

    expect(obj).toBeInstanceOf(Polyanet);
    expect(obj.row).toBe(5);
    expect(obj.column).toBe(7);
    expect(obj.getMintData()).not.toBeNull();
  });

  it('should throw ValidationError for unknown identifier', () => {
    expect(() => AstralObjectMapper.fromMapString('UNKNOWN', 0, 0)).toThrow(ValidationError);
    expect(() => AstralObjectMapper.fromMapString('UNKNOWN', 0, 0)).toThrow(
      'Unknown astral object type: UNKNOWN'
    );
  });
});
