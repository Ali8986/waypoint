import '@mantine/core/styles.css';
import '@mantine/dates/styles.css';
import '@mantine/notifications/styles.css';
import 'leaflet/dist/leaflet.css';
import 'swiper/css';
import 'swiper/css/pagination';
import './globals.css';

import { AppShell } from '@/components/AppShell';

export const metadata = {
  title: 'Waypoint | Premium Travel Discovery & Planner',
  description: 'Curated destinations, trip planning, and personalized travel budgeting.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
