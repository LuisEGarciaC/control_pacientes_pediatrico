'use client';

import { useUser } from '@/hooks/useUser';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import { Eye, EyeOff, Save, Loader2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface ControlVista {
  id: number;
  rol_id: number;
  pagina: string;
  visible: boolean;
  rol?: { id_rol: number; rol_user: string; nombre?: string };
}

interface Rol {
  id_rol: number;
  nombre: string;
  rol_user?: string;
}

const pageLabels: Record<string, string> = {
  '/': 'Inicio',
  '/pacientes': 'Pacientes',
  '/pacientes/nuevo': 'Nuevo paciente',
  '/citas': 'Citas',
  '/citas/nueva': 'Nueva cita',
  '/vacunas': 'Vacunas',
  '/reportes': 'Reportes',
  '/usuarios': 'Usuarios',
  '/roles': 'Roles',
  '/info-vacunas': 'Info Vacunas',
  '/consultorio': 'Consultorio',
  '/tipo-citas': 'Tipo Cita',
  '/backups': 'Backups',
  '/control-vistas': 'Control de Vistas',
};

export default function ControlVistasPage() {
  const { isAuthenticated, isLoading } = useUser();
  const router = useRouter();
  const [permisos, setPermisos] = useState<ControlVista[]>([]);
  const [roles, setRoles] = useState<Rol[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [data, rolesData] = await Promise.all([
        apiFetch<ControlVista[]>('/api/control-vista'),
        apiFetch<Rol[]>('/api/roles'),
      ]);
      setPermisos(data);
      setRoles(rolesData);
    } catch (error) {
      console.error('Error fetching control vistas:', error);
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
      fetchData();
    }
  }, [isAuthenticated, fetchData]);

  const togglePermiso = (id: number) => {
    setPermisos((prev) =>
      prev.map((p) => (p.id === id ? { ...p, visible: !p.visible } : p)),
    );
    setHasChanges(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const updates = permisos.map((p) => ({ id: p.id, visible: p.visible }));
      await apiFetch('/api/control-vista/bulk', {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
      setHasChanges(false);
    } catch (error) {
      console.error('Error saving permisos:', error);
      alert('Error al guardar los permisos');
    } finally {
      setSaving(false);
    }
  };

  const getPaginasUnicas = () => {
    const paginas = [...new Set(permisos.map((p) => p.pagina))];
    return paginas.sort((a, b) => {
      const order = ['/', '/pacientes', '/pacientes/nuevo', '/citas', '/citas/nueva', '/vacunas', '/reportes', '/usuarios', '/roles', '/info-vacunas', '/consultorio', '/tipo-citas', '/backups', '/control-vistas'];
      return order.indexOf(a) - order.indexOf(b);
    });
  };

  const getPermiso = (rolId: number, pagina: string) => {
    return permisos.find((p) => p.rol_id === rolId && p.pagina === pagina);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  const paginas = getPaginasUnicas();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Control de Vistas</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Gestionar permisos de acceso por rol y página</p>
        </div>
        <button
          onClick={handleSave}
          disabled={!hasChanges || saving}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? 'Guardando...' : 'Guardar cambios'}
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
        {isLoadingData ? (
          <div className="flex items-center justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400 sticky left-0 bg-gray-50 dark:bg-gray-800/50 z-10">
                  Página
                </th>
                {roles.map((rol) => (
                  <th key={rol.id_rol} className="text-center px-4 py-3 font-medium text-gray-500 dark:text-gray-400 min-w-[120px]">
                    {rol.nombre || rol.rol_user}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginas.map((pagina) => (
                <tr key={pagina} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/30">
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white sticky left-0 bg-white dark:bg-gray-900 z-10">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400 dark:text-gray-500 font-mono">{pagina}</span>
                      <span className="hidden sm:inline text-sm">{pageLabels[pagina] || pagina}</span>
                    </div>
                  </td>
                  {roles.map((rol) => {
                    const permiso = getPermiso(rol.id_rol, pagina);
                    return (
                      <td key={rol.id_rol} className="px-4 py-3 text-center">
                        {permiso ? (
                          <button
                            onClick={() => togglePermiso(permiso.id)}
                            className={`inline-flex items-center justify-center w-8 h-8 rounded-lg transition-colors ${
                              permiso.visible
                                ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50'
                                : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50'
                            }`}
                            title={permiso.visible ? 'Visible — click para ocultar' : 'Oculto — click para mostrar'}
                          >
                            {permiso.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                          </button>
                        ) : (
                          <span className="text-gray-300 dark:text-gray-600">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="mt-4 flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
        <div className="flex items-center gap-1">
          <Eye className="h-3.5 w-3.5 text-green-500" /> Visible
        </div>
        <div className="flex items-center gap-1">
          <EyeOff className="h-3.5 w-3.5 text-red-500" /> Oculto
        </div>
        <span>Click en el ícono para alternar</span>
        {hasChanges && (
          <span className="text-amber-600 dark:text-amber-400 font-medium">• Cambios sin guardar</span>
        )}
      </div>
    </div>
  );
}
