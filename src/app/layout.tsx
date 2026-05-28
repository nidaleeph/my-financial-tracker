import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Expense Tracker — Mission Control',
  description: 'Mobile-first personal finance and goals tracker.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" data-accent="lime">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=JetBrains+Mono:wght@300;400;500;600&family=Instrument+Serif:ital@0;1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        style={
          {
            '--font-grotesk': "'Space Grotesk'",
            '--font-mono': "'JetBrains Mono'",
            '--font-serif': "'Instrument Serif'",
          } as React.CSSProperties
        }
      >
        {children}
      </body>
    </html>
  );
}
