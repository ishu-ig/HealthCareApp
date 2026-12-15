"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import MedicineDetailPage from "./[id]/page";

function MedicineDetailQueryWrapper() {
    return <MedicineDetailPage />;
}

export default function MedicineDetailPageFallback() {
    return (
        <Suspense fallback={<div className="p-8 text-center text-sm text-slate-500">Loading medicine details...</div>}>
            <MedicineDetailQueryWrapper />
        </Suspense>
    );
}

