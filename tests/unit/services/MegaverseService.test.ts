import { MegaverseService } from '../../../src/services/MegaverseService';
import { MegaverseApiClient } from '../../../src/clients/MegaverseApiClient';
import { MapService } from '../../../src/services/MapService';
import { Space } from '../../../src/models/Space';
import { Polyanet } from '../../../src/models/Polyanet';
import { NetworkError } from '../../../src/models/errors';

jest.mock('../../../src/clients/MegaverseApiClient');

describe('MegaverseService', () => {
  let service: MegaverseService;
  let mockMapService: jest.Mocked<MapService>;
  let mockClient: jest.Mocked<MegaverseApiClient>;

  beforeEach(() => {
    mockMapService = {
      getGoal: jest.fn(),
    } as unknown as jest.Mocked<MapService>;
    mockClient = {
      mintPolyanet: jest.fn(),
    } as unknown as jest.Mocked<MegaverseApiClient>;
    service = new MegaverseService(mockMapService, mockClient);
    jest.spyOn(console, 'log').mockImplementation();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should mint all Polyanets and skip Spaces', async () => {
    const objects = [new Space(0, 0), new Polyanet(0, 1), new Space(0, 2), new Polyanet(1, 1)];

    mockClient.mintPolyanet = jest.fn().mockResolvedValue(undefined);

    await service.mintAll(objects);

    expect(mockClient.mintPolyanet).toHaveBeenCalledTimes(2);
    expect(mockClient.mintPolyanet).toHaveBeenCalledWith(0, 1);
    expect(mockClient.mintPolyanet).toHaveBeenCalledWith(1, 1);
  });

  it('should handle empty array', async () => {
    mockClient.mintPolyanet = jest.fn();

    await service.mintAll([]);

    expect(mockClient.mintPolyanet).not.toHaveBeenCalled();
  });

  it('should handle array with only Spaces', async () => {
    const objects = [new Space(0, 0), new Space(0, 1), new Space(1, 0)];

    mockClient.mintPolyanet = jest.fn();

    await service.mintAll(objects);

    expect(mockClient.mintPolyanet).not.toHaveBeenCalled();
  });

  it('should fail fast on first minting error', async () => {
    const objects = [new Polyanet(0, 0), new Polyanet(0, 1), new Polyanet(1, 0)];

    mockClient.mintPolyanet = jest
      .fn()
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new NetworkError('Network error', 500, false));

    await expect(service.mintAll(objects)).rejects.toThrow(NetworkError);
    expect(mockClient.mintPolyanet).toHaveBeenCalledTimes(2);
  });

  it('should propagate errors from client', async () => {
    const objects = [new Polyanet(5, 7)];
    const error = new NetworkError('Rate limit exceeded', 429, true);

    mockClient.mintPolyanet = jest.fn().mockRejectedValue(error);

    await expect(service.mintAll(objects)).rejects.toThrow(error);
  });

  it('should create megaverse by retrieving and minting objects', async () => {
    const objects = [new Space(0, 0), new Polyanet(0, 1), new Polyanet(1, 1)];
    mockMapService.getGoal.mockResolvedValue(objects);
    mockClient.mintPolyanet = jest.fn().mockResolvedValue(undefined);

    await service.createMegaverse();

    expect(mockMapService.getGoal).toHaveBeenCalledTimes(1);
    expect(mockClient.mintPolyanet).toHaveBeenCalledTimes(2);
    expect(mockClient.mintPolyanet).toHaveBeenCalledWith(0, 1);
    expect(mockClient.mintPolyanet).toHaveBeenCalledWith(1, 1);
  });
});
