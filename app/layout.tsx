import type { Metadata } from 'next';
import { Source_Serif_4, Inter, Space_Mono } from 'next/font/google';
import './globals.css';

const sourceSerif = Source_Serif_4({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-serif',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-body',
});

const spaceMono = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'HR & Payroll',
  description: 'Employee records, leave, tickets, and payroll',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sourceSerif.variable} ${inter.variable} ${spaceMono.variable}`}>
      <body className="bg-[#EEF1ED] text-[#1B2621] font-sans min-h-screen">{children}</body>
    </html>
  );
}
