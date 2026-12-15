'use client';

import React, { Suspense } from 'react';
import HospitalDetailPage from './[_id]/page';

export default function HospitalDetailPageFallback() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-slate-500">
          Loading hospital details...
        </div>
      }
    >
      <HospitalDetailPage />
    </Suspense>
  );
}

