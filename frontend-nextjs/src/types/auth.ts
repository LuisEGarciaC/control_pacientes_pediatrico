export interface User {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  username: string;
  rol: { id_rol: number; rol_user: string } | null;
}

export interface LoginResponse {
  access_token: string;
  user: User;
}

export interface LoginInput {
  username: string;
  password: string;
}

export interface RegisterInput {
  nombre: string;
  apellido: string;
  email: string;
  password: string;
  username: string;
  phone_number?: string;
}
