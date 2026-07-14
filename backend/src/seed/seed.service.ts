import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { Rol } from '../rol/entities/rol.entity';
import { Usuario } from '../usuarios/entities/usuario.entity';
import { DatosPaciente } from '../datos_paciente/entities/datos_paciente.entity';
import { DatosMaterno } from '../datos_maternos/entities/datos_materno.entity';
import { HistoriaFamiliar } from '../historia_familiar/entities/historia_familiar.entity';
import { Enfermedad } from '../enfermedades/entities/enfermedad.entity';
import { NacimientoDesarrollo } from '../nacimiento_desarrollo/entities/nacimiento_desarrollo.entity';
import { InfoVacuna } from '../info_vacuna/entities/info_vacuna.entity';
import { DatosVacuna } from '../datos_vacuna/entities/datos_vacuna.entity';
import { ExamenFisico } from '../examen_fisico/entities/examen_fisico.entity';
import { TipoCita } from '../tipo_cita/entities/tipo_cita.entity';
import { Consultorio } from '../consultorio/entities/consultorio.entity';
import { Cita } from '../citas/entities/cita.entity';
import { ControlVista } from '../control_vista/entities/control_vista.entity';
import { rolesSeedData } from './data/roles.seed';
import { usuariosSeedData } from './data/usuarios.seed';
import { pacientesSeedData } from './data/pacientes.seed';
import { maternosSeedData } from './data/maternos.seed';
import { historiaFamiliarSeedData } from './data/historia_familiar.seed';
import { enfermedadesSeedData } from './data/enfermedades.seed';
import { nacimientoDesarrolloSeedData } from './data/nacimiento_desarrollo.seed';
import { infoVacunaSeedData } from './data/info_vacuna.seed';
import { datosVacunaSeedData } from './data/datos_vacuna.seed';
import { examenFisicoSeedData } from './data/examen_fisico.seed';
import { tipoCitaSeedData } from './data/tipo_cita.seed';
import { consultorioSeedData } from './data/consultorio.seed';
import { citasSeedData } from './data/citas.seed';
import { controlVistaSeedData } from './data/control_vista.seed';

@Injectable()
export class SeedService {
  private readonly logger = new Logger('SeedService');

