import { AstralObject } from './AstralObject';
import { MintData } from '../clients/types';

export class Polyanet extends AstralObject {
  constructor(row: number, column: number) {
    super(row, column);
  }

  getMintData(): MintData {
    return {
      row: this.row,
      column: this.column,
    };
  }
}
