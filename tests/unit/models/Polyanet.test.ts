import { Polyanet } from '../../../src/models/Polyanet';
import { ValidationError } from '../../../src/models/errors';

describe('Polyanet', () => {
  it('should create Polyanet with valid position', () => {
    const polyanet = new Polyanet(2, 8);

    expect(polyanet.row).toBe(2);
    expect(polyanet.column).toBe(8);
  });

  it('should return MintData with position', () => {
    const polyanet = new Polyanet(5, 7);
    const mintData = polyanet.getMintData();

    expect(mintData).not.toBeNull();
    expect(mintData?.row).toBe(5);
    expect(mintData?.column).toBe(7);
  });

  it('should inherit position validation from AstralObject', () => {
    expect(() => new Polyanet(-1, 5)).toThrow(ValidationError);
    expect(() => new Polyanet(5, -1)).toThrow(ValidationError);
  });

  it('should create Polyanet at (0, 0)', () => {
    const polyanet = new Polyanet(0, 0);

    expect(polyanet.row).toBe(0);
    expect(polyanet.column).toBe(0);

    const mintData = polyanet.getMintData();
    expect(mintData?.row).toBe(0);
    expect(mintData?.column).toBe(0);
  });
});
