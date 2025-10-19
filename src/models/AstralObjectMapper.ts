import { AstralObject } from './AstralObject';
import { Space } from './Space';
import { Polyanet } from './Polyanet';
import { ValidationError } from './errors';
import { Soloon } from './Soloon';
import { Cometh } from './Cometh';

export class AstralObjectMapper {
  static fromMapString(identifier: string, row: number, column: number): AstralObject {
    console.log(`[AstralObjectMapper] Creating ${identifier} at (${row}, ${column})`);

    // Assummes that the identifiers either don't have modifiers or have modifiers as a prefix and underscore
    const [modifier, astralType] = identifier.includes('_')
      ? identifier.split('_')
      : [null, identifier];

    console.log([modifier, astralType]);

    switch (astralType) {
      case 'SPACE':
        return new Space(row, column);
      case 'POLYANET':
        return new Polyanet(row, column);
      case 'SOLOON':
        return new Soloon(row, column, modifier!.toLowerCase());
      case 'COMETH':
        return new Cometh(row, column, modifier!.toLowerCase());
      default:
        throw new ValidationError(`Unknown astral object type: ${identifier}`);
    }
  }
}
