'use client';

import { useUser } from '@/hooks/useUser';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { ArrowLeft, Search, Calendar, Clock, AlertCircle } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface TipoCita {
  id: number;
  nombre: string;
  duracion_minutos: number;
}

interface ConsultorioItem {
  id: number;
  nombre: string;
  activo: boolean;
}

interface Paciente {
  id: number;
  nombres: string;
  apellidos: string;
  cedula_representante: string;
}

interface HorarioOcupado {
  hora_inicio: string;
  hora_fin: string;
}

export default function CitaNuevaPage() {
  const { isAuthenticated, isLoading } = useUser();
  const router = useRouter();

  const [tipos, setTipos] = useState<TipoCita[]>([]);
  const [consultorios, setConsultorios] = useState<ConsultorioItem[]>([]);
  const [horariosOcupados, setHorariosOcupados] = useState<HorarioOcupado[]>([]);

  const [busquedaPaciente, setBusquedaPaciente] = useState('');
  const [pacientesEncontrados, setPacientesEncontrados] = useState<Paciente[]>([]);
  const [selectedPaciente, setSelectedPaciente] = useState<Paciente | null>(null);

  const [form, setForm] = useState({
    tipo_cita_id: '',
    consultorio_id: '',
    fecha: '',
    hora_inicio: '',
    motivo: '',
    observaciones: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  const loadCatalogs = useCallback(async () => {
    try {
      const [t, c] = await Promise.all([
        apiFetch<TipoCita[]>('/api/tipo-cita'),
        apiFetch<ConsultorioItem[]>('/api/consultorio'),
      ]);
      setTipos(t);
      setConsultorios(c.filter((c) => c.activo));
    } catch (error) {
      console.error('Error loading catalogs:', error);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadCatalogs();
    }
  }, [isAuthenticated, loadCatalogs]);

  const buscarPacientes = async (q: string) => {
    if (q.length < 2) {
      setPacientesEncontrados([]);
      return;
    }
    try {
      const data = await apiFetch<Paciente[]>('/api/datos-paciente');
      const filtered = data.filter(
        (p) =>
          p.nombres.toLowerCase().includes(q.toLowerCase()) ||
          p.apellidos.toLowerCase().includes(q.toLowerCase()) ||
          p.cedula_representante.includes(q) ||
          String(p.id) === q,
      );
      setPacientesEncontrados(filtered.slice(0, 10));
    } catch (error) {
      console.error('Error searching patients:', error);
    }
  };

  const checkDisponibilidad = useCallback(async () => {
    if (!form.fecha || !form.consultorio_id) return;
    try {
      const data = await apiFetch<HorarioOcupado[]>(
        `/api/citas/disponibilidad?fecha=${form.fecha}&consultorio_id=${form.consultorio_id}`,
      );
      setHorariosOcupados(data);
    } catch (error) {
      console.error('Error checking disponibilidad:', error);
    }
  }, [form.fecha, form.consultorio_id]);

  useEffect(() => {
    if (form.fecha && form.consultorio_id) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      checkDisponibilidad();
    }
  }, [form.fecha, form.consultorio_id, checkDisponibilidad]);

  const selectedTipo = tipos.find((t) => t.id === Number(form.tipo_cita_id));

  const isHoraOcupada = (hora: string) => {
    if (!selectedTipo) return false;
    const [h, m] = hora.split(':').map(Number);
    const inicioMin = h * 60 + m;
    const finMin = inicioMin + selectedTipo.duracion_minutos;

    return horariosOcupados.some((occ) => {
      const [oh, om] = occ.hora_inicio.split(':').map(Number);
      const [fh, fm] = occ.hora_fin.split(':').map(Number);
      const occInicio = oh * 60 + om;
      const occFin = fh * 60 + fm;
      return inicioMin < occFin && finMin > occInicio;
    });
  };

  const generarHorarios = () => {
    const horarios: string[] = [];
    for (let h = 8; h < 17; h++) {
      for (let m = 0; m < 60; m += 15) {
        horarios.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
      }
    }
    return horarios;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!selectedPaciente) {
      setError('Seleccione un paciente');
      return;
    }

    if (!form.tipo_cita_id || !form.consultorio_id || !form.fecha || !form.hora_inicio) {
      setError('Complete todos los campos obligatorios');
      return;
    }

    if (isHoraOcupada(form.hora_inicio)) {
      setError('Ese horario ya está ocupado en el consultorio seleccionado');
      return;
    }

    setIsSubmitting(true);
    try {
      await apiFetch('/api/citas', {
        method: 'POST',
        body: JSON.stringify({
          paciente_id: selectedPaciente.id,
          tipo_cita_id: Number(form.tipo_cita_id),
          consultorio_id: Number(form.consultorio_id),
          fecha: form.fecha,
          hora_inicio: form.hora_inicio,
          motivo: form.motivo || undefined,
          observaciones: form.observaciones || undefined,
        }),
      });
      router.push('/citas');
    } catch (error) {
      console.error('Error creating cita:', error);
      setError('Error al crear la cita. Verifique los datos e intente de nuevo.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center gap-4 mb-6">
        <Link
          href="/citas"
          className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Nueva cita</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Programar nueva consulta</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-800 p-6 space-y-6">
        {error && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
            <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400 shrink-0" />
            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          </div>
        )}

        {/* Paciente */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Paciente *</label>
          {selectedPaciente ? (
            <div className="flex items-center justify-between p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
              <div>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {selectedPaciente.nombres} {selectedPaciente.apellidos}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">#{selectedPaciente.id}</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPaciente(null)}
                className="text-xs text-red-600 dark:text-red-400 hover:underline"
              >
                Cambiar
              </button>
            </div>
          ) : (
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={busquedaPaciente}
                onChange={(e) => {
                  setBusquedaPaciente(e.target.value);
                  buscarPacientes(e.target.value);
                }}
                placeholder="Buscar por nombre, cédula o ID..."
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {pacientesEncontrados.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                  {pacientesEncontrados.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setSelectedPaciente(p);
                        setBusquedaPaciente('');
                        setPacientesEncontrados([]);
                      }}
                      className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center justify-between"
                    >
                      <span className="text-gray-900 dark:text-white">
                        {p.nombres} {p.apellidos}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">#{p.id} · {p.cedula_representante}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Tipo + Consultorio */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tipo de cita *</label>
            <select
              value={form.tipo_cita_id}
              onChange={(e) => setForm({ ...form, tipo_cita_id: e.target.value })}
              required
              className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Seleccionar...</option>
              {tipos.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nombre} ({t.duracion_minutos} min)
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Consultorio *</label>
            <select
              value={form.consultorio_id}
              onChange={(e) => setForm({ ...form, consultorio_id: e.target.value })}
              required
              className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Seleccionar...</option>
              {consultorios.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Fecha + Hora */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Fecha *</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="date"
                value={form.fecha}
                onChange={(e) => setForm({ ...form, fecha: e.target.value })}
                required
                min={new Date().toISOString().split('T')[0]}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Hora *</label>
            <div className="relative">
              <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <select
                value={form.hora_inicio}
                onChange={(e) => setForm({ ...form, hora_inicio: e.target.value })}
                required
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Seleccionar...</option>
                {generarHorarios().map((h) => (
                  <option key={h} value={h} disabled={isHoraOcupada(h)}>
                    {h} {isHoraOcupada(h) ? '(Ocupado)' : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Motivo + Observaciones */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Motivo</label>
          <input
            type="text"
            value={form.motivo}
            onChange={(e) => setForm({ ...form, motivo: e.target.value })}
            placeholder="Motivo de la consulta"
            className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Observaciones</label>
          <textarea
            value={form.observaciones}
            onChange={(e) => setForm({ ...form, observaciones: e.target.value })}
            rows={3}
            placeholder="Notas adicionales..."
            className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-800">
          <Link
            href="/citas"
            className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {isSubmitting ? 'Creando...' : 'Crear cita'}
          </button>
        </div>
      </form>
    </div>
  );
}
