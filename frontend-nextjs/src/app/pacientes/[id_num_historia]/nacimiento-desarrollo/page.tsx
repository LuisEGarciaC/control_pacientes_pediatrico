'use client';

import { useUser } from '@/hooks/useUser';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { ArrowLeft, Baby, Pencil, Plus } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface Paciente { id: number; nombres: string; apellidos: string; }

interface NacimientoDesarrollo {
  id: number; termino?: string; condicion_nacimiento?: string; condicion_primera_semana?: string;
  cianosis?: string; convulciones?: string; ictericia?: string; apgar_2?: string; parto?: string;
  peso_nacer?: string; alimentacion?: string; seseto?: string; camino?: string; primer_diente?: string;
  control_vesical?: string; grupo_rh?: string; talla_nacer?: string; separo?: string;
  primera_palabras?: string; frases_cortas?: string; control_intestinos?: string;
}

const fields: { key: keyof NacimientoDesarrollo; label: string; type?: string }[] = [
  { key: 'termino', label: 'Término' }, { key: 'condicion_nacimiento', label: 'Condición al nacer' },
  { key: 'condicion_primera_semana', label: 'Condición 1ra semana' }, { key: 'cianosis', label: 'Cianosis' },
  { key: 'convulciones', label: 'Convulsiones' }, { key: 'ictericia', label: 'Ictericia' },
  { key: 'apgar_2', label: 'Apgar' }, { key: 'parto', label: 'Parto' },
  { key: 'peso_nacer', label: 'Peso al nacer', type: 'peso' }, { key: 'alimentacion', label: 'Alimentación' },
  { key: 'seseto', label: 'Seseto' }, { key: 'camino', label: 'Caminó' },
  { key: 'primer_diente', label: 'Primer diente' }, { key: 'control_vesical', label: 'Control vesical' },
  { key: 'grupo_rh', label: 'Grupo RH' }, { key: 'talla_nacer', label: 'Talla al nacer' },
  { key: 'separo', label: 'Separó' }, { key: 'primera_palabras', label: 'Primeras palabras' },
  { key: 'frases_cortas', label: 'Frases cortas' }, { key: 'control_intestinos', label: 'Control intestinos' },
];

const emptyForm: Record<string, string> = {};
fields.forEach((f) => { emptyForm[f.key] = ''; });

export default function NacimientoDesarrolloPage() {
  const { isAuthenticated, isLoading: authLoading } = useUser();
  const router = useRouter(); const params = useParams();
  const id_num_historia = params?.id_num_historia as string;
  const [paciente, setPaciente] = useState<Paciente | null>(null);
  const [record, setRecord] = useState<NacimientoDesarrollo | null>(null);
  const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const [editing, setEditing] = useState(false); const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({ ...emptyForm });

  useEffect(() => { if (!authLoading && !isAuthenticated) router.replace('/login'); }, [isAuthenticated, authLoading, router]);

  const loadData = useCallback(async () => {
    if (!isAuthenticated || !id_num_historia) return;
    setLoading(true);
    try {
      const p = await apiFetch<Paciente>(`/api/datos-paciente/by-historia/${id_num_historia}`);
      setPaciente(p);
      const data = await apiFetch<NacimientoDesarrollo[]>(`/api/nacimiento-desarrollo?num_historia=${p.id}`);
      if (data.length > 0) { setRecord(data[0]); setCreating(false); }
      else { setRecord(null); setCreating(true); setForm({ ...emptyForm }); }
    } catch { setError('Error al cargar datos'); } finally { setLoading(false); }
  }, [isAuthenticated, id_num_historia]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [loadData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const startEdit = () => { if (record) { const f: Record<string, string> = {}; fields.forEach((fk) => { f[fk.key] = String((record as unknown as Record<string, unknown>)[fk.key] ?? ''); }); setForm(f); setEditing(true); } };
  const cancelEdit = () => { setEditing(false); setCreating(false); setError(''); loadData(); };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault(); if (!paciente) return;
    setSaving(true); setError('');
    try {
      const body = { ...form, num_historia: paciente.id };
      if (creating) {
        const created = await apiFetch<NacimientoDesarrollo>('/api/nacimiento-desarrollo', { method: 'POST', body: JSON.stringify(body) });
        setRecord(created); setCreating(false);
      } else if (record) {
        const updated = await apiFetch<NacimientoDesarrollo>(`/api/nacimiento-desarrollo/${record.id}`, { method: 'PATCH', body: JSON.stringify(body) });
        setRecord(updated); setEditing(false);
      }
    } catch (err: unknown) { setError(err instanceof Error ? err.message : 'Error al guardar'); } finally { setSaving(false); }
  };

  if (authLoading || loading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" /></div>;
  if (!isAuthenticated) return null;

  const showForm = editing || creating;

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center gap-4 mb-6">
        <Link href={`/pacientes/${id_num_historia}`} className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"><ArrowLeft className="h-5 w-5" /></Link>
        <div><h1 className="text-2xl font-bold text-gray-900 dark:text-white">Nacimiento y desarrollo</h1><p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{paciente?.nombres} {paciente?.apellidos}</p></div>
      </div>
      {error && <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-400">{error}</div>}
      <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6">
        {!record && !showForm && (
          <div className="text-center py-8">
            <Baby className="mx-auto h-10 w-10 text-gray-300 dark:text-gray-600 mb-3" />
            <p className="text-gray-500 dark:text-gray-400 mb-4">No hay datos de nacimiento y desarrollo registrados.</p>
            <button onClick={() => { setCreating(true); setForm({ ...emptyForm }); }} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"><Plus className="h-4 w-4" /> Registrar</button>
          </div>
        )}
        {record && !showForm && (
          <>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2"><Baby className="h-5 w-5 text-blue-500" /><h2 className="text-lg font-semibold text-gray-900 dark:text-white">Datos de nacimiento y desarrollo</h2></div>
              <button onClick={startEdit} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"><Pencil className="h-3.5 w-3.5" /> Editar</button>
            </div>
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-3 text-sm">
              {fields.map((f) => (
                <div key={f.key}><dt className="text-gray-500 dark:text-gray-400">{f.label}</dt><dd className="text-gray-900 dark:text-white font-medium">{String((record as unknown as Record<string, unknown>)[f.key] ?? '') || '—'}</dd></div>
              ))}
            </dl>
          </>
        )}
        {showForm && (
          <form onSubmit={handleSave} className="space-y-6">
            <div className="flex items-center gap-2 mb-4"><Baby className="h-5 w-5 text-blue-500" /><h2 className="text-lg font-semibold text-gray-900 dark:text-white">{creating ? 'Registrar' : 'Editar'} nacimiento y desarrollo</h2></div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {fields.map((f) => (
                <div key={f.key}><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{f.label}</label><input type="text" name={f.key} value={form[f.key]} onChange={handleChange} className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" /></div>
              ))}
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-800">
              <button type="button" onClick={cancelEdit} className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm">Cancelar</button>
              <button type="submit" disabled={saving} className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors">{saving ? 'Guardando...' : 'Guardar'}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
