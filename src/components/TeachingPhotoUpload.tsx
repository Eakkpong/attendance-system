'use client';

import { useState } from 'react';

export default function TeachingPhotoUpload({ sessionId, initialDriveFileId }: { sessionId: string, initialDriveFileId?: string | null }) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [driveLink, setDriveLink] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError('');
      setSuccess('');
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setError('');
    setSuccess('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch(`/api/sessions/${sessionId}/photo`, {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to upload photo');
      }

      setSuccess('อัปโหลดรูปภาพสำเร็จ!');
      setFile(null);
      
      if (data.webViewLink) {
         setDriveLink(data.webViewLink);
      } else {
         // Fallback link if webViewLink is not returned
         setDriveLink(`https://drive.google.com/file/d/${data.fileId}/view`);
      }
      
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาดในการอัปโหลด โปรดลองใหม่อีกครั้ง');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ marginTop: '2rem', padding: '1.5rem', background: 'rgba(255, 255, 255, 0.5)', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
      <h3 className="heading-3" style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        📸 รูปภาพบรรยากาศการสอน
      </h3>
      
      {initialDriveFileId && !driveLink && (
        <div style={{ marginBottom: '1rem' }}>
          <p className="text-muted" style={{ marginBottom: '0.5rem' }}>มีรูปภาพที่อัปโหลดไว้แล้วใน Google Drive:</p>
          <a 
            href={`https://drive.google.com/file/d/${initialDriveFileId}/view`} 
            target="_blank" 
            rel="noopener noreferrer"
            className="btn"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', backgroundColor: '#4285F4', color: 'white' }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"></path><path d="M14 2v4a2 2 0 0 0 2 2h4"></path><path d="M8 13h2"></path><path d="M8 17h2"></path><path d="M14 13h2"></path><path d="M14 17h2"></path></svg>
            เปิดดูใน Google Drive
          </a>
        </div>
      )}

      {driveLink && (
         <div style={{ marginBottom: '1rem' }}>
         <p className="text-muted" style={{ marginBottom: '0.5rem' }}>อัปโหลดสำเร็จ! ดูรูปภาพล่าสุด:</p>
         <a 
           href={driveLink} 
           target="_blank" 
           rel="noopener noreferrer"
           className="btn"
           style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', backgroundColor: '#4285F4', color: 'white' }}
         >
           เปิดดูใน Google Drive
         </a>
       </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: initialDriveFileId || driveLink ? '2rem' : '0' }}>
        <p style={{ fontWeight: 500, margin: 0 }}>
          {initialDriveFileId ? 'เปลี่ยนรูปภาพ / อัปโหลดรูปใหม่' : 'อัปโหลดรูปภาพใหม่'}
        </p>
        <p className="text-muted" style={{ fontSize: '0.9rem', margin: 0 }}>
          รองรับไฟล์รูปภาพทั่วไป (JPG, PNG) ระบบจะบันทึกลงใน Google Drive ของคุณ
        </p>
        
        <input 
          type="file" 
          accept="image/*"
          onChange={handleFileChange}
          style={{ 
            padding: '0.5rem', 
            border: '1px dashed #ccc', 
            borderRadius: '8px',
            cursor: 'pointer',
            backgroundColor: '#fff'
          }}
        />

        {error && (
          <div style={{ padding: '0.75rem', backgroundColor: '#FEE2E2', color: '#B91C1C', borderRadius: '8px', fontSize: '0.9rem' }}>
            {error}
          </div>
        )}

        {success && (
          <div style={{ padding: '0.75rem', backgroundColor: '#D1FAE5', color: '#047857', borderRadius: '8px', fontSize: '0.9rem' }}>
            {success}
          </div>
        )}

        <button 
          onClick={handleUpload}
          disabled={!file || uploading}
          className="btn"
          style={{ 
            alignSelf: 'flex-start',
            opacity: (!file || uploading) ? 0.6 : 1,
            cursor: (!file || uploading) ? 'not-allowed' : 'pointer'
          }}
        >
          {uploading ? 'กำลังอัปโหลด...' : 'อัปโหลดขึ้น Google Drive'}
        </button>
      </div>
    </div>
  );
}
