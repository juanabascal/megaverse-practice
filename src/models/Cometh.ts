import { AstralObject } from './AstralObject';
import { ComethMintData } from '../clients/types';
import { Mintable, MintableType } from './Mintable';

export class Cometh extends AstralObject implements Mintable {
  constructor(
    row: number,
    column: number,
    readonly direction: string
  ) {
    super(row, column);
  }

  getType(): MintableType {
    return MintableType.Cometh;
  }

  getMintData(): ComethMintData {
    return {
      row: this.row,
      column: this.column,
      direction: this.direction,
    };
  }
}
