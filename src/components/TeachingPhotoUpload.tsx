'use client';

import { useState } from 'react';

export default function TeachingPhotoUpload({ sessionId, initialDriveFileIds = [] }: { sessionId: string, initialDriveFileIds?: string[] }) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [driveFileIds, setDriveFileIds] = useState<string[]>(initialDriveFileIds);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError('');
      setSuccess('');
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    if (driveFileIds.length >= 2) {
      setError('คุณอัปโหลดรูปภาพครบ 2 รูปแล้ว');
      return;
    }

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
      setDriveFileIds(data.driveFileIds);
      
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาดในการอัปโหลด โปรดลองใหม่อีกครั้ง');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (fileId: string) => {
    if (!confirm('คุณแน่ใจหรือไม่ว่าต้องการลบรูปภาพนี้?')) return;
    
    setDeletingId(fileId);
    setError('');
    setSuccess('');

    try {
      const res = await fetch(`/api/sessions/${sessionId}/photo?fileId=${fileId}`, {
        method: 'DELETE',
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to delete photo');
      }

      setSuccess('ลบรูปภาพสำเร็จ!');
      setDriveFileIds(data.driveFileIds);
      
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาดในการลบรูปภาพ');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div style={{ marginTop: '2rem', padding: '1.5rem', background: 'rgba(255, 255, 255, 0.5)', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
      <h3 className="heading-3" style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        📸 รูปภาพบรรยากาศการสอน
      </h3>
      
      {driveFileIds.length > 0 && (
        <div style={{ marginBottom: '1.5rem' }}>
          <p className="text-muted" style={{ marginBottom: '0.5rem' }}>รูปภาพที่อัปโหลดแล้ว ({driveFileIds.length}/2):</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            {driveFileIds.map((id, index) => (
              <div key={id} style={{ position: 'relative', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--glass-border)', background: '#f8f9fa' }}>
                <img 
                  src={`https://drive.google.com/thumbnail?id=${id}&sz=w800`} 
                  alt={`Teaching Photo ${index + 1}`} 
                  style={{ width: '100%', height: '150px', objectFit: 'cover', display: 'block' }}
                />
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '0.5rem', background: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <a 
                    href={`https://drive.google.com/file/d/${id}/view`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    style={{ color: 'white', fontSize: '0.85rem', textDecoration: 'none' }}
                  >
                    ↗️ เปิดดูรูปเต็ม
                  </a>
                  <button 
                    onClick={() => handleDelete(id)}
                    disabled={deletingId === id}
                    style={{ background: 'none', border: 'none', color: '#ff4d4f', cursor: 'pointer', padding: '0.2rem', display: 'flex' }}
                    title="ลบรูปภาพ"
                  >
                    {deletingId === id ? '...' : '🗑️'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {driveFileIds.length < 2 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: driveFileIds.length > 0 ? '1rem' : '0' }}>
          <p style={{ fontWeight: 500, margin: 0 }}>
            {driveFileIds.length > 0 ? 'อัปโหลดรูปภาพที่ 2' : 'อัปโหลดรูปภาพใหม่'}
          </p>
          <p className="text-muted" style={{ fontSize: '0.9rem', margin: 0 }}>
            ระบบจะสร้างโฟลเดอร์สำหรับคาบเรียนนี้ใน Google Drive ของคุณโดยอัตโนมัติ
          </p>
          
          <input 
            type="file" 
            accept="image/*" 
            onChange={handleFileChange}
            disabled={uploading}
            style={{ padding: '0.5rem', border: '1px dashed var(--glass-border)', borderRadius: '8px', cursor: 'pointer' }}
          />
          
          <button 
            className="btn btn-primary"
            onClick={handleUpload}
            disabled={!file || uploading}
            style={{ width: '100%' }}
          >
            {uploading ? 'กำลังอัปโหลด...' : '☁️ อัปโหลดขึ้น Google Drive'}
          </button>
        </div>
      )}

      {error && <p style={{ color: 'var(--danger)', fontSize: '0.9rem', marginTop: '1rem' }}>{error}</p>}
      {success && <p style={{ color: 'var(--success)', fontSize: '0.9rem', marginTop: '1rem' }}>{success}</p>}
    </div>
  );
}
