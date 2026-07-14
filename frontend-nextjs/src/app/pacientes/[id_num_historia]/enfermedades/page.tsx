'use client';

import { useUser } from '@/hooks/useUser';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { ArrowLeft, Activity, Plus, Edit, Trash2, X } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface Paciente { id: number; nombres: string; apellidos: string; }
interface Enfermedad { id: number; enfermedad: string; tratamiento?: string; medicamento?: string; observacion?: string; }

const emptyForm = { enfermedad: '', tratamiento: '', medicamento: '', observacion: '' };

export default function EnfermedadesPage() {
  const { isAuthenticated, isLoading: authLoading } = useUser();
  const router = useRouter(); const params = useParams();
  const id_num_historia = params?.id_num_historia as string;
  const [paciente, setPaciente] = useState<Paciente | null>(null);
  const [records, setRecords] = useState<Enfermedad[]>([]);
  const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false); const [editId, setEditId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false); const [deleteId, setDeleteId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => { if (!authLoading && !isAuthenticated) router.replace('/login'); }, [isAuthenticated, authLoading, router]);

  const loadData = useCallback(async () => {
    if (!isAuthenticated || !id_num_historia) return;
    setLoading(true);
    try {
      const p = await apiFetch<Paciente>(`/api/datos-paciente/by-historia/${id_num_historia}`);
      setPaciente(p);
      const data = await apiFetch<Enfermedad[]>(`/api/enfermedades?id_num_historia=${p.id}`);
      setRecords(data);
    } catch { setError('Error al cargar datos'); } finally { setLoading(false); }
  }, [isAuthenticated, id_num_historia]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [loadData]);

  const openCreate = () => { setForm(emptyForm); setEditId(null); setModalOpen(true); };
  const openEdit = (r: Enfermedad) => { setForm({ enfermedad: r.enfermedad, tratamiento: r.tratamiento || '', medicamento: r.medicamento || '', observacion: r.observacion || '' }); setEditId(r.id); setModalOpen(true); };
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault(); if (!paciente) return;
    setSaving(true); setError('');
    try {
      const body = { ...form, id_num_historia: paciente.id };
      if (editId) { await apiFetch(`/api/enfermedades/${editId}`, { method: 'PATCH', body: JSON.stringify(body) }); }
      else { await apiFetch('/api/enfermedades', { method: 'POST', body: JSON.stringify(body) }); }
      setModalOpen(false); loadData();
    } catch (err: unknown) { setError(err instanceof Error ? err.message : 'Error al guardar'); } finally { setSaving(false); }
  };
  const handleDelete = async () => {
    if (deleteId === null) return;
    try { await apiFetch(`/api/enfermedades/${deleteId}`, { method: 'DELETE' }); setDeleteId(null); loadData(); }
    catch (err: unknown) { setError(err instanceof Error ? err.message : 'Error al eliminar'); }
  };

  if (authLoading || loading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" /></div>;
  if (!isAuthenticated) return null;

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link href={`/pacientes/${id_num_historia}`} className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"><ArrowLeft className="h-5 w-5" /></Link>
          <div><h1 className="text-2xl font-bold text-gray-900 dark:text-white">Enfermedades</h1><p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{paciente?.nombres} {paciente?.apellidos}</p></div>
        </div>
        <button onClick={openCreate} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"><Plus className="h-4 w-4" /> Agregar</button>
      </div>
      {error && <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-400">{error}</div>}
      <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden">
        {records.length === 0 ? (
          <div className="text-center py-12"><Activity className="mx-auto h-10 w-10 text-gray-300 dark:text-gray-600 mb-3" /><p className="text-gray-500 dark:text-gray-400">No hay enfermedades registradas.</p></div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Enfermedad</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Tratamiento</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Medicamento</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Observación</th>
                <th className="text-right px-4 py-3 font-medium text-gray-500 dark:text-gray-400 w-20">Acción</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/30">
                  <td className="px-4 py-3 text-gray-900 dark:text-white font-medium">{r.enfermedad}</td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{r.tratamiento || '—'}</td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{r.medicamento || '—'}</td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400 max-w-[160px] truncate">{r.observacion || '—'}</td>
                  <td className="px-4 py-3 text-right"><div className="flex items-center justify-end gap-1">
                    <button onClick={() => openEdit(r)} className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors"><Edit className="h-4 w-4" /></button>
                    <button onClick={() => setDeleteId(r.id)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"><Trash2 className="h-4 w-4" /></button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-gray-900 shadow-2xl border border-gray-200 dark:border-gray-800 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{editId ? 'Editar' : 'Agregar'} enfermedad</h2>
              <button onClick={() => setModalOpen(false)} className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Enfermedad *</label><input type="text" name="enfermedad" value={form.enfermedad} onChange={handleChange} required className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tratamiento</label><input type="text" name="tratamiento" value={form.tratamiento} onChange={handleChange} className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" /></div>
                <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Medicamento</label><input type="text" name="medicamento" value={form.medicamento} onChange={handleChange} className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" /></div>
              </div>
              <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Observación</label><textarea name="observacion" value={form.observacion} onChange={handleChange} rows={2} className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" /></div>
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-800">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm">Cancelar</button>
                <button type="submit" disabled={saving} className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors">{saving ? 'Guardando...' : 'Guardar'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
      {deleteId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-xl bg-white dark:bg-gray-900 shadow-2xl border border-gray-200 dark:border-gray-800 p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Eliminar registro</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">¿Eliminar este registro de enfermedad?</p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setDeleteId(null)} className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm">Cancelar</button>
              <button onClick={handleDelete} className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition-colors">Eliminar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
