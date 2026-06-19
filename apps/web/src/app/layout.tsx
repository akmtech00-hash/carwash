import type { Metadata } from 'next';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from 'next-themes';
import './globals.css';
import { QueryProvider } from '@/components/QueryProvider';

export const metadata: Metadata = {
  title: 'CarWash Pro — Door-to-Door Car Wash',
  description: 'Professional car wash services at your doorstep. Book in seconds.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <QueryProvider>
            {children}
            <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
