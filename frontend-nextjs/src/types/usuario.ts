export interface Usuario {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  username: string;
  rol: { id_rol: number; rol_user: string } | null;
  phone_number: string | null;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
  last_login: string | null;
  intentos: number;
  maximo_intentos: number;
}

export interface CreateUsuarioInput {
  nombre: string;
  apellido: string;
  email: string;
  password: string;
  username: string;
  id_rol?: number;
  phone_number?: string;
  is_active?: boolean;
  is_verified?: boolean;
}

export type UpdateUsuarioInput = Partial<CreateUsuarioInput>;

export interface PaginatedUsuarios {
  data: Usuario[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
