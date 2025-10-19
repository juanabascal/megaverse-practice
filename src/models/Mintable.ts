import { MintData } from '../clients/types';
import { AstralObject } from './AstralObject';

export enum MintableType {
  Polyanet = 'POLYANET',
  Soloon = 'SOLOON',
  Cometh = 'Cometh',
}

export interface Mintable {
  getType(): MintableType;
  getMintData(): MintData;
}

type AstralObjectType = InstanceType<typeof AstralObject>;

interface AstralMintable extends AstralObjectType, Mintable {}

export function isMintable(obj: AstralObject): obj is AstralMintable {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return typeof (obj as any).getMintData === 'function';
}
