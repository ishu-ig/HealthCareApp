'use client';

import React, { Suspense } from 'react';
import NurseDetailPage from './[id]/page';

export default function NurseDetailPageFallback() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-slate-500">
          Loading nurse details...
        </div>
      }
    >
      <NurseDetailPage />
    </Suspense>
  );
}

