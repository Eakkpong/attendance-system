'use client';

import { useState } from 'react';

export default function DashboardTabs({
  courseList,
  createCourseForm
}: {
  courseList: React.ReactNode;
  createCourseForm: React.ReactNode;
}) {
  const [activeTab, setActiveTab] = useState<'list' | 'create'>('list');

  return (
    <div>
      <div style={{
        display: 'flex',
        gap: '8px',
        marginBottom: '32px',
        borderBottom: '1px solid #EEEEEE',
        paddingBottom: '12px',
        flexWrap: 'wrap'
      }}>
        <button
          onClick={() => setActiveTab('list')}
          style={{
            background: activeTab === 'list' ? '#F4F4F4' : 'transparent',
            border: 'none',
            borderRadius: '4px',
            fontSize: '14px',
            fontWeight: 500,
            lineHeight: 1.2,
            height: '32px',
            padding: '4px 16px',
            cursor: 'pointer',
            color: activeTab === 'list' ? '#171A20' : '#5C5E62',
            transition: 'color 0.33s, background-color 0.33s',
            fontFamily: 'inherit'
          }}
        >
          รายวิชาของคุณ
        </button>
        <button
          onClick={() => setActiveTab('create')}
          style={{
            background: activeTab === 'create' ? '#F4F4F4' : 'transparent',
            border: 'none',
            borderRadius: '4px',
            fontSize: '14px',
            fontWeight: 500,
            lineHeight: 1.2,
            height: '32px',
            padding: '4px 16px',
            cursor: 'pointer',
            color: activeTab === 'create' ? '#171A20' : '#5C5E62',
            transition: 'color 0.33s, background-color 0.33s',
            fontFamily: 'inherit'
          }}
        >
          สร้างรายวิชาใหม่
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'list' && courseList}
        {activeTab === 'create' && createCourseForm}
      </div>
    </div>
  );
}
