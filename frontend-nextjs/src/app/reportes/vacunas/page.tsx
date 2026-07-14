'use client';

import { useUser } from '@/hooks/useUser';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { ArrowLeft, Printer, Download } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface VacunaStats {
  vacuna: string;
  dosis1: string;
  dosis2: string;
  dosis3: string;
  refuerzo: string;
  total: string;
}

export default function ReporteVacunasPage() {
  const { isAuthenticated, isLoading } = useUser();
  const router = useRouter();
  const [data, setData] = useState<VacunaStats[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const d = await apiFetch<VacunaStats[]>('/api/reportes/vacunas');
      setData(d);
    } catch (error) {
      console.error('Error fetching vacunas:', error);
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

  const totalGeneral = data.reduce((a, r) => a + Number(r.total), 0);

  const handlePrint = () => window.print();

  const handlePDF = () => {
    const html = `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>Vacunas Aplicadas</title>
    <style>body{font-family:Arial,sans-serif;padding:30px;color:#171717;margin:0}h1{font-size:20px;margin:0 0 4px}.sub{font-size:12px;color:#6b7280;margin:0 0 20px}table{width:100%;border-collapse:collapse;font-size:12px}th{text-align:left;padding:6px 8px;border-bottom:2px solid #d1d5db;font-size:11px;color:#6b7280}@media print{body{padding:15px}}</style></head><body>
    <h1>Vacunas Aplicadas</h1><p class="sub">Total: ${totalGeneral} registros — Generado ${new Date().toLocaleDateString('es-VE')}</p>
    <table><thead><tr><th>Vacuna</th><th style="text-align:center">1ra Dosis</th><th style="text-align:center">2da Dosis</th><th style="text-align:center">3ra Dosis</th><th style="text-align:center">Refuerzo</th><th style="text-align:center">Total</th></tr></thead><tbody>
    ${data.map((r) => `<tr><td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;font-weight:500">${r.vacuna || 'Sin nombre'}</td><td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;text-align:center">${r.dosis1}</td><td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;text-align:center">${r.dosis2}</td><td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;text-align:center">${r.dosis3}</td><td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;text-align:center">${r.refuerzo}</td><td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;text-align:center;font-weight:700">${r.total}</td></tr>`).join('')}
    </tbody></table></body></html>`;
    const win = window.open('', '_blank');
    if (win) { win.document.write(html); win.document.close(); setTimeout(() => win.print(), 400); }
  };

  if (isLoading || loading) {
    return <div className="flex items-center justify-center min-h-[60vh]"><div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" /></div>;
  }
  if (!isAuthenticated) return null;

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6 no-print">
        <div className="flex items-center gap-4">
          <Link href="/reportes" className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"><ArrowLeft className="h-5 w-5" /></Link>
          <div><h1 className="text-2xl font-bold text-gray-900 dark:text-white">Vacunas Aplicadas</h1><p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Resumen por tipo de vacuna — Total: {totalGeneral}</p></div>
        </div>
        <div className="flex gap-2">
          <button onClick={handlePrint} className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 text-sm font-medium transition-colors"><Printer className="h-4 w-4" />Imprimir</button>
          <button onClick={handlePDF} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"><Download className="h-4 w-4" />Guardar PDF</button>
        </div>
      </div>

      <div className="print-area">
        {data.length === 0 ? (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">No hay datos de vacunas</div>
        ) : (
          <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                <th className="text-left px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Vacuna</th>
                <th className="text-center px-4 py-3 font-medium text-gray-500 dark:text-gray-400">1ra Dosis</th>
                <th className="text-center px-4 py-3 font-medium text-gray-500 dark:text-gray-400">2da Dosis</th>
                <th className="text-center px-4 py-3 font-medium text-gray-500 dark:text-gray-400">3ra Dosis</th>
                <th className="text-center px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Refuerzo</th>
                <th className="text-center px-4 py-3 font-medium text-gray-500 dark:text-gray-400">Total</th>
              </tr></thead>
              <tbody>
                {data.map((r) => (
                  <tr key={r.vacuna} className="border-b border-gray-100 dark:border-gray-800">
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{r.vacuna || 'Sin nombre'}</td>
                    <td className="px-4 py-3 text-center text-gray-700 dark:text-gray-300">{r.dosis1}</td>
                    <td className="px-4 py-3 text-center text-gray-700 dark:text-gray-300">{r.dosis2}</td>
                    <td className="px-4 py-3 text-center text-gray-700 dark:text-gray-300">{r.dosis3}</td>
                    <td className="px-4 py-3 text-center text-gray-700 dark:text-gray-300">{r.refuerzo}</td>
                    <td className="px-4 py-3 text-center font-bold text-gray-900 dark:text-white">{r.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
