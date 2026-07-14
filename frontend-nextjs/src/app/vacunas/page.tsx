'use client';

import { useUser } from '@/hooks/useUser';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useCallback, useRef } from 'react';
import { Search, User, CheckCircle, Circle, Printer, Download } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface Paciente {
  id: number;
  nombres: string;
  apellidos: string;
  cedula_representante: string;
}

interface InfoVacuna {
  id: number;
  vacuna: string;
}

interface DatosVacuna {
  id: number;
  dosis1?: string;
  dosis2?: string;
  dosis3?: string;
  refuerzo?: string;
  observacion?: string;
  id_num_historia: number;
  id_vacuna: number;
}

interface VacunaConEstado {
  paciente: Paciente;
  vacunas: (DatosVacuna & { nombreVacuna: string })[];
}

export default function VacunasPage() {
  const { isAuthenticated, isLoading } = useUser();
  const router = useRouter();
  const printRef = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<VacunaConEstado[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [search, setSearch] = useState('');

  const fetchData = useCallback(async () => {
    try {
      const [pacientes, infoVacunas] = await Promise.all([
        apiFetch<Paciente[]>('/api/datos-paciente'),
        apiFetch<InfoVacuna[]>('/api/info-vacuna'),
      ]);

      const vacunasPorPaciente: VacunaConEstado[] = [];

      for (const p of pacientes) {
        try {
          const datosVacuna = await apiFetch<DatosVacuna[]>(`/api/datos-vacuna?id_num_historia=${p.id}`);
          const vacunasConNombre = datosVacuna.map((dv) => ({
            ...dv,
            nombreVacuna: infoVacunas.find((iv) => iv.id === dv.id_vacuna)?.vacuna || 'Desconocida',
          }));
          vacunasPorPaciente.push({ paciente: p, vacunas: vacunasConNombre });
        } catch {
          vacunasPorPaciente.push({ paciente: p, vacunas: [] });
        }
      }

      setData(vacunasPorPaciente);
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
      fetchData();
    }
  }, [isAuthenticated, fetchData]);

  const filtered = data.filter(
    (d) =>
      d.paciente.nombres.toLowerCase().includes(search.toLowerCase()) ||
      d.paciente.apellidos.toLowerCase().includes(search.toLowerCase()) ||
      d.paciente.cedula_representante.includes(search),
  );

  const totalDosisAplicadas = data.reduce(
    (acc, d) =>
      acc +
      d.vacunas.reduce((a, v) => {
        let count = 0;
        if (v.dosis1) count++;
        if (v.dosis2) count++;
        if (v.dosis3) count++;
        if (v.refuerzo) count++;
        return a + count;
      }, 0),
    0,
  );

  const handlePrint = () => {
    window.print();
  };

  const handlePDF = () => {
    const rows = filtered
      .map((item) => {
        if (item.vacunas.length === 0) {
          return `
            <tr>
              <td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;font-weight:500">${item.paciente.nombres} ${item.paciente.apellidos}</td>
              <td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;color:#6b7280;font-size:12px">#${item.paciente.id} · ${item.paciente.cedula_representante}</td>
              <td colspan="5" style="padding:6px 8px;border-bottom:1px solid #e5e7eb;color:#9ca3af;font-size:12px;text-align:center">Sin registros</td>
            </tr>`;
        }
        return item.vacunas
          .map(
            (v, i) => `
          <tr>
            ${i === 0 ? `<td rowspan="${item.vacunas.length}" style="padding:6px 8px;border-bottom:1px solid #e5e7eb;font-weight:500;vertical-align:top">${item.paciente.nombres} ${item.paciente.apellidos}<br><span style="font-size:11px;color:#6b7280;font-weight:normal">#${item.paciente.id} · ${item.paciente.cedula_representante}</span></td>` : ''}
            <td style="padding:6px 8px;border-bottom:1px solid #e5e7eb">${v.nombreVacuna}</td>
            <td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;text-align:center">${v.dosis1 || '—'}</td>
            <td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;text-align:center">${v.dosis2 || '—'}</td>
            <td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;text-align:center">${v.dosis3 || '—'}</td>
            <td style="padding:6px 8px;border-bottom:1px solid #e5e7eb;text-align:center">${v.refuerzo || '—'}</td>
          </tr>`,
          )
          .join('');
      })
      .join('');

    const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8"><title>Control de Vacunas</title>
  <style>
    body{font-family:Arial,sans-serif;padding:30px;color:#171717;margin:0}
    h1{font-size:20px;margin:0 0 4px}
    .sub{font-size:12px;color:#6b7280;margin:0 0 20px}
    .stats{display:flex;gap:20px;margin-bottom:20px;font-size:12px}
    .stat{border:1px solid #e5e7eb;border-radius:6px;padding:8px 14px}
    .stat .val{font-size:18px;font-weight:700}
    table{width:100%;border-collapse:collapse;font-size:12px}
    th{text-align:left;padding:6px 8px;border-bottom:2px solid #d1d5db;font-size:11px;color:#6b7280}
    @media print{body{padding:15px}}
  </style>
</head>
<body>
  <h1>Control de Vacunas</h1>
  <p class="sub">Seguimiento de vacunación pediátrica — Generado ${new Date().toLocaleDateString('es-VE')}</p>
  <div class="stats">
    <div class="stat">Pacientes<div class="val">${data.length}</div></div>
    <div class="stat">Dosis aplicadas<div class="val">${totalDosisAplicadas}</div></div>
    <div class="stat">Con vacunas<div class="val">${data.filter((d) => d.vacunas.length > 0).length}</div></div>
  </div>
  <table>
    <thead><tr><th>Paciente</th><th>ID</th><th>Vacuna</th><th style="text-align:center">1ra</th><th style="text-align:center">2da</th><th style="text-align:center">3ra</th><th style="text-align:center">Refuerzo</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
</body></html>`;

    const win = window.open('', '_blank');
    if (win) {
      win.document.write(html);
      win.document.close();
      setTimeout(() => win.print(), 400);
    }
  };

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
      <div className="flex items-center justify-between mb-6 no-print">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Control de Vacunas</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Seguimiento de vacunación pediátrica</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 text-sm font-medium transition-colors"
          >
            <Printer className="h-4 w-4" />
            Imprimir
          </button>
          <button
            onClick={handlePDF}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            <Download className="h-4 w-4" />
            Guardar PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 no-print">
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
          <div className="text-sm text-gray-500 dark:text-gray-400">Total Pacientes</div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{data.length}</div>
        </div>
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
          <div className="text-sm text-gray-500 dark:text-gray-400">Dosis Aplicadas</div>
          <div className="text-2xl font-bold text-green-600 dark:text-green-400 mt-1">{totalDosisAplicadas}</div>
        </div>
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4">
          <div className="text-sm text-gray-500 dark:text-gray-400">Pacientes con vacunas</div>
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">
            {data.filter((d) => d.vacunas.length > 0).length}
          </div>
        </div>
      </div>

      <div className="mb-4 no-print">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre o cédula..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div ref={printRef} className="print-area space-y-4">
        {isLoadingData ? (
          <div className="flex items-center justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            {search ? 'No se encontraron pacientes' : 'No hay pacientes registrados'}
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.paciente.id}
              className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden"
            >
              <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/40">
                    <User className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {item.paciente.nombres} {item.paciente.apellidos}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">
                      #{item.paciente.id} · {item.paciente.cedula_representante}
                    </span>
                  </div>
                </div>
                <a
                  href={`/pacientes/${item.paciente.id}/vacunas`}
                  className="text-xs text-blue-600 dark:text-blue-400 hover:underline no-print"
                >
                  Ver detalle
                </a>
              </div>
              {item.vacunas.length === 0 ? (
                <div className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                  Sin registros de vacunación
                </div>
              ) : (
                <div className="px-4 py-3">
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-gray-100 dark:border-gray-800">
                          <th className="text-left px-2 py-1 font-medium text-gray-500 dark:text-gray-400">Vacuna</th>
                          <th className="text-center px-2 py-1 font-medium text-gray-500 dark:text-gray-400">1ra</th>
                          <th className="text-center px-2 py-1 font-medium text-gray-500 dark:text-gray-400">2da</th>
                          <th className="text-center px-2 py-1 font-medium text-gray-500 dark:text-gray-400">3ra</th>
                          <th className="text-center px-2 py-1 font-medium text-gray-500 dark:text-gray-400">Refuerzo</th>
                        </tr>
                      </thead>
                      <tbody>
                        {item.vacunas.map((v) => (
                          <tr key={v.id} className="border-b border-gray-50 dark:border-gray-800/50">
                            <td className="px-2 py-1 text-gray-900 dark:text-white font-medium">{v.nombreVacuna}</td>
                            <td className="px-2 py-1 text-center">
                              {v.dosis1 ? (
                                <CheckCircle className="h-3.5 w-3.5 text-green-500 mx-auto" />
                              ) : (
                                <Circle className="h-3.5 w-3.5 text-gray-300 dark:text-gray-600 mx-auto" />
                              )}
                            </td>
                            <td className="px-2 py-1 text-center">
                              {v.dosis2 ? (
                                <CheckCircle className="h-3.5 w-3.5 text-green-500 mx-auto" />
                              ) : (
                                <Circle className="h-3.5 w-3.5 text-gray-300 dark:text-gray-600 mx-auto" />
                              )}
                            </td>
                            <td className="px-2 py-1 text-center">
                              {v.dosis3 ? (
                                <CheckCircle className="h-3.5 w-3.5 text-green-500 mx-auto" />
                              ) : (
                                <Circle className="h-3.5 w-3.5 text-gray-300 dark:text-gray-600 mx-auto" />
                              )}
                            </td>
                            <td className="px-2 py-1 text-center">
                              {v.refuerzo ? (
                                <CheckCircle className="h-3.5 w-3.5 text-green-500 mx-auto" />
                              ) : (
                                <Circle className="h-3.5 w-3.5 text-gray-300 dark:text-gray-600 mx-auto" />
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
