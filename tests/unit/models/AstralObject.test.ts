import { AstralObject } from '../../../src/models/AstralObject';
import { ValidationError } from '../../../src/models/errors';
import { MintData } from '../../../src/clients/types';

class TestAstralObject extends AstralObject {
  getMintData(): MintData | null {
    return { row: this.row, column: this.column };
  }
}

describe('AstralObject', () => {
  it('should create object with valid position', () => {
    const obj = new TestAstralObject(5, 7);

    expect(obj.row).toBe(5);
    expect(obj.column).toBe(7);
  });

  it('should create object at (0, 0)', () => {
    const obj = new TestAstralObject(0, 0);

    expect(obj.row).toBe(0);
    expect(obj.column).toBe(0);
  });

  it('should throw ValidationError for negative row', () => {
    expect(() => new TestAstralObject(-1, 5)).toThrow(ValidationError);
    expect(() => new TestAstralObject(-1, 5)).toThrow('Row must be a non-negative integer');
  });

  it('should throw ValidationError for negative column', () => {
    expect(() => new TestAstralObject(5, -1)).toThrow(ValidationError);
    expect(() => new TestAstralObject(5, -1)).toThrow('Column must be a non-negative integer');
  });

  it('should throw ValidationError for non-integer row', () => {
    expect(() => new TestAstralObject(5.5, 7)).toThrow(ValidationError);
    expect(() => new TestAstralObject(5.5, 7)).toThrow('Row must be a non-negative integer');
  });

  it('should throw ValidationError for non-integer column', () => {
    expect(() => new TestAstralObject(5, 7.5)).toThrow(ValidationError);
    expect(() => new TestAstralObject(5, 7.5)).toThrow('Column must be a non-negative integer');
  });
});
