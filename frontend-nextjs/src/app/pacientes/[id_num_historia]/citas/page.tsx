'use client';

import { useUser } from '@/hooks/useUser';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { ArrowLeft, Calendar, Clock, MapPin, Tag } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface Paciente { id: number; nombres: string; apellidos: string; }
interface TipoCita { id: number; nombre: string; }
interface Consultorio { id: number; nombre: string; }
interface Cita {
  id: number; fecha: string; hora_inicio: string; hora_fin: string; estado: string;
  motivo?: string; observaciones?: string; duracion: number;
  tipoCita: TipoCita; consultorio: Consultorio;
}

export default function CitasPacientePage() {
  const { isAuthenticated, isLoading: authLoading } = useUser();
  const router = useRouter(); const params = useParams();
  const id_num_historia = params?.id_num_historia as string;
  const [paciente, setPaciente] = useState<Paciente | null>(null);
  const [citas, setCitas] = useState<Cita[]>([]);
  const [loading, setLoading] = useState(true); const [error, setError] = useState('');

  useEffect(() => { if (!authLoading && !isAuthenticated) router.replace('/login'); }, [isAuthenticated, authLoading, router]);

  const loadData = useCallback(async () => {
    if (!isAuthenticated || !id_num_historia) return;
    setLoading(true);
    try {
      const p = await apiFetch<Paciente>(`/api/datos-paciente/by-historia/${id_num_historia}`);
      setPaciente(p);
      const data = await apiFetch<Cita[]>(`/api/citas/paciente/${p.id}`);
      setCitas(data);
    } catch { setError('Error al cargar citas'); } finally { setLoading(false); }
  }, [isAuthenticated, id_num_historia]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [loadData]);

  if (authLoading || loading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" /></div>;
  if (!isAuthenticated) return null;

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link href={`/pacientes/${id_num_historia}`} className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"><ArrowLeft className="h-5 w-5" /></Link>
          <div><h1 className="text-2xl font-bold text-gray-900 dark:text-white">Historial de consultas</h1><p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{paciente?.nombres} {paciente?.apellidos}</p></div>
        </div>
      </div>
      {error && <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-400">{error}</div>}
      <div className="space-y-4">
        {citas.length === 0 ? (
          <div className="text-center py-12 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <Calendar className="mx-auto h-10 w-10 text-gray-300 dark:text-gray-600 mb-3" />
            <p className="text-gray-500 dark:text-gray-400 mb-4">No hay citas registradas para este paciente.</p>
            <Link href={`/citas/nueva?paciente=${id_num_historia}`} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors">
              Nueva cita
            </Link>
          </div>
        ) : (
          citas.map((c) => (
            <div key={c.id} className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400"><Calendar className="h-5 w-5" /></div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{c.fecha}</p>
                    <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{c.hora_inicio.slice(0, 5)} - {c.hora_fin.slice(0, 5)}</span>
                      <span className="flex items-center gap-1"><Tag className="h-3.5 w-3.5" />{c.tipoCita.nombre}</span>
                      <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{c.consultorio.nombre}</span>
                    </div>
                  </div>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  c.estado === 'confirmada' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' :
                  c.estado === 'cancelada' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' :
                  'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                }`}>{c.estado}</span>
              </div>
              {c.motivo && <p className="text-sm text-gray-600 dark:text-gray-400"><span className="text-gray-500 dark:text-gray-500">Motivo:</span> {c.motivo}</p>}
              {c.observaciones && <p className="text-sm text-gray-600 dark:text-gray-400 mt-1"><span className="text-gray-500 dark:text-gray-500">Observaciones:</span> {c.observaciones}</p>}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
