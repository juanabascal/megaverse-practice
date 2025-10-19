import { AstralObject } from './AstralObject';
import { Space } from './Space';
import { Polyanet } from './Polyanet';
import { ValidationError } from './errors';

export class AstralObjectMapper {
  static fromMapString(identifier: string, row: number, column: number): AstralObject {
    console.log(`[AstralObjectMapper] Creating ${identifier} at (${row}, ${column})`);

    switch (identifier) {
      case 'SPACE':
        return new Space(row, column);
      case 'POLYANET':
        return new Polyanet(row, column);
      default:
        throw new ValidationError(`Unknown astral object type: ${identifier}`);
    }
  }
}
