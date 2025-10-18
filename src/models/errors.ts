export class ConfigError extends Error {
  name = 'ConfigError';
}

export class ValidationError extends Error {
  name = 'ValidationError';
}

export class NetworkError extends Error {
  name = 'NetworkError';

  constructor(
    message: string,
    public statusCode?: number,
    public retryable: boolean = false
  ) {
    super(message);
  }
}
