import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SkyCast Dashboard – Real-Time Weather',
  description:
    'Production-grade weather dashboard with real-time forecasts, hourly charts, and 7-day outlooks powered by OpenWeatherMap.',
  icons: { icon: '/favicon.svg' },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="h-full bg-gradient-to-br from-sky-950 via-sky-900 to-slate-900 text-white antialiased">
        {children}
      </body>
    </html>
  );
}
