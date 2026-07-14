import { Test, TestingModule } from '@nestjs/testing';
import { HistoriaFamiliarService } from './historia_familiar.service';

describe('HistoriaFamiliarService', () => {
  let service: HistoriaFamiliarService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [HistoriaFamiliarService],
    }).compile();

    service = module.get<HistoriaFamiliarService>(HistoriaFamiliarService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
