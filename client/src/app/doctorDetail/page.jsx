'use client';

import React, { Suspense } from 'react';
import DoctorDetailPage from './[_id]/page';

export default function DoctorDetailPageFallback() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-slate-500">
          Loading doctor details...
        </div>
      }
    >
      <DoctorDetailPage />
    </Suspense>
  );
}

