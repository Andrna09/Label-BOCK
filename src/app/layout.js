import { Inter } from 'next/font/google';
import './globals.css';
import ClientLayout from '@/components/ClientLayout';
import { cookies } from 'next/headers';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata = {
  title: 'Shipping Label App',
  description: 'Shipping label management system',
};

export default async function RootLayout({ children }) {
  const cookieStore = await cookies();
  const userName = cookieStore.get('user_name')?.value || 'Admin';

  return (
    <html lang="en">
      <body suppressHydrationWarning className={`${inter.variable} font-sans antialiased bg-gray-50`}>
        <ClientLayout userName={userName}>{children}</ClientLayout>
      </body>
    </html>
  );
}
