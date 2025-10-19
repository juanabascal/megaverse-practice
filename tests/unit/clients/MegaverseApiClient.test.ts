/* eslint-disable @typescript-eslint/no-explicit-any */
import { MegaverseApiClient } from '../../../src/clients/MegaverseApiClient';
import { HttpClient } from '../../../src/clients/HttpClient';
import { Config } from '../../../src/models/Config';
import { NetworkError, ValidationError } from '../../../src/models/errors';
import { Polyanet } from '../../../src/models/Polyanet';

jest.mock('dotenv', () => ({
  config: jest.fn(),
}));

describe('MegaverseApiClient', () => {
  let client: MegaverseApiClient;
  let mockConfig: Config;
  let mockHttpClient: jest.Mocked<HttpClient>;
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();
    process.env = {
      ...originalEnv,
      API_ENDPOINT: 'https://api.example.com/api',
      USER_ID: 'test-user-123',
      USER_ID_KEY: 'userId',
    };
    mockConfig = new Config();
    mockHttpClient = {
      post: jest.fn(),
      get: jest.fn(),
    } as any;
    client = new MegaverseApiClient(mockConfig, mockHttpClient);
    jest.spyOn(console, 'log').mockImplementation();
  });

  afterEach(() => {
    process.env = originalEnv;
    jest.restoreAllMocks();
  });

  it('should mint Polyanet successfully', async () => {
    mockHttpClient.post.mockResolvedValueOnce({
      status: 200,
      data: { message: 'Polyanet created successfully' },
    });

    await client.mintAstralObject(new Polyanet(5, 7));

    expect(mockHttpClient.post).toHaveBeenCalledWith('https://api.example.com/api/polyanets', {
      row: 5,
      column: 7,
      userId: 'test-user-123',
    });
  });

  it('should throw ValidationError for non-retryable errors', async () => {
    mockHttpClient.post.mockRejectedValue(
      new NetworkError('HTTP 400: Invalid request parameters', 400, false)
    );

    await expect(client.mintAstralObject(new Polyanet(5, 7))).rejects.toThrow(ValidationError);
  });

  it('should propagate retryable NetworkError', async () => {
    const error = new NetworkError('HTTP 429: Rate limit exceeded', 429, true);
    mockHttpClient.post.mockRejectedValue(error);

    await expect(client.mintAstralObject(new Polyanet(5, 7))).rejects.toThrow(NetworkError);
  });

  it('should propagate server errors', async () => {
    const error = new NetworkError('HTTP 500: Internal server error', 500, true);
    mockHttpClient.post.mockRejectedValueOnce(error);

    await expect(client.mintAstralObject(new Polyanet(5, 7))).rejects.toThrow(NetworkError);
  });
});
