import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThanOrEqual, LessThanOrEqual } from 'typeorm';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { DatosPaciente } from '../datos_paciente/entities/datos_paciente.entity';
import { Cita } from '../citas/entities/cita.entity';
import { DatosVacuna } from '../datos_vacuna/entities/datos_vacuna.entity';
import { InfoVacuna } from '../info_vacuna/entities/info_vacuna.entity';
import { Consultorio } from '../consultorio/entities/consultorio.entity';
import { TipoCita } from '../tipo_cita/entities/tipo_cita.entity';
import { Usuario } from '../usuarios/entities/usuario.entity';
import { Rol } from '../rol/entities/rol.entity';

@ApiTags('Reportes')
@Controller('reportes')
@UseGuards(JwtAuthGuard)
export class ReportesController {
  constructor(
    @InjectRepository(DatosPaciente)
    private readonly pacienteRepo: Repository<DatosPaciente>,
    @InjectRepository(Cita)
    private readonly citaRepo: Repository<Cita>,
    @InjectRepository(DatosVacuna)
    private readonly datosVacunaRepo: Repository<DatosVacuna>,
    @InjectRepository(InfoVacuna)
    private readonly infoVacunaRepo: Repository<InfoVacuna>,
    @InjectRepository(Consultorio)
    private readonly consultorioRepo: Repository<Consultorio>,
    @InjectRepository(TipoCita)
    private readonly tipoCitaRepo: Repository<TipoCita>,
    @InjectRepository(Usuario)
    private readonly usuarioRepo: Repository<Usuario>,
    @InjectRepository(Rol)
    private readonly rolRepo: Repository<Rol>,
  ) {}

  @Get('general')
  @ApiOperation({ summary: 'Estadísticas generales del sistema' })
  async getGeneral() {
    const [totalPacientes, totalCitas, totalVacunas, totalConsultorios, totalTiposCita, totalUsuarios, totalRoles] = await Promise.all([
      this.pacienteRepo.count(),
      this.citaRepo.count(),
      this.datosVacunaRepo.count(),
      this.consultorioRepo.count(),
      this.tipoCitaRepo.count(),
      this.usuarioRepo.count(),
      this.rolRepo.count(),
    ]);

    const citasPorEstado = await this.citaRepo
      .createQueryBuilder('c')
      .select('c.estado', 'estado')
      .addSelect('COUNT(*)', 'cantidad')
      .groupBy('c.estado')
      .getRawMany();

    return {
      totalPacientes,
      totalCitas,
      totalVacunas,
      totalConsultorios,
      totalTiposCita,
      totalUsuarios,
      totalRoles,
      citasPorEstado,
    };
  }

  @Get('edad')
  @ApiOperation({ summary: 'Pacientes por rango de edad' })
  async getByEdad() {
    const pacientes = await this.pacienteRepo.find({ select: { fecha_nacimiento: true } });

    const rangos = [
      { label: '0-1 años', min: 0, max: 1, count: 0 },
      { label: '2-3 años', min: 2, max: 3, count: 0 },
      { label: '4-5 años', min: 4, max: 5, count: 0 },
      { label: '6-8 años', min: 6, max: 8, count: 0 },
      { label: '9-11 años', min: 9, max: 11, count: 0 },
      { label: '12-14 años', min: 12, max: 14, count: 0 },
      { label: '15-17 años', min: 15, max: 17, count: 0 },
    ];

    const ahora = new Date();
    for (const p of pacientes) {
      if (!p.fecha_nacimiento) continue;
      const nac = new Date(p.fecha_nacimiento);
      let edad = ahora.getFullYear() - nac.getFullYear();
      const mes = ahora.getMonth() - nac.getMonth();
      if (mes < 0 || (mes === 0 && ahora.getDate() < nac.getDate())) {
        edad--;
      }
      const rango = rangos.find((r) => edad >= r.min && edad <= r.max);
      if (rango) rango.count++;
    }

    return rangos;
  }

  @Get('citas')
  @ApiOperation({ summary: 'Citas por mes' })
  async getCitasPorMes() {
    const citas = await this.citaRepo
      .createQueryBuilder('c')
      .select("TO_CHAR(c.fecha, 'YYYY-MM')", 'mes')
      .addSelect('COUNT(*)', 'cantidad')
      .groupBy("TO_CHAR(c.fecha, 'YYYY-MM')")
      .orderBy("TO_CHAR(c.fecha, 'YYYY-MM')", 'ASC')
      .getRawMany();

    return citas;
  }

  @Get('vacunas')
  @ApiOperation({ summary: 'Vacunas aplicadas por tipo' })
  async getVacunasAplicadas() {
    const datos = await this.datosVacunaRepo
      .createQueryBuilder('dv')
      .leftJoin('dv.vacuna', 'v')
      .select('v.vacuna', 'vacuna')
      .addSelect('COUNT(CASE WHEN dv.dosis1 IS NOT NULL THEN 1 END)', 'dosis1')
      .addSelect('COUNT(CASE WHEN dv.dosis2 IS NOT NULL THEN 1 END)', 'dosis2')
      .addSelect('COUNT(CASE WHEN dv.dosis3 IS NOT NULL THEN 1 END)', 'dosis3')
      .addSelect('COUNT(CASE WHEN dv.refuerzo IS NOT NULL THEN 1 END)', 'refuerzo')
      .addSelect('COUNT(*)', 'total')
      .groupBy('v.vacuna')
      .orderBy('COUNT(*)', 'DESC')
      .getRawMany();

    return datos;
  }
}
