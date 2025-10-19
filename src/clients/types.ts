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
