'use client';

import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';

type Theme = 'light' | 'dark' | 'system';

interface ThemeContextValue {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  resolvedTheme: 'light' | 'dark';
  mounted: boolean;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

interface Props {
  children: ReactNode;
  attribute?: 'class' | 'data-theme';
  defaultTheme?: Theme;
  enableSystem?: boolean;
  storageKey?: string;
}

function getStoredTheme(storageKey: string): Theme | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(storageKey) as Theme | null;
}

function getSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function useMounted() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

export default function ThemeProvider({
  children,
  attribute = 'class',
  defaultTheme = 'system',
  enableSystem = true,
  storageKey = 'theme',
}: Props) {
  const mounted = useMounted();
  const initialTheme = getStoredTheme(storageKey) ?? defaultTheme;
  const [theme, setThemeState] = useState<Theme>(initialTheme);

  // Compute resolvedTheme during render (no state needed)
  const resolvedTheme: 'light' | 'dark' = mounted
    ? (theme === 'dark' || (theme === 'system' && getSystemTheme() === 'dark') ? 'dark' : 'light')
    : 'light';

  // Apply theme to document
  useEffect(() => {
    if (!mounted) return;
    const root = document.documentElement;
    const isDark = resolvedTheme === 'dark';
    if (attribute === 'class') {
      root.classList.toggle('dark', isDark);
    }
    localStorage.setItem(storageKey, theme);
  }, [theme, mounted, attribute, storageKey, resolvedTheme]);

  // Listen for system theme changes
  useEffect(() => {
    if (!enableSystem || theme !== 'system' || !mounted) return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => {
      // Force a re-render by setting a dummy state
      // The resolvedTheme is computed during render, so we just need to trigger a render
      if (attribute === 'class') {
        document.documentElement.classList.toggle('dark', mediaQuery.matches);
      }
    };

    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, [theme, enableSystem, attribute, mounted]);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, resolvedTheme, mounted }}>
      {children}
    </ThemeContext.Provider>
  );
}