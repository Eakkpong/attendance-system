'use client';

import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const { data: session, status } = useSession();
  const pathname = usePathname();

  // Do not show Navbar on the login page, if not authenticated, or in presentation mode
  if (status !== 'authenticated' || pathname === '/login' || pathname.includes('/presentation')) {
    return null;
  }

  return (
    <nav className="navbar-glass">
      <div className="navbar-container">
        {/* Brand / Logo */}
        <Link href="/attendance" className="navbar-brand">
          <img src="/logo.png" alt="Logo" style={{ width: '32px', height: '32px', objectFit: 'contain' }} />
          <span className="brand-text">SMKCC Attendance</span>
        </Link>

        {/* Navigation Links */}
        <div className="navbar-links">
          <Link
            href="/attendance"
            className={`nav-link ${pathname === '/' || pathname.startsWith('/attendance') || pathname.startsWith('/courses') || pathname.startsWith('/sessions') ? 'active' : ''}`}
          >
            รายวิชาทั้งหมด
          </Link>
          <Link
            href="/trash"
            className={`nav-link ${pathname === '/trash' ? 'active' : ''}`}
          >
            ถังขยะ
          </Link>
        </div>

        {/* User Menu */}
        <div className="navbar-user">
          <div className="user-info">
            <span className="user-name">{session.user?.name || session.user?.email}</span>
            <span className="user-role">อาจารย์ผู้สอน</span>
          </div>
          <Link href="/api/auth/signout" className="btn btn-outline btn-sm">
            ออกจากระบบ
          </Link>
        </div>
      </div>
    </nav>
  );
}
