import { AstralObject } from './AstralObject';
import { MintPolyanetData } from '../clients/types';
import { MintableType, Mintable } from './Mintable';

export class Polyanet extends AstralObject implements Mintable {
  constructor(row: number, column: number) {
    super(row, column);
  }

  getType(): MintableType {
    return MintableType.Polyanet;
  }

  getMintData(): MintPolyanetData {
    return {
      row: this.row,
      column: this.column,
    };
  }
}
