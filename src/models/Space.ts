import { AstralObject } from './AstralObject';

export class Space extends AstralObject {
  constructor(row: number, column: number) {
    super(row, column);
  }

  getMintData(): null {
    return null;
  }
}
