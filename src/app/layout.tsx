import type { Metadata } from 'next';
import './globals.css';
import { Inter, IBM_Plex_Sans_Thai } from 'next/font/google';
import { Providers } from '@/components/Providers';
import Navbar from '@/components/Navbar';
import NextTopLoader from 'nextjs-toploader';

const inter = Inter({
  weight: ['400', '500'],
  subsets: ['latin'],
  variable: '--font-inter',
});

const ibmPlexSansThai = IBM_Plex_Sans_Thai({
  weight: ['400', '500'],
  subsets: ['thai', 'latin'],
  variable: '--font-thai',
});

export const metadata: Metadata = {
  title: 'ระบบเช็คชื่อเข้าเรียน | SMKCC',
  description: 'ระบบเช็คชื่อเข้าเรียน วิทยาลัยชุมชนสมุทรสาคร',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th" className={`${inter.variable} ${ibmPlexSansThai.variable}`}>
      <body style={{ fontFamily: 'var(--font-inter), var(--font-thai), -apple-system, Arial, sans-serif' }}>
        <Providers>
          <NextTopLoader color="#3E6AE1" showSpinner={false} height={2} />
          <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#FFFFFF' }}>
            <Navbar />
            <main className="main-content" style={{ flex: 1 }}>
              {children}
            </main>
            <footer style={{
              textAlign: 'center',
              padding: '32px 16px 24px 16px',
              color: '#5C5E62',
              fontSize: '12px',
              fontWeight: 400,
              marginTop: 'auto',
              borderTop: '1px solid #EEEEEE'
            }}>
              <p style={{ margin: 0 }}>งานเทคโนโลยีสารสนเทศ วิทยาลัยชุมชนสมุทรสาคร</p>
            </footer>
          </div>
        </Providers>
      </body>
    </html>
  );
}
