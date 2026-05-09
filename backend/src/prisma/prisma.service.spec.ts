import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from './prisma.service';

describe('PrismaService', () => {
  let service: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PrismaService],
    }).compile();

    service = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('onModuleInit', () => {
    it('should call $connect', async () => {
      const connectSpy = jest
        .spyOn(service, '$connect')
        .mockResolvedValue(undefined);

      await service.onModuleInit();

      expect(connectSpy).toHaveBeenCalledTimes(1);
    });

    it('should throw if $connect fails', async () => {
      jest
        .spyOn(service, '$connect')
        .mockRejectedValue(new Error('Connection refused'));

      await expect(service.onModuleInit()).rejects.toThrow(
        'Connection refused',
      );
    });
  });

  describe('onModuleDestroy', () => {
    it('should call $disconnect', async () => {
      const disconnectSpy = jest
        .spyOn(service, '$disconnect')
        .mockResolvedValue(undefined);

      await service.onModuleDestroy();

      expect(disconnectSpy).toHaveBeenCalledTimes(1);
    });

    it('should throw if $disconnect fails', async () => {
      jest
        .spyOn(service, '$disconnect')
        .mockRejectedValue(new Error('Disconnect error'));

      await expect(service.onModuleDestroy()).rejects.toThrow(
        'Disconnect error',
      );
    });
  });

  it('should be an instance of PrismaClient (extends it)', () => {
    // PrismaService extends PrismaClient, so it should have Prisma methods
    expect(typeof service.$connect).toBe('function');
    expect(typeof service.$disconnect).toBe('function');
    expect(typeof service.$transaction).toBe('function');
  });
});
