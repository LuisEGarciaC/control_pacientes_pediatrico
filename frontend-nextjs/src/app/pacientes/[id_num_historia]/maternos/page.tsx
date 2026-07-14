'use client';

import { useUser } from '@/hooks/useUser';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { ArrowLeft, Heart, Plus, Pencil } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface Paciente {
  id: number;
  id_num_historia: string;
  nombres: string;
  apellidos: string;
  cedula_madre: string;
}

interface DatosMaterno {
  cedula: string;
  nombres: string;
  apellidos: string;
  gesta: number;
  para: number;
  cesaria: number;
  abortos: number;
  obitos: number;
  hijos: number;
}

const defaultForm: DatosMaterno = {
  cedula: '',
  nombres: '',
  apellidos: '',
  gesta: 0,
  para: 0,
  cesaria: 0,
  abortos: 0,
  obitos: 0,
  hijos: 0,
};

export default function DatosMaternosPage() {
  const { isAuthenticated, isLoading: authLoading } = useUser();
  const router = useRouter();
  const params = useParams();
  const id_num_historia = params?.id_num_historia as string;

  const [paciente, setPaciente] = useState<Paciente | null>(null);
  const [materno, setMaterno] = useState<DatosMaterno | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState<DatosMaterno>(defaultForm);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isAuthenticated, authLoading, router]);

  const loadData = useCallback(async () => {
    if (!isAuthenticated || !id_num_historia) return;
    setLoading(true);
    try {
      const p = await apiFetch<Paciente>(`/api/datos-paciente/by-historia/${id_num_historia}`);
      setPaciente(p);
      try {
        const m = await apiFetch<DatosMaterno>(`/api/datos-maternos/${p.cedula_madre}`);
        setMaterno(m);
        setCreating(false);
      } catch {
        setMaterno(null);
        setCreating(true);
        setForm({ ...defaultForm, cedula: p.cedula_madre });
      }
    } catch {
      setError('Error al cargar datos del paciente');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, id_num_historia]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [loadData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'number' ? (value === '' ? 0 : parseInt(value, 10)) : value,
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (creating) {
        const created = await apiFetch<DatosMaterno>('/api/datos-maternos', {
          method: 'POST',
          body: JSON.stringify(form),
        });
        setMaterno(created);
        setCreating(false);
      } else {
        const updated = await apiFetch<DatosMaterno>(`/api/datos-maternos/${form.cedula}`, {
          method: 'PATCH',
          body: JSON.stringify(form),
        });
        setMaterno(updated);
        setEditing(false);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = () => {
    if (materno) {
      setForm({ ...materno });
      setEditing(true);
    }
  };

  const cancelEdit = () => {
    setEditing(false);
    setCreating(false);
    setError('');
    loadData();
  };

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  const showForm = editing || creating;

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center gap-4 mb-6">
        <Link href={`/pacientes/${id_num_historia}`} className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Datos maternos</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {paciente?.nombres} {paciente?.apellidos} — Cédula madre: {paciente?.cedula_madre}
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-400">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6">
        {!materno && !showForm && (
          <div className="text-center py-8">
            <Heart className="mx-auto h-10 w-10 text-gray-300 dark:text-gray-600 mb-3" />
            <p className="text-gray-500 dark:text-gray-400 mb-4">No hay datos maternos registrados para esta cédula.</p>
            <button onClick={() => { setCreating(true); setForm({ ...defaultForm, cedula: paciente!.cedula_madre }); }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors">
              <Plus className="h-4 w-4" /> Registrar datos maternos
            </button>
          </div>
        )}

        {materno && !showForm && (
          <>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-pink-500" />
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{materno.nombres} {materno.apellidos}</h2>
              </div>
              <button onClick={startEdit}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                <Pencil className="h-3.5 w-3.5" /> Editar
              </button>
            </div>
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
              <div>
                <dt className="text-gray-500 dark:text-gray-400">Cédula</dt>
                <dd className="text-gray-900 dark:text-white font-medium">{materno.cedula}</dd>
              </div>
              <div>
                <dt className="text-gray-500 dark:text-gray-400">Gesta</dt>
                <dd className="text-gray-900 dark:text-white font-medium">{materno.gesta}</dd>
              </div>
              <div>
                <dt className="text-gray-500 dark:text-gray-400">Para</dt>
                <dd className="text-gray-900 dark:text-white font-medium">{materno.para}</dd>
              </div>
              <div>
                <dt className="text-gray-500 dark:text-gray-400">Cesárea</dt>
                <dd className="text-gray-900 dark:text-white font-medium">{materno.cesaria}</dd>
              </div>
              <div>
                <dt className="text-gray-500 dark:text-gray-400">Abortos</dt>
                <dd className="text-gray-900 dark:text-white font-medium">{materno.abortos}</dd>
              </div>
              <div>
                <dt className="text-gray-500 dark:text-gray-400">Óbitos</dt>
                <dd className="text-gray-900 dark:text-white font-medium">{materno.obitos}</dd>
              </div>
              <div>
                <dt className="text-gray-500 dark:text-gray-400">Hijos vivos</dt>
                <dd className="text-gray-900 dark:text-white font-medium">{materno.hijos}</dd>
              </div>
            </dl>
          </>
        )}

        {showForm && (
          <form onSubmit={handleSave} className="space-y-6">
            <div className="flex items-center gap-2 mb-4">
              <Heart className="h-5 w-5 text-pink-500" />
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                {creating ? 'Registrar datos maternos' : 'Editar datos maternos'}
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cédula</label>
                <input type="text" name="cedula" value={form.cedula} onChange={handleChange} required maxLength={12}
                  disabled={!creating}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nombres</label>
                <input type="text" name="nombres" value={form.nombres} onChange={handleChange} required maxLength={30}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Apellidos</label>
                <input type="text" name="apellidos" value={form.apellidos} onChange={handleChange} required maxLength={30}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Gesta</label>
                <input type="number" name="gesta" value={form.gesta} onChange={handleChange} min={0} max={99}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Para</label>
                <input type="number" name="para" value={form.para} onChange={handleChange} min={0} max={99}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cesárea</label>
                <input type="number" name="cesaria" value={form.cesaria} onChange={handleChange} min={0} max={99}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Abortos</label>
                <input type="number" name="abortos" value={form.abortos} onChange={handleChange} min={0} max={99}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Óbitos</label>
                <input type="number" name="obitos" value={form.obitos} onChange={handleChange} min={0} max={99}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Hijos vivos</label>
                <input type="number" name="hijos" value={form.hijos} onChange={handleChange} min={0} max={99}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-800">
              <button type="button" onClick={cancelEdit}
                className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm">
                Cancelar
              </button>
              <button type="submit" disabled={saving}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors">
                {saving ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
