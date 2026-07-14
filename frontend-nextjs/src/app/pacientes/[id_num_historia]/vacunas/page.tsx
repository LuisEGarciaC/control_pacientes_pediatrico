'use client';

import { useUser } from '@/hooks/useUser';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState, useCallback, useRef } from 'react';
import Link from 'next/link';
import { ArrowLeft, Syringe, Plus, Edit, Trash2, X, Printer, Download } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface Paciente {
  id: number;
  id_num_historia: string;
  nombres: string;
  apellidos: string;
}

interface InfoVacuna {
  id: number;
  vacuna: string;
  descripcion?: string;
  edad_recomendada?: string;
}

interface DatosVacuna {
  id: number;
  dosis1?: string;
  dosis2?: string;
  dosis3?: string;
  refuerzo?: string;
  observacion?: string;
  vacuna: InfoVacuna;
}

const emptyForm = {
  id_vacuna: 0,
  dosis1: '',
  dosis2: '',
  dosis3: '',
  refuerzo: '',
  observacion: '',
};

export default function VacunasPacientePage() {
  const { isAuthenticated, isLoading: authLoading } = useUser();
  const router = useRouter();
  const params = useParams();
  const id_num_historia = params?.id_num_historia as string;

  const [paciente, setPaciente] = useState<Paciente | null>(null);
  const [vacunas, setVacunas] = useState<DatosVacuna[]>([]);
  const [catalogo, setCatalogo] = useState<InfoVacuna[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  const handlePDF = () => {
    const rows = vacunas
      .map(
        (v) => `
        <tr>
          <td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;font-weight:500">${v.vacuna.vacuna}</td>
          <td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;text-align:center">${v.dosis1 || '—'}</td>
          <td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;text-align:center">${v.dosis2 || '—'}</td>
          <td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;text-align:center">${v.dosis3 || '—'}</td>
          <td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;text-align:center">${v.refuerzo || '—'}</td>
          <td style="padding:6px 8px;border-bottom:1px solid #e5e7eb">${v.observacion || '—'}</td>
        </tr>`,
      )
      .join('');

    const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8"><title>Control de Vacunas — ${paciente?.nombres} ${paciente?.apellidos}</title>
  <style>
    body{font-family:Arial,sans-serif;padding:30px;color:#171717;margin:0}
    h1{font-size:20px;margin:0 0 4px}
    .sub{font-size:12px;color:#6b7280;margin:0 0 20px}
    table{width:100%;border-collapse:collapse;font-size:12px}
    th{text-align:left;padding:6px 8px;border-bottom:2px solid #d1d5db;font-size:11px;color:#6b7280}
    @media print{body{padding:15px}}
  </style>
</head>
<body>
  <h1>Control de Vacunas</h1>
  <p class="sub">${paciente?.nombres} ${paciente?.apellidos} — #${paciente?.id} — Generado ${new Date().toLocaleDateString('es-VE')}</p>
  <table>
    <thead><tr><th>Vacuna</th><th style="text-align:center">Dosis 1</th><th style="text-align:center">Dosis 2</th><th style="text-align:center">Dosis 3</th><th style="text-align:center">Refuerzo</th><th>Observación</th></tr></thead>
    <tbody>${rows || '<tr><td colspan="6" style="padding:8px;text-align:center;color:#9ca3af">Sin registros</td></tr>'}</tbody>
  </table>
</body></html>`;

    const win = window.open('', '_blank');
    if (win) {
      win.document.write(html);
      win.document.close();
      setTimeout(() => win.print(), 400);
    }
  };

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
      const [vacunasData, catalogoData] = await Promise.all([
        apiFetch<DatosVacuna[]>(`/api/datos-vacuna?id_num_historia=${p.id}`),
        apiFetch<InfoVacuna[]>('/api/info-vacuna'),
      ]);
      setVacunas(vacunasData);
      setCatalogo(catalogoData);
    } catch {
      setError('Error al cargar datos de vacunación');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, id_num_historia]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [loadData]);

  const openCreate = () => {
    setForm(emptyForm);
    setEditId(null);
    setModalOpen(true);
  };

  const openEdit = (v: DatosVacuna) => {
    setForm({
      id_vacuna: v.vacuna.id,
      dosis1: v.dosis1 || '',
      dosis2: v.dosis2 || '',
      dosis3: v.dosis3 || '',
      refuerzo: v.refuerzo || '',
      observacion: v.observacion || '',
    });
    setEditId(v.id);
    setModalOpen(true);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: name === 'id_vacuna' ? parseInt(value, 10) : value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paciente) return;
    setSaving(true);
    setError('');
    try {
      const body = { ...form, id_num_historia: paciente.id };
      if (editId) {
        await apiFetch(`/api/datos-vacuna/${editId}`, {
          method: 'PATCH',
          body: JSON.stringify(body),
        });
      } else {
        await apiFetch('/api/datos-vacuna', {
          method: 'POST',
          body: JSON.stringify(body),
        });
      }
      setModalOpen(false);
      loadData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (deleteId === null) return;
    try {
      await apiFetch(`/api/datos-vacuna/${deleteId}`, { method: 'DELETE' });
      setDeleteId(null);
      loadData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al eliminar');
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  const vacunaLabel = (id: number) => catalogo.find((c) => c.id === id)?.vacuna || `Vacuna #${id}`;

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6 no-print">
        <div className="flex items-center gap-4">
          <Link href={`/pacientes/${id_num_historia}`} className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Control de vacunas</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {paciente?.nombres} {paciente?.apellidos}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handlePrint}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 text-sm font-medium transition-colors">
            <Printer className="h-4 w-4" /> Imprimir
          </button>
          <button onClick={handlePDF}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors">
            <Download className="h-4 w-4" /> Guardar PDF
          </button>
          <button onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors">
            <Plus className="h-4 w-4" /> Agregar vacuna
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-400">
          {error}
        </div>
      )}

      <div ref={printRef} className="print-area rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden">
        {vacunas.length === 0 ? (
          <div className="text-center py-12">
            <Syringe className="mx-auto h-10 w-10 text-gray-300 dark:text-gray-600 mb-3" />
            <p className="text-gray-500 dark:text-gray-400">No hay registros de vacunas para este paciente.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                  <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Vacuna</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Dosis 1</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Dosis 2</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Dosis 3</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Refuerzo</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Observación</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-500 dark:text-gray-400 w-20">Acción</th>
                </tr>
              </thead>
              <tbody>
                {vacunas.map((v) => (
                  <tr key={v.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/30">
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{v.vacuna.vacuna}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{v.dosis1 || '—'}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{v.dosis2 || '—'}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{v.dosis3 || '—'}</td>
                    <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{v.refuerzo || '—'}</td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400 max-w-[160px] truncate">{v.observacion || '—'}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => openEdit(v)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors">
                          <Edit className="h-4 w-4" />
                        </button>
                        <button onClick={() => setDeleteId(v.id)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-gray-900 shadow-2xl border border-gray-200 dark:border-gray-800 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                {editId ? 'Editar vacuna' : 'Agregar vacuna'}
              </h2>
              <button onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Vacuna *</label>
                <select name="id_vacuna" value={form.id_vacuna} onChange={handleChange} required
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value={0}>Seleccione una vacuna</option>
                  {catalogo.map((c) => (
                    <option key={c.id} value={c.id}>{c.vacuna}{c.edad_recomendada ? ` (${c.edad_recomendada})` : ''}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Dosis 1</label>
                  <input type="date" name="dosis1" value={form.dosis1} onChange={handleChange}
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Dosis 2</label>
                  <input type="date" name="dosis2" value={form.dosis2} onChange={handleChange}
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Dosis 3</label>
                  <input type="date" name="dosis3" value={form.dosis3} onChange={handleChange}
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Refuerzo</label>
                  <input type="date" name="refuerzo" value={form.refuerzo} onChange={handleChange}
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Observación</label>
                <textarea name="observacion" value={form.observacion} onChange={handleChange} maxLength={20} rows={2}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-800">
                <button type="button" onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm">
                  Cancelar
                </button>
                <button type="submit" disabled={saving || form.id_vacuna === 0}
                  className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors">
                  {saving ? 'Guardando...' : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-xl bg-white dark:bg-gray-900 shadow-2xl border border-gray-200 dark:border-gray-800 p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Eliminar registro</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">¿Eliminar registro de vacuna <strong>{vacunaLabel(form.id_vacuna)}</strong>? Esta acción no se puede deshacer.</p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setDeleteId(null)}
                className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm">
                Cancelar
              </button>
              <button onClick={handleDelete}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition-colors">
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
