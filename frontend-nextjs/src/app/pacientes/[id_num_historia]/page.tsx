'use client';

import { useUser } from '@/hooks/useUser';
import { useRouter, useParams } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { ArrowLeft, User, Users, Calendar, Syringe, Stethoscope, Activity, Baby, Heart, Search, X } from 'lucide-react';
import { apiFetch, ApiError } from '@/lib/api';

interface Paciente {
  id: number;
  id_num_historia: string;
  nombres: string;
  apellidos: string;
  fecha_nacimiento: string;
  lugar_nacimiento: string;
  obstetra: string;
  cedula_representante: string;
  cedula_madre: string;
  created_at: string;
}

interface TipoCita { id: number; nombre: string; }
interface ConsultorioItem { id: number; nombre: string; }

const modules = [
  { href: 'maternos', label: 'Datos maternos', icon: Heart, desc: 'Información de la madre' },
  { href: 'historia-familiar', label: 'Historia familiar', icon: Users, desc: 'Antecedentes familiares' },
  { href: 'enfermedades', label: 'Enfermedades', icon: Activity, desc: 'Enfermedades padecidas' },
  { href: 'nacimiento-desarrollo', label: 'Nacimiento y desarrollo', icon: Baby, desc: 'Parto y desarrollo' },
  { href: 'examen-fisico', label: 'Examen físico', icon: Stethoscope, desc: 'Exámenes realizados' },
  { href: 'vacunas', label: 'Vacunas', icon: Syringe, desc: 'Control de vacunación' },
  { href: 'citas', label: 'Citas', icon: Calendar, desc: 'Historial de consultas' },
];

