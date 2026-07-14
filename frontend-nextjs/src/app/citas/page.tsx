'use client';

import { useUser } from '@/hooks/useUser';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { Calendar, Plus, Search, Clock, MapPin, Edit, Trash2, Filter } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface Cita {
  id: number;
  paciente?: { id: number; nombres: string; apellidos: string };
  cedula_representante?: string;
  nombres?: string;
  apellidos?: string;
  tipoCita?: { id: number; nombre: string };
  consultorio?: { id: number; nombre: string };
  fecha: string;
  hora_inicio: string;
  hora_fin: string;
  duracion: number;
  estado: string;
  motivo?: string;
}

export default function CitasPage() {
  const { isAuthenticated, isLoading } = useUser();
  const router = useRouter();
  const [citas, setCitas] = useState<Cita[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [search, setSearch] = useState('');
  const [filterEstado, setFilterEstado] = useState('todas');
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const fetchCitas = useCallback(async () => {
    try {
      const data = await apiFetch<Cita[]>('/api/citas');
      setCitas(data);
    } catch (error) {
      console.error('Error fetching citas:', error);
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    if (isAuthenticated) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchCitas();
    }
  }, [isAuthenticated, fetchCitas]);

  const getPacienteNombre = (cita: Cita) => {
    if (cita.paciente) return `${cita.paciente.nombres} ${cita.paciente.apellidos}`;
    if (cita.nombres && cita.apellidos) return `${cita.nombres} ${cita.apellidos}`;
    return 'Sin paciente';
  };

  const filtered = citas.filter((c) => {
    const nombre = getPacienteNombre(c).toLowerCase();
    const matchSearch =
      nombre.includes(search.toLowerCase()) ||
      (c.cedula_representante && c.cedula_representante.includes(search)) ||
      String(c.id).includes(search);
    const matchEstado = filterEstado === 'todas' || c.estado === filterEstado;
    return matchSearch && matchEstado;
  });

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await apiFetch(`/api/citas/${deleteId}`, { method: 'DELETE' });
      setDeleteId(null);
      fetchCitas();
    } catch (error) {
      console.error('Error deleting cita:', error);
      alert('Error al eliminar la cita');
    }
  };

  const estadoColor = (estado: string) => {
    switch (estado) {
      case 'confirmada':
        return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'pendiente':
        return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'cancelada':
        return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
      case 'completada':
        return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      default:
        return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400';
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
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Citas</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Agenda y control de consultas</p>
        </div>
        <Link
          href="/citas/nueva"
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Nueva cita
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por paciente, cédula o ID..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <select
            value={filterEstado}
            onChange={(e) => setFilterEstado(e.target.value)}
            className="pl-10 pr-8 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
          >
            <option value="todas">Todas</option>
            <option value="confirmada">Confirmadas</option>
            <option value="pendiente">Pendientes</option>
            <option value="completada">Completadas</option>
            <option value="cancelada">Canceladas</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-800">
              <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">ID</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Fecha</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Hora</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Paciente</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Tipo</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Consultorio</th>
              <th className="text-center px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Estado</th>
              <th className="text-right px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {isLoadingData ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center">
                  <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent mx-auto" />
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                  {search || filterEstado !== 'todas' ? 'No se encontraron citas' : 'No hay citas programadas'}
                </td>
              </tr>
            ) : (
              filtered.map((cita) => (
                <tr key={cita.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="px-4 py-3 font-mono text-xs text-gray-500 dark:text-gray-400">#{cita.id}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 text-gray-900 dark:text-white">
                      <Calendar className="h-3.5 w-3.5 text-gray-400" />
                      {new Date(cita.fecha + 'T00:00:00').toLocaleDateString('es-VE')}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                      <Clock className="h-3.5 w-3.5 text-gray-400" />
                      {cita.hora_inicio} - {cita.hora_fin}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-900 dark:text-white font-medium">
                    {getPacienteNombre(cita)}
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                    {cita.tipoCita?.nombre || '—'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 text-gray-600 dark:text-gray-300">
                      <MapPin className="h-3.5 w-3.5 text-gray-400" />
                      {cita.consultorio?.nombre || '—'}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium capitalize ${estadoColor(cita.estado)}`}>
                      {cita.estado}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/pacientes/${cita.paciente?.id || ''}`}
                        className="p-1 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors"
                        title="Ver paciente"
                      >
                        <Edit className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => setDeleteId(cita.id)}
                        className="p-1 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                        title="Eliminar"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {deleteId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl max-w-sm w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Eliminar cita</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">
              ¿Está seguro de eliminar la cita #{deleteId}? Esta acción no se puede deshacer.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
