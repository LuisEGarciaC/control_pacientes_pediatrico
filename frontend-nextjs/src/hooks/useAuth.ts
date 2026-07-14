'use client';

import { useMutation } from '@tanstack/react-query';
import { apiFetch, ApiError } from '@/lib/api';
import { useUser } from './useUser';
import type { LoginInput, LoginResponse, RegisterInput } from '@/types/auth';

export function useLogin() {
  const { login } = useUser();

  return useMutation<LoginResponse, ApiError, LoginInput>({
    mutationFn: (data) =>
      apiFetch<LoginResponse>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    onSuccess: (res) => {
      login(res.access_token, res.user);
    },
  });
}

export function useRegister() {
  const { login } = useUser();

  return useMutation<LoginResponse, ApiError, RegisterInput>({
    mutationFn: (data) =>
      apiFetch<LoginResponse>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    onSuccess: (res) => {
      login(res.access_token, res.user);
    },
  });
}
