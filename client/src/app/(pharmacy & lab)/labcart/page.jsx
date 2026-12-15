"use client";

import { Suspense } from "react";
import UnifiedCart from "@/Components/UnifiedCart";

export default function LabtestCartPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-[#f4f7f6]" />}>
            <UnifiedCart defaultTab="labtest" />
        </Suspense>
    );
}
