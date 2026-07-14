'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch, ApiError } from '@/lib/api';
import type {
  Usuario,
  CreateUsuarioInput,
  UpdateUsuarioInput,
  PaginatedUsuarios,
} from '@/types/usuario';

const KEY = ['usuarios'] as const;

export function useUsuarios(page = 1, limit = 10) {
  return useQuery<PaginatedUsuarios, ApiError>({
    queryKey: [...KEY, page, limit],
    queryFn: () =>
      apiFetch<PaginatedUsuarios>(`/api/usuarios?page=${page}&limit=${limit}`),
  });
}

export function useUsuario(id: string) {
  return useQuery<Usuario, ApiError>({
    queryKey: [...KEY, id],
    queryFn: () => apiFetch<Usuario>(`/api/usuarios/${id}`),
    enabled: !!id,
  });
}

export function useCreateUsuario() {
  const qc = useQueryClient();
  return useMutation<Usuario, ApiError, CreateUsuarioInput>({
    mutationFn: (data) =>
      apiFetch<Usuario>('/api/usuarios', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useUpdateUsuario() {
  const qc = useQueryClient();
  return useMutation<Usuario, ApiError, { id: string; data: UpdateUsuarioInput }>({
    mutationFn: ({ id, data }) =>
      apiFetch<Usuario>(`/api/usuarios/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useDeleteUsuario() {
  const qc = useQueryClient();
  return useMutation<void, ApiError, string>({
    mutationFn: (id) =>
      apiFetch<void>(`/api/usuarios/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
