import { Test, TestingModule } from '@nestjs/testing';
import { NacimientoDesarrolloService } from './nacimiento_desarrollo.service';

describe('NacimientoDesarrolloService', () => {
  let service: NacimientoDesarrolloService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [NacimientoDesarrolloService],
    }).compile();

    service = module.get<NacimientoDesarrolloService>(
      NacimientoDesarrolloService,
    );
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
