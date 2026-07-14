'use client';

import { useUser } from '@/hooks/useUser';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';
import { BarChart3, Calendar, Users, Syringe } from 'lucide-react';

export default function ReportesPage() {
  const { isAuthenticated, isLoading } = useUser();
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

  if (!isAuthenticated) return null;

  const reports = [
    { title: 'Pacientes por edad', description: 'Distribución de pacientes por rangos de edad', icon: Users, href: '/reportes/edad' },
    { title: 'Citas por mes', description: 'Estadísticas de citas programadas mensualmente', icon: Calendar, href: '/reportes/citas' },
    { title: 'Vacunas aplicadas', description: 'Control de vacunación por tipo y mes', icon: Syringe, href: '/reportes/vacunas' },
    { title: 'Estadísticas generales', description: 'Resumen general del sistema', icon: BarChart3, href: '/reportes/general' },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Reportes</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Reportes y estadísticas del sistema</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {reports.map((report) => (
          <Link key={report.title} href={report.href} className="block">
            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-6 hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-200">
              <div className="flex items-center justify-between mb-3">
                <report.icon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">{report.title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">{report.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
