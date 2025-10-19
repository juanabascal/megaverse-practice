export interface HttpResponse<T> {
  status: number;
  data: T;
  headers?: Record<string, string>;
}

export interface MintData {
  row: number;
  column: number;
}

export type MintPolyanetData = MintData;

export interface SoloonMintData extends MintData {
  color: string;
}

export interface ComethMintData extends MintData {
  direction: string;
}
