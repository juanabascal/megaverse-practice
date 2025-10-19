import { AstralObject } from './AstralObject';
import { SoloonMintData } from '../clients/types';
import { Mintable, MintableType } from './Mintable';

export class Soloon extends AstralObject implements Mintable {
  constructor(
    row: number,
    column: number,
    readonly color: string
  ) {
    super(row, column);
  }

  getType(): MintableType {
    return MintableType.Soloon;
  }

  getMintData(): SoloonMintData {
    return {
      row: this.row,
      column: this.column,
      color: this.color,
    };
  }
}
