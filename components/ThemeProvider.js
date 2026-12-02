'use client';

import { useEffect } from 'react';

import { useWaypointStore } from '@/lib/store';

export function ThemeProvider({ children }) {
  const theme = useWaypointStore((state) => state.theme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  return children;
}
