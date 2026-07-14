import { Test, TestingModule } from '@nestjs/testing';
import { HistoriaFamiliarController } from './historia_familiar.controller';
import { HistoriaFamiliarService } from './historia_familiar.service';

describe('HistoriaFamiliarController', () => {
  let controller: HistoriaFamiliarController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HistoriaFamiliarController],
      providers: [HistoriaFamiliarService],
    }).compile();

    controller = module.get<HistoriaFamiliarController>(
      HistoriaFamiliarController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
