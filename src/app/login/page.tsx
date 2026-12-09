'use client';

import { signIn } from 'next-auth/react';

export default function LoginPage() {
  return (
    <div style={{
      minHeight: 'calc(100vh - 120px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '32px 16px',
      backgroundColor: '#FFFFFF'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '360px',
        textAlign: 'center',
        padding: '48px 32px',
        backgroundColor: '#FFFFFF',
        border: '1px solid #EEEEEE',
        borderRadius: '12px'
      }}>
        <img
          src="/logo.png"
          alt="Logo"
          style={{ width: '72px', height: '72px', marginBottom: '24px', objectFit: 'contain' }}
        />
        <h1 style={{
          fontSize: '28px',
          fontWeight: 500,
          lineHeight: 1.2,
          color: '#171A20',
          marginBottom: '8px'
        }}>
          ระบบเช็คชื่อเข้าเรียน
        </h1>
        <p style={{
          fontSize: '14px',
          fontWeight: 400,
          lineHeight: 1.43,
          color: '#5C5E62',
          marginBottom: '32px'
        }}>
          วิทยาลัยชุมชนสมุทรสาคร
        </p>

        <button
          onClick={() => signIn('google', { callbackUrl: '/attendance' })}
          className="btn btn-primary"
          style={{ width: '100%', height: '40px' }}
        >
          <img
            src="https://www.svgrepo.com/show/475656/google-color.svg"
            alt="Google"
            style={{ width: '18px', height: '18px', backgroundColor: '#FFFFFF', borderRadius: '2px', padding: '2px' }}
          />
          เข้าสู่ระบบด้วย Google
        </button>

        <p style={{
          fontSize: '12px',
          fontWeight: 400,
          color: '#8E8E8E',
          marginTop: '24px',
          lineHeight: 1.43
        }}>
          รองรับอีเมลวิทยาลัย (@smkcc.ac.th) และบัญชี Google
        </p>
      </div>
    </div>
  );
}
