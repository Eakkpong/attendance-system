'use client';

import { useState } from 'react';
import Link from 'next/link';
import CourseActions from '@/components/CourseActions';

type Course = {
  id: string;
  code: string;
  name: string;
  group: string | null;
  notes: string | null;
  _count?: { enrollments: number };
};

export default function CourseListClient({ courses }: { courses: Course[] }) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCourses = courses.filter(course => {
    const term = searchTerm.toLowerCase();
    const codeMatch = course.code.toLowerCase().includes(term);
    const nameMatch = course.name.toLowerCase().includes(term);
    const groupMatch = course.group?.toLowerCase().includes(term) ?? false;
    return codeMatch || nameMatch || groupMatch;
  });

  return (
    <div>
      <div style={{ marginBottom: '24px', position: 'relative' }}>
        <input
          type="text"
          placeholder="ค้นหารายวิชา (รหัส, ชื่อ, กลุ่มเรียน)..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="input-field"
          style={{ paddingLeft: '40px' }}
        />
        <svg
          width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#8E8E8E' }}
        >
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
      </div>

      {courses.length === 0 ? (
        <p className="text-muted">ยังไม่มีรายวิชา กรุณาสร้างรายวิชาใหม่เพื่อเริ่มต้น</p>
      ) : filteredCourses.length === 0 ? (
        <p className="text-muted">ไม่พบรายวิชาที่ค้นหา</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filteredCourses.map((course) => (
            <li key={course.id}>
              <div className="course-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <Link href={`/courses/${course.id}`} style={{ textDecoration: 'none', flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                    <h3 style={{
                      margin: 0,
                      fontSize: '17px',
                      fontWeight: 500,
                      lineHeight: 1.18,
                      color: '#171A20'
                    }}>
                      {course.code} — {course.name}
                    </h3>
                    {course.group && (
                      <span style={{
                        fontSize: '12px',
                        fontWeight: 500,
                        color: '#393C41',
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #D0D1D2',
                        padding: '2px 8px',
                        borderRadius: '4px'
                      }}>
                        กลุ่ม {course.group}
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '14px', color: '#5C5E62' }}>
                    <span>นักศึกษา {course._count?.enrollments || 0} คน</span>
                    <span>•</span>
                    <span>จัดการคาบเรียนและเวลาเรียน →</span>
                  </div>
                </Link>
                <CourseActions
                  courseId={course.id}
                  initialCode={course.code}
                  initialName={course.name}
                  initialGroup={course.group || ''}
                  initialNotes={course.notes || ''}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
