import { ValidationError } from './errors';

export abstract class AstralObject {
  readonly row: number;
  readonly column: number;

  constructor(row: number, column: number) {
    if (!Number.isInteger(row) || row < 0) {
      throw new ValidationError('Row must be a non-negative integer');
    }

    if (!Number.isInteger(column) || column < 0) {
      throw new ValidationError('Column must be a non-negative integer');
    }

    this.row = row;
    this.column = column;
  }
}
