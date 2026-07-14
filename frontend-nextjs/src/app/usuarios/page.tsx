'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/hooks/useUser';
import UsuariosTable from '@/components/usuarios/UsuariosTable';
import UsuarioForm from '@/components/usuarios/UsuarioForm';
import DeleteUsuarioDialog from '@/components/usuarios/DeleteUsuarioDialog';
import type { Usuario } from '@/types/usuario';

export default function UsuariosPage() {
  const { user, isAuthenticated, isLoading } = useUser();
  const router = useRouter();
  const [formOpen, setFormOpen] = useState(false);
  const [editUser, setEditUser] = useState<Usuario | null>(null);
  const [deleteUser, setDeleteUser] = useState<Usuario | null>(null);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated || !user) return null;

  const isAdmin = user.rol?.rol_user === 'Administrador';

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center py-20">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Acceso denegado</h1>
          <p className="text-gray-500 dark:text-gray-400">No tienes permisos para acceder a esta sección.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Usuarios</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Gestión de usuarios del sistema
        </p>
      </div>

      <UsuariosTable
        onCreate={() => {
          setEditUser(null);
          setFormOpen(true);
        }}
        onEdit={(u) => {
          setEditUser(u);
          setFormOpen(true);
        }}
        onDelete={setDeleteUser}
      />

      {formOpen && (
        <UsuarioForm
          key={editUser?.id ?? 'create'}
          usuario={editUser}
          onClose={() => {
            setFormOpen(false);
            setEditUser(null);
          }}
        />
      )}

      {deleteUser && (
        <DeleteUsuarioDialog
          usuario={deleteUser}
          onClose={() => setDeleteUser(null)}
        />
      )}
    </div>
  );
}
