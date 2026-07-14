import { Test, TestingModule } from '@nestjs/testing';
import { DatosVacunaController } from './datos_vacuna.controller';
import { DatosVacunaService } from './datos_vacuna.service';

describe('DatosVacunaController', () => {
  let controller: DatosVacunaController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DatosVacunaController],
      providers: [DatosVacunaService],
    }).compile();

    controller = module.get<DatosVacunaController>(DatosVacunaController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
