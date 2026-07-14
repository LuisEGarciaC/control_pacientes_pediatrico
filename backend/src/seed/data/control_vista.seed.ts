export const paginas = [
  '/',
  '/pacientes',
  '/pacientes/nuevo',
  '/citas',
  '/citas/nueva',
  '/vacunas',
  '/reportes',
  '/usuarios',
  '/roles',
  '/info-vacunas',
  '/consultorio',
  '/tipo-citas',
  '/backups',
  '/control-vistas',
];

export const controlVistaSeedData = (roles: { id_rol: number; rol_user: string }[]) => {
  const data: { rol_id: number; pagina: string; visible: boolean }[] = [];
  for (const rol of roles) {
    for (const pagina of paginas) {
      const visible = rol.rol_user === 'Administrador' ? true : !['/backups', '/control-vistas', '/usuarios', '/roles'].includes(pagina);
      data.push({ rol_id: rol.id_rol, pagina, visible });
    }
  }
  return data;
};
