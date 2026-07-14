'use client';

import { useUser } from '@/hooks/useUser';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';
import { Users, Calendar, Syringe, FileText, BarChart3, Shield, Users as UsuariosIcon, Info } from 'lucide-react';

export default function Home() {
  const { isAuthenticated, isLoading, user } = useUser();
  const router = useRouter();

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

  const isAdmin = user.rol?.rol_user === "Administrador";

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
        Bienvenido, {user.nombre}
      </h1>
      <p className="text-gray-600 dark:text-gray-400 mb-8">
        Sistema de gestión de pacientes pediátricos - v2.0
      </p>

      <div className="grid gap-6 mb-10">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Acciones Rápidas</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link href="/pacientes" className="block">
            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-200">
              <div className="flex items-center gap-3 mb-2">
                <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                <h3 className="text-base font-semibold text-gray-900 dark:text-white">Pacientes</h3>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Gestionar historias clínicas</p>
            </div>
          </Link>
          <Link href="/citas" className="block">
            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-200">
              <div className="flex items-center gap-3 mb-2">
                <Calendar className="h-5 w-5 text-green-600 dark:text-green-400" />
                <h3 className="text-base font-semibold text-gray-900 dark:text-white">Citas</h3>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Programar consultas</p>
            </div>
          </Link>
          <Link href="/vacunas" className="block">
            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-200">
              <div className="flex items-center gap-3 mb-2">
                <Syringe className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                <h3 className="text-base font-semibold text-gray-900 dark:text-white">Vacunas</h3>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Control de vacunación</p>
            </div>
          </Link>
          <Link href="/info-vacunas" className="block">
            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-200">
              <div className="flex items-center gap-3 mb-2">
                <Info className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
                <h3 className="text-base font-semibold text-gray-900 dark:text-white">Info Vacunas</h3>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Catálogo de vacunas</p>
            </div>
          </Link>
        </div>
      </div>

      {isAdmin && (
        <div className="mt-12">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Sistemas (Admin)</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <Link href="/usuarios" className="block">
              <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-200">
                <div className="flex items-center gap-3 mb-2">
                  <UsuariosIcon className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                  <h3 className="text-base font-semibold text-gray-900 dark:text-white">Usuarios</h3>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Gestión de usuarios</p>
              </div>
            </Link>
            <Link href="/roles" className="block">
              <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-200">
                <div className="flex items-center gap-3 mb-2">
                  <Shield className="h-5 w-5 text-red-600 dark:text-red-400" />
                  <h3 className="text-base font-semibold text-gray-900 dark:text-white">Roles</h3>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Roles y permisos</p>
              </div>
            </Link>
            <Link href="/reportes" className="block">
              <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-200">
                <div className="flex items-center gap-3 mb-2">
                  <BarChart3 className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                  <h3 className="text-base font-semibold text-gray-900 dark:text-white">Reportes</h3>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Estadísticas y reportes</p>
              </div>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
