import { Config } from '../../src/models/Config';
import { ConfigError } from '../../src/models/errors';

// Mock dotenv before importing Config
jest.mock('dotenv', () => ({
  config: jest.fn(),
}));

describe('Config', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('should load valid configuration', () => {
    process.env.API_ENDPOINT = 'https://api.example.com';
    process.env.USER_ID = 'test-user-123';
    process.env.USER_ID_KEY = 'userId';

    const config = new Config();

    expect(config.apiEndpoint).toBe('https://api.example.com');
    expect(config.userId).toBe('test-user-123');
    expect(config.userIdKey).toBe('userId');
  });

  it('should throw ConfigError when API_ENDPOINT is missing', () => {
    delete process.env.API_ENDPOINT;
    process.env.USER_ID = 'test-user-123';
    process.env.USER_ID_KEY = 'userId';

    expect(() => new Config()).toThrow(ConfigError);
    expect(() => new Config()).toThrow('Missing required environment variable: API_ENDPOINT');
  });

  it('should throw ConfigError when USER_ID is missing', () => {
    process.env.API_ENDPOINT = 'https://api.example.com';
    delete process.env.USER_ID;
    process.env.USER_ID_KEY = 'userId';

    expect(() => new Config()).toThrow(ConfigError);
    expect(() => new Config()).toThrow('Missing required environment variable: USER_ID');
  });

  it('should throw ConfigError when USER_ID_KEY is missing', () => {
    process.env.API_ENDPOINT = 'https://api.example.com';
    process.env.USER_ID = 'test-user-123';
    delete process.env.USER_ID_KEY;

    expect(() => new Config()).toThrow(ConfigError);
    expect(() => new Config()).toThrow('Missing required environment variable: USER_ID_KEY');
  });

  it('should throw ConfigError for invalid URL format', () => {
    process.env.API_ENDPOINT = 'not-a-valid-url';
    process.env.USER_ID = 'test-user-123';
    process.env.USER_ID_KEY = 'userId';

    expect(() => new Config()).toThrow(ConfigError);
    expect(() => new Config()).toThrow('Invalid API_ENDPOINT');
  });

  it('should throw ConfigError for non-HTTP/HTTPS URL', () => {
    process.env.API_ENDPOINT = 'ftp://api.example.com';
    process.env.USER_ID = 'test-user-123';
    process.env.USER_ID_KEY = 'userId';

    expect(() => new Config()).toThrow(ConfigError);
    expect(() => new Config()).toThrow('API_ENDPOINT must use http:// or https://');
  });

  it('should throw ConfigError for empty USER_ID', () => {
    process.env.API_ENDPOINT = 'https://api.example.com';
    process.env.USER_ID = '   ';
    process.env.USER_ID_KEY = 'userId';

    expect(() => new Config()).toThrow(ConfigError);
    expect(() => new Config()).toThrow('USER_ID cannot be empty');
  });

  it('should throw ConfigError for empty USER_ID_KEY', () => {
    process.env.API_ENDPOINT = 'https://api.example.com';
    process.env.USER_ID = 'test-user-123';
    process.env.USER_ID_KEY = '   ';

    expect(() => new Config()).toThrow(ConfigError);
    expect(() => new Config()).toThrow('USER_ID_KEY cannot be empty');
  });
});
