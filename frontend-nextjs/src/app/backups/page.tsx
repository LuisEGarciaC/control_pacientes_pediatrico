'use client';

import { useUser } from '@/hooks/useUser';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import { Database, CheckSquare, Square, Loader2, Archive, FileText } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import JSZip from 'jszip';

export default function BackupsPage() {
  const { isAuthenticated, isLoading } = useUser();
  const router = useRouter();
  const [tables, setTables] = useState<string[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [isLoadingTables, setIsLoadingTables] = useState(true);
  const [exporting, setExporting] = useState(false);

  const fetchTables = useCallback(async () => {
    try {
      const data = await apiFetch<string[]>('/api/backups/tables');
      setTables(data);
    } catch (error) {
      console.error('Error fetching tables:', error);
    } finally {
      setIsLoadingTables(false);
    }
  }, []);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) router.replace('/login');
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    if (isAuthenticated) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchTables();
    }
  }, [isAuthenticated, fetchTables]);

  const toggleTable = (table: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(table)) next.delete(table);
      else next.add(table);
      return next;
    });
  };

  const selectAll = () => setSelected(new Set(tables));
  const deselectAll = () => setSelected(new Set());

  const fetchSql = async (): Promise<string> => {
    const tablesToExport = selected.size > 0 ? [...selected] : tables;
    const response = await fetch(`${window.location.origin}/api/backups/export`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify({ tables: tablesToExport }),
    });
    if (!response.ok) throw new Error('Error al exportar');
    return response.text();
  };

  const handleDownloadSql = async () => {
    setExporting(true);
    try {
      const sql = await fetchSql();
      const blob = new Blob([sql], { type: 'application/sql' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `backup_${new Date().toISOString().slice(0, 10)}.sql`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading SQL:', error);
      alert('Error al descargar el backup');
    } finally {
      setExporting(false);
    }
  };

  const handleDownloadZip = async () => {
    setExporting(true);
    try {
      const tablesToExport = selected.size > 0 ? [...selected] : tables;
      const zip = new JSZip();

      for (const table of tablesToExport) {
        const response = await fetch(`${window.location.origin}/api/backups/export`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify({ tables: [table] }),
        });
        if (!response.ok) continue;
        const sql = await response.text();
        zip.file(`${table}.sql`, sql);
      }

      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = `backup_${new Date().toISOString().slice(0, 10)}.zip`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading ZIP:', error);
      alert('Error al descargar el backup ZIP');
    } finally {
      setExporting(false);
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
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Backups</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Exportar base de datos en formato SQL</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <button onClick={selectAll} className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 text-sm font-medium transition-colors">
          <CheckSquare className="h-4 w-4" /> Seleccionar todas
        </button>
        <button onClick={deselectAll} className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 text-sm font-medium transition-colors">
          <Square className="h-4 w-4" /> Deseleccionar
        </button>
        <div className="flex-1" />
        <button onClick={handleDownloadSql} disabled={exporting} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors">
          {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
          {exporting ? 'Exportando...' : 'Descargar SQL'}
        </button>
        <button onClick={handleDownloadZip} disabled={exporting} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-medium hover:bg-green-700 disabled:opacity-50 transition-colors">
          {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Archive className="h-4 w-4" />}
          {exporting ? 'Exportando...' : 'Descargar ZIP'}
        </button>
      </div>

      <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
        {isLoadingTables ? (
          <div className="flex items-center justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          </div>
        ) : tables.length === 0 ? (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            No se encontraron tablas
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {tables.map((table) => (
              <button
                key={table}
                onClick={() => toggleTable(table)}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors text-left"
              >
                {selected.has(table) ? (
                  <CheckSquare className="h-5 w-5 text-blue-600 dark:text-blue-400 shrink-0" />
                ) : (
                  <Square className="h-5 w-5 text-gray-300 dark:text-gray-600 shrink-0" />
                )}
                <Database className="h-4 w-4 text-gray-400 shrink-0" />
                <span className="text-sm font-medium text-gray-900 dark:text-white">{table}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 text-xs text-gray-500 dark:text-gray-400">
        {selected.size > 0 ? `${selected.size} de ${tables.length} tablas seleccionadas` : `Todas las ${tables.length} tablas serán exportadas`}
      </div>
    </div>
  );
}
