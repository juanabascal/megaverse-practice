import * as dotenv from 'dotenv';
import { ConfigError } from './errors';

// Load environment variables
dotenv.config();

export class Config {
  readonly apiEndpoint: string;
  readonly userId: string;
  readonly userIdKey: string;

  constructor() {
    // Load API_ENDPOINT
    const apiEndpoint = process.env.API_ENDPOINT;
    if (!apiEndpoint) {
      throw new ConfigError('Missing required environment variable: API_ENDPOINT');
    }

    // Load USER_ID
    const userId = process.env.USER_ID;
    if (!userId) {
      throw new ConfigError('Missing required environment variable: USER_ID');
    }

    // Load USER_ID_KEY
    const userIdKey = process.env.USER_ID_KEY;
    if (!userIdKey) {
      throw new ConfigError('Missing required environment variable: USER_ID_KEY');
    }

    // Validate USER_ID is not empty after trimming
    const trimmedUserId = userId.trim();
    if (trimmedUserId.length === 0) {
      throw new ConfigError('USER_ID cannot be empty');
    }

    // Validate URL format
    let url: URL;
    try {
      url = new URL(apiEndpoint);
    } catch {
      throw new ConfigError('Invalid API_ENDPOINT: must be a valid URL');
    }

    // Validate protocol
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      throw new ConfigError('API_ENDPOINT must use http:// or https://');
    }

    // Validate USER_ID_KEY is not empty after trimming
    const trimmedUserIdKey = userIdKey.trim();
    if (trimmedUserIdKey.length === 0) {
      throw new ConfigError('USER_ID_KEY cannot be empty');
    }

    this.apiEndpoint = apiEndpoint;
    this.userId = trimmedUserId;
    this.userIdKey = trimmedUserIdKey;
  }
}