export default function PacienteControlPage() {
  const { isAuthenticated, isLoading } = useUser();
  const router = useRouter();
  const params = useParams();
  const id_num_historia = params?.id_num_historia as string;
  const [paciente, setPaciente] = useState<Paciente | null>(null);
  const [buscarOpen, setBuscarOpen] = useState(false);
  const [buscarId, setBuscarId] = useState('');
  const [buscarCedula, setBuscarCedula] = useState('');
  const [buscarError, setBuscarError] = useState('');
  const [buscando, setBuscando] = useState(false);
  const [citaModal, setCitaModal] = useState(false);
  const [tiposCita, setTiposCita] = useState<TipoCita[]>([]);
  const [consultorios, setConsultorios] = useState<ConsultorioItem[]>([]);
  const [citaForm, setCitaForm] = useState({ tipo_cita_id: 0, consultorio_id: 0, fecha: '', hora_inicio: '', motivo: '', observaciones: '' });
  const [citaSaving, setCitaSaving] = useState(false);
  const [citaError, setCitaError] = useState('');

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  const fetchPaciente = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const p = await apiFetch<Paciente>(`/api/datos-paciente/by-historia/${id_num_historia}`);
      setPaciente(p);
    } catch { /* handled by loading */ }
  }, [isAuthenticated, id_num_historia]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchPaciente();
  }, [fetchPaciente]);

  const handleBuscar = async (e: React.FormEvent) => {
    e.preventDefault();
    setBuscarError('');
    if (!buscarId.trim() && !buscarCedula.trim()) { setBuscarError('Ingrese un ID, historia o cédula'); return; }
    setBuscando(true);
    try {
      let p: Paciente;
      if (buscarId.trim()) {
        const v = buscarId.trim();
        p = /^\d+$/.test(v) ? await apiFetch<Paciente>(`/api/datos-paciente/${v}`) : await apiFetch<Paciente>(`/api/datos-paciente/by-historia/${v}`);
      } else {
        p = await apiFetch<Paciente>(`/api/datos-paciente/by-cedula/${buscarCedula.trim()}`);
      }
      setBuscarOpen(false); setBuscarId(''); setBuscarCedula('');
      router.push(`/pacientes/${p.id_num_historia}`);
    } catch (err) {
      setBuscarError(err instanceof ApiError && err.status === 404 ? 'Paciente no encontrado' : 'Error al buscar');
    } finally { setBuscando(false); }
  };

  const openCitaModal = async () => {
    setCitaError(''); setCitaForm({ tipo_cita_id: 0, consultorio_id: 0, fecha: '', hora_inicio: '', motivo: '', observaciones: '' });
    try {
      const [t, c] = await Promise.all([apiFetch<TipoCita[]>('/api/tipo-cita'), apiFetch<ConsultorioItem[]>('/api/consultorio')]);
      setTiposCita(t); setConsultorios(c);
    } catch { setCitaError('Error al cargar datos para la cita'); }
    setCitaModal(true);
  };

  const handleCitaChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setCitaForm((prev) => ({ ...prev, [name]: name === 'tipo_cita_id' || name === 'consultorio_id' ? Number(value) : value }));
  };

  const handleCitaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paciente) return;
    setCitaSaving(true); setCitaError('');
    try {
      await apiFetch('/api/citas', {
        method: 'POST',
        body: JSON.stringify({ ...citaForm, paciente_id: paciente.id }),
      });
      setCitaModal(false);
    } catch (err: unknown) {
      setCitaError(err instanceof Error ? err.message : 'Error al crear cita');
    } finally { setCitaSaving(false); }
  };

  if (isLoading || !paciente) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link href="/pacientes" className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Control del Paciente</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Expediente médico</p>
          </div>
        </div>
        <button onClick={() => setBuscarOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
          <Search className="h-4 w-4" /> Buscar paciente
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3 mb-8">
        <div className="lg:col-span-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
          <div className="p-[5px]">
            <div className="flex items-center gap-3 mb-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400">
                <User className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{paciente.nombres} {paciente.apellidos}</h2>
                <p className="text-xs font-mono text-gray-500 dark:text-gray-400">N° {paciente.id_num_historia}</p>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div><dt className="text-gray-500 dark:text-gray-400">ID</dt><dd className="text-gray-900 dark:text-white font-medium">#{paciente.id}</dd></div>
              <div><dt className="text-gray-500 dark:text-gray-400">Fecha de nacimiento</dt><dd className="text-gray-900 dark:text-white font-medium">{paciente.fecha_nacimiento}</dd></div>
              <div><dt className="text-gray-500 dark:text-gray-400">Lugar de nacimiento</dt><dd className="text-gray-900 dark:text-white font-medium">{paciente.lugar_nacimiento}</dd></div>
              <div><dt className="text-gray-500 dark:text-gray-400">Obstetra</dt><dd className="text-gray-900 dark:text-white font-medium">{paciente.obstetra || '—'}</dd></div>
              <div><dt className="text-gray-500 dark:text-gray-400">Cédula representante</dt><dd className="text-gray-900 dark:text-white font-medium">{paciente.cedula_representante}</dd></div>
              <div><dt className="text-gray-500 dark:text-gray-400">Cédula madre</dt><dd className="text-gray-900 dark:text-white font-medium">{paciente.cedula_madre}</dd></div>
              <div><dt className="text-gray-500 dark:text-gray-400">Registrado</dt><dd className="text-gray-900 dark:text-white font-medium">{new Date(paciente.created_at).toLocaleDateString()}</dd></div>
            </dl>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
          <div className="p-[5px]">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Acciones rápidas</h3>
            <div className="space-y-2">
              <Link href={`/pacientes/${id_num_historia}/editar`} className="block w-full text-center px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors">
                Editar paciente
              </Link>
              <button onClick={openCitaModal} className="block w-full text-center px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                Nueva cita
              </button>
              <button className="block w-full text-center px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-not-allowed opacity-60">
                Consulta
              </button>
            </div>
          </div>
        </div>
      </div>

      <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Módulos clínicos</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {modules.map((mod) => (
          <Link key={mod.href} href={`/pacientes/${id_num_historia}/${mod.href}`} className="block">
            <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-200 h-full">
              <div className="p-[5px]">
                <div className="flex items-center gap-3 mb-2">
                  <mod.icon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{mod.label}</h3>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">{mod.desc}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {buscarOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white dark:bg-gray-900 shadow-2xl border border-gray-200 dark:border-gray-800 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Buscar paciente</h2>
              <button onClick={() => { setBuscarOpen(false); setBuscarError(''); }} className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleBuscar} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">ID / N° Historia</label>
                <input type="text" value={buscarId} onChange={(e) => setBuscarId(e.target.value)} placeholder="#ID o UUID del paciente" className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div className="text-center text-xs text-gray-400 dark:text-gray-500">— o —</div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cédula representante</label>
                <input type="text" value={buscarCedula} onChange={(e) => setBuscarCedula(e.target.value)} placeholder="V-12345678" className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              {buscarError && <p className="text-sm text-red-600 dark:text-red-400">{buscarError}</p>}
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => { setBuscarOpen(false); setBuscarError(''); }} className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm">Cancelar</button>
                <button type="submit" disabled={buscando || (!buscarId.trim() && !buscarCedula.trim())} className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors">{buscando ? 'Buscando...' : 'Buscar'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {citaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white dark:bg-gray-900 shadow-2xl border border-gray-200 dark:border-gray-800 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Nueva cita</h2>
              <button onClick={() => setCitaModal(false)} className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleCitaSubmit} className="space-y-4">
              {citaError && <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-400">{citaError}</div>}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tipo de cita *</label>
                  <select name="tipo_cita_id" value={citaForm.tipo_cita_id} onChange={handleCitaChange} required className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value={0}>Seleccione</option>
                    {tiposCita.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Consultorio *</label>
                  <select name="consultorio_id" value={citaForm.consultorio_id} onChange={handleCitaChange} required className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value={0}>Seleccione</option>
                    {consultorios.filter((c: ConsultorioItem & { activo?: boolean }) => c.activo !== false).map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Fecha *</label>
                  <input type="date" name="fecha" value={citaForm.fecha} onChange={handleCitaChange} required className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Hora inicio *</label>
                  <input type="time" name="hora_inicio" value={citaForm.hora_inicio} onChange={handleCitaChange} required className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Motivo</label>
                <textarea name="motivo" value={citaForm.motivo} onChange={handleCitaChange} rows={2} className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Observaciones</label>
                <textarea name="observaciones" value={citaForm.observaciones} onChange={handleCitaChange} rows={2} className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-800">
                <button type="button" onClick={() => setCitaModal(false)} className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm">Cancelar</button>
                <button type="submit" disabled={citaSaving || !citaForm.tipo_cita_id || !citaForm.consultorio_id || !citaForm.fecha || !citaForm.hora_inicio} className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors">{citaSaving ? 'Creando...' : 'Crear cita'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
