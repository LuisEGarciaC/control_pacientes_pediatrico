import {
  Injectable,
  Logger,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { Cita } from './entities/cita.entity';
import { CreateCitaDto } from './dto/create-cita.dto';
import { UpdateCitaDto } from './dto/update-cita.dto';
import { DatosPaciente } from '../datos_paciente/entities/datos_paciente.entity';

@Injectable()
export class CitasService {
  private readonly logger = new Logger('CitasService');

  constructor(
    @InjectRepository(Cita)
    private readonly repo: Repository<Cita>,
    @InjectRepository(DatosPaciente)
    private readonly pacienteRepo: Repository<DatosPaciente>,
  ) {}

  async create(dto: CreateCitaDto) {
    const duracion = dto.duracion ?? 30;
    const horaFin = this.calcularHoraFin(dto.hora_inicio, duracion);

    // Validate operating hours (8:00 - 17:00, Mon-Fri)
    this.validarHorarioLaboral(dto.fecha, dto.hora_inicio, horaFin);

    // Validate overlap
    await this.validarSolapamiento(
      dto.consultorio_id,
      dto.fecha,
      dto.hora_inicio,
      horaFin,
    );

    // Validate duplicate new patient
    if (!dto.paciente_id && dto.cedula_representante) {
      await this.validarPacienteNuevo(dto.cedula_representante);
    }

    const cita = this.repo.create({
      ...dto,
      duracion,
      hora_fin: horaFin,
      estado: 'confirmada',
    });

    const saved = await this.repo.save(cita);
    this.logger.log(`Cita #${saved.id} creada exitosamente`);
    return saved;
  }

  async findAll() {
    return this.repo.find({
      relations: { paciente: true, tipoCita: true, consultorio: true },
      order: { fecha: 'DESC', hora_inicio: 'ASC' },
    });
  }

  async findOne(id: number) {
    const cita = await this.repo.findOne({
      where: { id },
      relations: { paciente: true, tipoCita: true, consultorio: true },
    });
    if (!cita) {
      throw new NotFoundException(`Cita con id ${id} no encontrada`);
    }
    return cita;
  }

  async findByDate(fecha: string) {
    return this.repo.find({
      where: { fecha },
      relations: { paciente: true, tipoCita: true, consultorio: true },
      order: { hora_inicio: 'ASC' },
    });
  }

  async findByPaciente(paciente_id: number) {
    return this.repo.find({
      where: { paciente_id },
      relations: { paciente: true, tipoCita: true, consultorio: true },
      order: { fecha: 'DESC', hora_inicio: 'ASC' },
    });
  }

  async findDisponibilidad(fecha: string, consultorio_id: number) {
    const citas = await this.repo.find({
      where: { fecha, consultorio_id },
      order: { hora_inicio: 'ASC' },
    });
    return {
      fecha,
      consultorio_id,
      ocupado: citas.map((c) => ({
        id: c.id,
        hora_inicio: c.hora_inicio,
        hora_fin: c.hora_fin,
        estado: c.estado,
      })),
    };
  }

  async update(id: number, dto: UpdateCitaDto) {
    const cita = await this.findOne(id);

    if (dto.fecha || dto.hora_inicio || dto.consultorio_id || dto.duracion) {
      const fecha = dto.fecha ?? cita.fecha;
      const horaInicio = dto.hora_inicio ?? cita.hora_inicio;
      const consultorioId = dto.consultorio_id ?? cita.consultorio_id;
      const duracion = dto.duracion ?? cita.duracion;
      const horaFin = this.calcularHoraFin(horaInicio, duracion);

      this.validarHorarioLaboral(fecha, horaInicio, horaFin);
      await this.validarSolapamiento(
        consultorioId,
        fecha,
        horaInicio,
        horaFin,
        id,
      );
    }

    Object.assign(cita, dto);
    if (dto.hora_inicio || dto.duracion) {
      cita.hora_fin = this.calcularHoraFin(
        dto.hora_inicio ?? cita.hora_inicio,
        dto.duracion ?? cita.duracion,
      );
    }
    return this.repo.save(cita);
  }

  async remove(id: number) {
    const cita = await this.findOne(id);
    return this.repo.remove(cita);
  }

  private calcularHoraFin(horaInicio: string, duracionMinutos: number): string {
    const [horas, minutos] = horaInicio.split(':').map(Number);
    const totalMinutos = horas * 60 + minutos + duracionMinutos;
    const finHoras = Math.floor(totalMinutos / 60);
    const finMinutos = totalMinutos % 60;
    return `${String(finHoras).padStart(2, '0')}:${String(finMinutos).padStart(2, '0')}`;
  }

  private validarHorarioLaboral(
    fecha: string,
    horaInicio: string,
    horaFin: string,
  ) {
    const dia = new Date(fecha + 'T12:00:00').getDay();
    if (dia === 0 || dia === 6) {
      throw new BadRequestException(
        'Las citas solo se pueden agendar de lunes a viernes',
      );
    }
    if (horaInicio < '08:00' || horaFin > '17:00') {
      throw new BadRequestException(
        'Las citas deben ser entre las 08:00 y 17:00',
      );
    }
  }

  private async validarSolapamiento(
    consultorioId: number,
    fecha: string,
    horaInicio: string,
    horaFin: string,
    excludeId?: number,
  ) {
    const bufferInicio = this.restarBuffer(horaInicio);
    const bufferFin = this.sumarBuffer(horaFin);

    const qb = this.repo
      .createQueryBuilder('c')
      .where('c.consultorio_id = :consultorioId', { consultorioId })
      .andWhere('c.fecha = :fecha', { fecha })
      .andWhere('c.estado != :cancelado', { cancelado: 'cancelada' })
      .andWhere('(c.hora_inicio < :bufferFin AND c.hora_fin > :bufferInicio)', {
        bufferInicio,
        bufferFin,
      });

    if (excludeId) {
      qb.andWhere('c.id != :excludeId', { excludeId });
    }

    const overlap = await qb.getOne();
    if (overlap) {
      throw new ConflictException(
        `El consultorio está ocupado de ${overlap.hora_inicio} a ${overlap.hora_fin}. Use el endpoint de disponibilidad para verificar.`,
      );
    }
  }

  private async validarPacienteNuevo(cedulaRepresentante: string) {
    const existing = await this.repo.findOne({
      where: {
        cedula_representante: cedulaRepresentante,
        paciente_id: IsNull(),
        estado: 'pendiente',
      },
    });
    if (existing) {
      throw new ConflictException(
        'Ya existe una cita pendiente para un paciente con esta cédula de representante',
      );
    }
  }

  private restarBuffer(hora: string): string {
    const [h, m] = hora.split(':').map(Number);
    const total = h * 60 + m - 5;
    const hh = Math.floor(total / 60);
    const mm = total % 60;
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  }

  private sumarBuffer(hora: string): string {
    const [h, m] = hora.split(':').map(Number);
    const total = h * 60 + m + 5;
    const hh = Math.floor(total / 60);
    const mm = total % 60;
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  }
}
