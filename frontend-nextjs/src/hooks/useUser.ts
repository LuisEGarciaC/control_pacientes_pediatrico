'use client';

import { use } from 'react';
import { AuthContext } from '@/providers/AuthProvider';

export function useUser() {
  const ctx = use(AuthContext);
  if (!ctx) throw new Error('useUser debe usarse dentro de AuthProvider');
  return ctx;
}
