export interface HttpResponse<T> {
  status: number;
  data: T;
  headers?: Record<string, string>;
}
