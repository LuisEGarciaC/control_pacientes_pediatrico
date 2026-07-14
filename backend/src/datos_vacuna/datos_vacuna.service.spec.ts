import { Test, TestingModule } from '@nestjs/testing';
import { DatosVacunaService } from './datos_vacuna.service';

describe('DatosVacunaService', () => {
  let service: DatosVacunaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DatosVacunaService],
    }).compile();

    service = module.get<DatosVacunaService>(DatosVacunaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
