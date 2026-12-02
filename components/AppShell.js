'use client';

import { MantineProvider } from '@mantine/core';

import { Navigation } from '@/components/Navigation';
import { SiteFooter } from '@/components/SiteFooter';
import { ThemeProvider } from '@/components/ThemeProvider';

const theme = {
  primaryColor: 'forest',
  colors: {
    forest: [
      '#f2f5ef',
      '#e2e9df',
      '#c4d2c2',
      '#a3b9a2',
      '#86a184',
      '#718f70',
      '#638361',
      '#526f50',
      '#435c42',
      '#334934',
    ],
  },
  fontFamily: 'Arial, Helvetica, sans-serif',
  headings: {
    fontFamily: 'Georgia, "Times New Roman", serif',
    fontWeight: '400',
  },
  defaultRadius: 'sm',
};

export function AppShell({ children }) {
  return (
    <MantineProvider theme={theme}>
      <ThemeProvider>
        <div className="page-shell">
          <Navigation />
          <main id="top" className="page-content">{children}</main>
          <SiteFooter />
        </div>
      </ThemeProvider>
    </MantineProvider>
  );
}
