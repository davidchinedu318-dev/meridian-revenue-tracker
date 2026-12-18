import { IBM_Plex_Sans } from 'next/font/google';
import './globals.css';
import AppShell from '@/components/AppShell';

const sans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata = {
  title: 'Tally | Revenue tracker',
  description: 'Track revenue, expenses and profit for your business in one place.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={sans.variable}>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
