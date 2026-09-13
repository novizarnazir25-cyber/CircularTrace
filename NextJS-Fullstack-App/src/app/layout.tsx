import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'CircularTrace | Blockchain Coffee Traceability & Circular Economy',
  description: 'Verified coffee traceability, circular economy valorization, material balance, and blockchain trust layer.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-coffee-50/30 text-coffee-950 antialiased">
        {children}
      </body>
    </html>
  );
}