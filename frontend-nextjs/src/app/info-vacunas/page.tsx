'use client';

import { useUser } from '@/hooks/useUser';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import { Plus, Edit, Trash2, Search, X } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface Vacuna {
  id: number;
  vacuna: string;
  descripcion?: string;
  edad_recomendada?: string;
}

export default function InfoVacunasPage() {
  const { isAuthenticated, isLoading, user } = useUser();
  const router = useRouter();
  const [vacunas, setVacunas] = useState<Vacuna[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingVacuna, setEditingVacuna] = useState<Vacuna | null>(null);
  const [formData, setFormData] = useState({ vacuna: '', descripcion: '', edad_recomendada: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchVacunas = useCallback(async () => {
    try {
      setIsLoadingData(true);
      const data = await apiFetch<Vacuna[]>('/api/info-vacuna');
      setVacunas(data);
    } catch (error) {
      console.error('Error fetching vacunas:', error);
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
      fetchVacunas();
    }
  }, [isAuthenticated, fetchVacunas]);

  const handleOpenModal = (vacuna?: Vacuna) => {
    if (vacuna) {
      setEditingVacuna(vacuna);
      setFormData({ vacuna: vacuna.vacuna, descripcion: vacuna.descripcion || '', edad_recomendada: vacuna.edad_recomendada || '' });
    } else {
      setEditingVacuna(null);
      setFormData({ vacuna: '', descripcion: '', edad_recomendada: '' });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingVacuna(null);
    setFormData({ vacuna: '', descripcion: '', edad_recomendada: '' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingVacuna) {
        await apiFetch(`/api/info-vacuna/${editingVacuna.id}`, {
          method: 'PATCH',
          body: JSON.stringify(formData),
        });
      } else {
        await apiFetch('/api/info-vacuna', {
          method: 'POST',
          body: JSON.stringify(formData),
        });
      }
      handleCloseModal();
      fetchVacunas();
    } catch (error) {
      console.error('Error saving vacuna:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Está seguro de eliminar esta vacuna?')) return;
    try {
      await apiFetch(`/api/info-vacuna/${id}`, { method: 'DELETE' });
      fetchVacunas();
    } catch (error) {
      console.error('Error deleting vacuna:', error);
    }
  };

  const filteredVacunas = vacunas.filter(v =>
    v.vacuna.toLowerCase().includes(search.toLowerCase()) ||
    v.descripcion?.toLowerCase().includes(search.toLowerCase()) ||
    v.edad_recomendada?.toLowerCase().includes(search.toLowerCase())
  );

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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Info Vacunas</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Catálogo de vacunas disponibles</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Nueva vacuna
        </button>
      </div>

      <div className="mb-4 flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar vacuna..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-800">
              <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Vacuna</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Descripción</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Edad recomendada</th>
              <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {isLoadingData ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center">
                  <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent mx-auto" />
                </td>
              </tr>
            ) : filteredVacunas.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                  No hay vacunas registradas
                </td>
              </tr>
            ) : (
              filteredVacunas.map((vacuna) => (
                <tr key={vacuna.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="px-4 py-3 text-gray-900 dark:text-white font-medium">{vacuna.vacuna}</td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{vacuna.descripcion || '-'}</td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{vacuna.edad_recomendada || '-'}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleOpenModal(vacuna)}
                        className="p-1 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors"
                        title="Editar"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(vacuna.id)}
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

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="fixed inset-0 bg-black/50" onClick={handleCloseModal} />
            <div className="relative w-full max-w-md rounded-xl bg-white dark:bg-gray-900 shadow-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {editingVacuna ? 'Editar vacuna' : 'Nueva vacuna'}
                </h2>
                <button onClick={handleCloseModal} className="p-1 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Nombre de la vacuna *
                    </label>
                    <input
                      type="text"
                      value={formData.vacuna}
                      onChange={(e) => setFormData({ ...formData, vacuna: e.target.value })}
                      required
                      className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Descripción
                    </label>
                    <textarea
                      value={formData.descripcion}
                      onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                      rows={3}
                      className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Edad recomendada
                    </label>
                    <input
                      type="text"
                      value={formData.edad_recomendada}
                      onChange={(e) => setFormData({ ...formData, edad_recomendada: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <div className="mt-6 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
                  >
                    {isSubmitting ? 'Guardando...' : editingVacuna ? 'Actualizar' : 'Crear'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}