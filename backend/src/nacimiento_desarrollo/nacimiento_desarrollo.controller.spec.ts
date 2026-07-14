import { Test, TestingModule } from '@nestjs/testing';
import { NacimientoDesarrolloController } from './nacimiento_desarrollo.controller';
import { NacimientoDesarrolloService } from './nacimiento_desarrollo.service';

describe('NacimientoDesarrolloController', () => {
  let controller: NacimientoDesarrolloController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [NacimientoDesarrolloController],
      providers: [NacimientoDesarrolloService],
    }).compile();

    controller = module.get<NacimientoDesarrolloController>(
      NacimientoDesarrolloController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
