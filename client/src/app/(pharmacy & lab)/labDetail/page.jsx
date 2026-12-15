"use client";

import React, { Suspense } from "react";
import LabDetailPage from "./[id]/page";

function LabDetailQueryWrapper() {
    return <LabDetailPage />;
}

export default function LabDetailPageFallback() {
    return (
        <Suspense fallback={<div className="p-8 text-center text-sm text-slate-500">Loading diagnostic test details...</div>}>
            <LabDetailQueryWrapper />
        </Suspense>
    );
}

