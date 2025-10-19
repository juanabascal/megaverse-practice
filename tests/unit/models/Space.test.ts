import { Space } from '../../../src/models/Space';
import { ValidationError } from '../../../src/models/errors';

describe('Space', () => {
  it('should create Space with valid position', () => {
    const space = new Space(3, 4);

    expect(space.row).toBe(3);
    expect(space.column).toBe(4);
  });

  it('should return null for getMintData', () => {
    const space = new Space(5, 7);

    expect(space.getMintData()).toBeNull();
  });

  it('should inherit position validation from AstralObject', () => {
    expect(() => new Space(-1, 5)).toThrow(ValidationError);
    expect(() => new Space(5, -1)).toThrow(ValidationError);
  });

  it('should create Space at (0, 0)', () => {
    const space = new Space(0, 0);

    expect(space.row).toBe(0);
    expect(space.column).toBe(0);
    expect(space.getMintData()).toBeNull();
  });
});
