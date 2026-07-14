'use client';

import { useUser } from '@/hooks/useUser';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { ArrowLeft, Users, Calendar, Syringe, Building, Tag, UserCog, Shield, Printer, Download } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface GeneralStats {
  totalPacientes: number;
  totalCitas: number;
  totalVacunas: number;
  totalConsultorios: number;
  totalTiposCita: number;
  totalUsuarios: number;
  totalRoles: number;
  citasPorEstado: { estado: string; cantidad: string }[];
}

export default function ReporteGeneralPage() {
  const { isAuthenticated, isLoading } = useUser();
  const router = useRouter();
  const [stats, setStats] = useState<GeneralStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const data = await apiFetch<GeneralStats>('/api/reportes/general');
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) router.replace('/login');
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    if (isAuthenticated) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchData();
    }
  }, [isAuthenticated, fetchData]);

  const handlePrint = () => window.print();

  const handlePDF = () => {
    if (!stats) return;
    const html = `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>Estadísticas Generales</title>
    <style>body{font-family:Arial,sans-serif;padding:30px;color:#171717;margin:0}h1{font-size:20px;margin:0 0 4px}.sub{font-size:12px;color:#6b7280;margin:0 0 20px}.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:20px}.card{border:1px solid #e5e7eb;border-radius:8px;padding:12px;text-align:center}.card .val{font-size:24px;font-weight:700}.card .lbl{font-size:11px;color:#6b7280}table{width:100%;border-collapse:collapse;font-size:12px}th{text-align:left;padding:6px 8px;border-bottom:2px solid #d1d5db;font-size:11px;color:#6b7280}@media print{body{padding:15px}}</style></head><body>
    <h1>Estadísticas Generales</h1><p class="sub">Generado ${new Date().toLocaleDateString('es-VE')}</p>
    <div class="grid">
      <div class="card"><div class="val">${stats.totalPacientes}</div><div class="lbl">Pacientes</div></div>
      <div class="card"><div class="val">${stats.totalCitas}</div><div class="lbl">Citas</div></div>
      <div class="card"><div class="val">${stats.totalVacunas}</div><div class="lbl">Vacunas</div></div>
      <div class="card"><div class="val">${stats.totalConsultorios}</div><div class="lbl">Consultorios</div></div>
      <div class="card"><div class="val">${stats.totalTiposCita}</div><div class="lbl">Tipos de Cita</div></div>
      <div class="card"><div class="val">${stats.totalUsuarios}</div><div class="lbl">Usuarios</div></div>
      <div class="card"><div class="val">${stats.totalRoles}</div><div class="lbl">Roles</div></div>
    </div>
    <h2 style="font-size:14px;margin-bottom:8px">Citas por Estado</h2>
    <table><thead><tr><th>Estado</th><th style="text-align:right">Cantidad</th></tr></thead><tbody>
    ${stats.citasPorEstado.map((e) => `<tr><td style="padding:4px 8px;border-bottom:1px solid #e5e7eb;text-transform:capitalize">${e.estado}</td><td style="padding:4px 8px;border-bottom:1px solid #e5e7eb;text-align:right">${e.cantidad}</td></tr>`).join('')}
    </tbody></table></body></html>`;
    const win = window.open('', '_blank');
    if (win) { win.document.write(html); win.document.close(); setTimeout(() => win.print(), 400); }
  };

  if (isLoading || loading) {
    return <div className="flex items-center justify-center min-h-[60vh]"><div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" /></div>;
  }
  if (!isAuthenticated || !stats) return null;

  const cards = [
    { icon: Users, label: 'Pacientes', value: stats.totalPacientes, color: 'blue' },
    { icon: Calendar, label: 'Citas', value: stats.totalCitas, color: 'green' },
    { icon: Syringe, label: 'Vacunas', value: stats.totalVacunas, color: 'purple' },
    { icon: Building, label: 'Consultorios', value: stats.totalConsultorios, color: 'orange' },
    { icon: Tag, label: 'Tipos de Cita', value: stats.totalTiposCita, color: 'teal' },
    { icon: UserCog, label: 'Usuarios', value: stats.totalUsuarios, color: 'red' },
    { icon: Shield, label: 'Roles', value: stats.totalRoles, color: 'pink' },
  ];

  const estadoColor = (e: string) => {
    switch (e) { case 'confirmada': return 'text-green-600 dark:text-green-400'; case 'pendiente': return 'text-yellow-600 dark:text-yellow-400'; case 'cancelada': return 'text-red-600 dark:text-red-400'; case 'completada': return 'text-blue-600 dark:text-blue-400'; default: return 'text-gray-600 dark:text-gray-400'; }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6 no-print">
        <div className="flex items-center gap-4">
          <Link href="/reportes" className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"><ArrowLeft className="h-5 w-5" /></Link>
          <div><h1 className="text-2xl font-bold text-gray-900 dark:text-white">Estadísticas Generales</h1><p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Resumen del sistema</p></div>
        </div>
        <div className="flex gap-2">
          <button onClick={handlePrint} className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 text-sm font-medium transition-colors"><Printer className="h-4 w-4" />Imprimir</button>
          <button onClick={handlePDF} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"><Download className="h-4 w-4" />Guardar PDF</button>
        </div>
      </div>

      <div className="print-area">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {cards.map((c) => (
            <div key={c.label} className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 text-center">
              <c.icon className="h-6 w-6 mx-auto mb-2 text-gray-400" />
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{c.value}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">{c.label}</div>
            </div>
          ))}
        </div>

        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Citas por Estado</h2>
        <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-gray-200 dark:border-gray-800"><th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Estado</th><th className="text-right px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Cantidad</th></tr></thead>
            <tbody>
              {stats.citasPorEstado.length === 0 ? (
                <tr><td colSpan={2} className="px-4 py-6 text-center text-gray-500 dark:text-gray-400">Sin datos</td></tr>
              ) : stats.citasPorEstado.map((e) => (
                <tr key={e.estado} className="border-b border-gray-100 dark:border-gray-800">
                  <td className={`px-4 py-3 font-medium capitalize ${estadoColor(e.estado)}`}>{e.estado}</td>
                  <td className="px-4 py-3 text-right text-gray-900 dark:text-white font-semibold">{e.cantidad}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