  constructor(
    @InjectRepository(Rol)
    private readonly rolRepo: Repository<Rol>,
    @InjectRepository(Usuario)
    private readonly usuarioRepo: Repository<Usuario>,
    @InjectRepository(DatosPaciente)
    private readonly pacienteRepo: Repository<DatosPaciente>,
    @InjectRepository(DatosMaterno)
    private readonly maternoRepo: Repository<DatosMaterno>,
    @InjectRepository(HistoriaFamiliar)
    private readonly historiaFamiliarRepo: Repository<HistoriaFamiliar>,
    @InjectRepository(Enfermedad)
    private readonly enfermedadRepo: Repository<Enfermedad>,
    @InjectRepository(NacimientoDesarrollo)
    private readonly nacimientoDesarrolloRepo: Repository<NacimientoDesarrollo>,
    @InjectRepository(InfoVacuna)
    private readonly infoVacunaRepo: Repository<InfoVacuna>,
    @InjectRepository(DatosVacuna)
    private readonly datosVacunaRepo: Repository<DatosVacuna>,
    @InjectRepository(ExamenFisico)
    private readonly examenFisicoRepo: Repository<ExamenFisico>,
    @InjectRepository(TipoCita)
    private readonly tipoCitaRepo: Repository<TipoCita>,
    @InjectRepository(Consultorio)
    private readonly consultorioRepo: Repository<Consultorio>,
    @InjectRepository(Cita)
    private readonly citaRepo: Repository<Cita>,
    @InjectRepository(ControlVista)
    private readonly controlVistaRepo: Repository<ControlVista>,
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async run() {
    const roles = await this.seedRoles();
    await this.seedUsers(roles);
    await this.seedPacientes();
    await this.seedMaternos();
    await this.seedHistoriaFamiliar();
    await this.seedEnfermedades();
    await this.seedNacimientoDesarrollo();
    await this.seedInfoVacuna();
    await this.seedDatosVacuna();
    await this.seedExamenFisico();
    await this.seedTipoCita();
    await this.seedConsultorio();
    await this.seedCitas();
    await this.seedControlVistas(roles);
    return { message: 'Seed ejecutado correctamente' };
  }

  private async seedRoles(): Promise<Rol[]> {
    const existing = await this.rolRepo.count();
    if (existing > 0) {
      this.logger.log('Ya existen roles, se omite seed');
      return this.rolRepo.find();
    }

    const roles = rolesSeedData.map((data) => this.rolRepo.create(data));
    return this.rolRepo.save(roles);
  }

  private async seedUsers(roles: Rol[]) {
    const existing = await this.usuarioRepo.count();
    if (existing > 0) {
      this.logger.log('Ya existen usuarios, se omite seed');
      return;
    }

    const usuarios = usuariosSeedData.map((data) => {
      const rol = roles.find((r) => r.id_rol === data.rol.id_rol);
      return this.usuarioRepo.create({ ...data, rol });
    });
    await this.usuarioRepo.save(usuarios);
    this.logger.log(`${usuarios.length} usuarios creados desde seed`);
  }

  private async seedPacientes() {
    const existing = await this.pacienteRepo.count();
    if (existing > 0) {
      this.logger.log('Ya existen pacientes, se omite seed');
      return;
    }

    const pacientes = pacientesSeedData.map((data) =>
      this.pacienteRepo.create({ ...data, id_num_historia: uuidv4() }),
    );
    await this.pacienteRepo.save(pacientes);
    this.logger.log(`${pacientes.length} pacientes creados desde seed`);
  }

  private async seedMaternos() {
    const existing = await this.maternoRepo.count();
    if (existing > 0) {
      this.logger.log('Ya existen registros maternos, se omite seed');
      return;
    }

    const datos = maternosSeedData.map((data) => this.maternoRepo.create(data));
    await this.maternoRepo.save(datos);
    this.logger.log(`${datos.length} registros maternos creados desde seed`);
  }

  private async seedHistoriaFamiliar() {
    const existing = await this.historiaFamiliarRepo.count();
    if (existing > 0) {
      this.logger.log('Ya existen historias familiares, se omite seed');
      return;
    }

    const datos = historiaFamiliarSeedData.map((data) =>
      this.historiaFamiliarRepo.create({
        ...data,
        paciente: { id: data.id_num_historia } as any,
      }),
    );
    await this.historiaFamiliarRepo.save(datos);
    this.logger.log(`${datos.length} historias familiares creadas desde seed`);
  }

  private async seedEnfermedades() {
    const existing = await this.enfermedadRepo.count();
    if (existing > 0) {
      this.logger.log('Ya existen enfermedades, se omite seed');
      return;
    }

    const datos = enfermedadesSeedData.map((data) =>
      this.enfermedadRepo.create({
        ...data,
        paciente: { id: data.id_num_historia } as any,
      }),
    );
    await this.enfermedadRepo.save(datos);
    this.logger.log(`${datos.length} enfermedades creadas desde seed`);
  }

  private async seedNacimientoDesarrollo() {
    const existing = await this.nacimientoDesarrolloRepo.count();
    if (existing > 0) {
      this.logger.log(
        'Ya existen registros nacimiento/desarrollo, se omite seed',
      );
      return;
    }

    const datos = nacimientoDesarrolloSeedData.map((data) =>
      this.nacimientoDesarrolloRepo.create({
        ...data,
        paciente: { id: data.num_historia } as any,
      }),
    );
    await this.nacimientoDesarrolloRepo.save(datos);
    this.logger.log(`${datos.length} nacimiento/desarrollo creados desde seed`);
  }

  private async seedInfoVacuna() {
    const existing = await this.infoVacunaRepo.count();
    if (existing > 0) {
      this.logger.log('Ya existen vacunas, se omite seed');
      return;
    }

    const datos = infoVacunaSeedData.map((data) =>
      this.infoVacunaRepo.create(data),
    );
    await this.infoVacunaRepo.save(datos);
    this.logger.log(`${datos.length} vacunas creadas desde seed`);
  }

  private async seedDatosVacuna() {
    const existing = await this.datosVacunaRepo.count();
    if (existing > 0) {
      this.logger.log('Ya existen datos de vacuna, se omite seed');
      return;
    }

    const datos = datosVacunaSeedData.map((data) =>
      this.datosVacunaRepo.create({
        ...data,
        paciente: { id: data.id_num_historia } as any,
        vacuna: { id: data.id_vacuna } as any,
      }),
    );
    await this.datosVacunaRepo.save(datos);
    this.logger.log(`${datos.length} datos de vacuna creados desde seed`);
  }

  private async seedExamenFisico() {
    const existing = await this.examenFisicoRepo.count();
    if (existing > 0) {
      this.logger.log('Ya existen exámenes físicos, se omite seed');
      return;
    }

    const datos = examenFisicoSeedData.map((data) =>
      this.examenFisicoRepo.create({
        ...data,
        paciente: { id: data.id_num_historia } as any,
      }),
    );
    await this.examenFisicoRepo.save(datos);
    this.logger.log(`${datos.length} exámenes físicos creados desde seed`);
  }

  private async seedTipoCita() {
    const existing = await this.tipoCitaRepo.count();
    if (existing > 0) {
      this.logger.log('Ya existen tipos de cita, se omite seed');
      return;
    }

    const tipos = tipoCitaSeedData.map((data) =>
      this.tipoCitaRepo.create(data),
    );
    await this.tipoCitaRepo.save(tipos);
    this.logger.log(`${tipos.length} tipos de cita creados desde seed`);
  }

  private async seedConsultorio() {
    const existing = await this.consultorioRepo.count();
    if (existing > 0) {
      this.logger.log('Ya existen consultorios, se omite seed');
      return;
    }

    const consultorios = consultorioSeedData.map((data) =>
      this.consultorioRepo.create(data),
    );
    await this.consultorioRepo.save(consultorios);
    this.logger.log(`${consultorios.length} consultorios creados desde seed`);
  }

  private async seedCitas() {
    const existing = await this.citaRepo.count();
    if (existing > 0) {
      this.logger.log('Ya existen citas, se omite seed');
      return;
    }

    const citas = citasSeedData.map((data) =>
      this.citaRepo.create({
        ...data,
        paciente: data.paciente_id ? ({ id: data.paciente_id } as any) : null,
        tipoCita: { id: data.tipo_cita_id } as any,
        consultorio: { id: data.consultorio_id } as any,
      }),
    );
    await this.citaRepo.save(citas);
    this.logger.log(`${citas.length} citas creadas desde seed`);
  }

  private async seedControlVistas(roles: Rol[]) {
    const existing = await this.controlVistaRepo.count();
    if (existing > 0) {
      this.logger.log('Ya existen control_vista, se omite seed');
      return;
    }

    const data = controlVistaSeedData(roles);
    const items = data.map((d) => this.controlVistaRepo.create(d));
    await this.controlVistaRepo.save(items);
    this.logger.log(`${items.length} permisos de vista creados desde seed`);
  }

  async clearAllTables() {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    try {
      await queryRunner.query('SET session_replication_role = replica;');
      await queryRunner.query('TRUNCATE TABLE citas CASCADE;');
      await queryRunner.query('TRUNCATE TABLE consultorio CASCADE;');
      await queryRunner.query('TRUNCATE TABLE tipo_cita CASCADE;');
      await queryRunner.query('TRUNCATE TABLE examen_fisico CASCADE;');
      await queryRunner.query('TRUNCATE TABLE datos_vacuna CASCADE;');
      await queryRunner.query('TRUNCATE TABLE info_vacuna CASCADE;');
      await queryRunner.query('TRUNCATE TABLE nacimiento_desarrollo CASCADE;');
      await queryRunner.query('TRUNCATE TABLE enfermedades CASCADE;');
      await queryRunner.query('TRUNCATE TABLE historia_familiar CASCADE;');
      await queryRunner.query('TRUNCATE TABLE datos_maternos CASCADE;');
      await queryRunner.query('TRUNCATE TABLE datos_paciente CASCADE;');
      await queryRunner.query('TRUNCATE TABLE control_vista CASCADE;');
      await queryRunner.query('TRUNCATE TABLE usuarios CASCADE;');
      await queryRunner.query('TRUNCATE TABLE roles CASCADE;');
      await queryRunner.query('SET session_replication_role = origin;');
      this.logger.log('Todos los datos han sido eliminados');
      return { message: 'Datos eliminados correctamente' };
    } finally {
      await queryRunner.release();
    }
  }
}
