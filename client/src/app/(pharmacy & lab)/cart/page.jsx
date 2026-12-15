"use client";

import { Suspense } from "react";
import UnifiedCart from "@/Components/UnifiedCart";

export default function CommonCartPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-[#f4f7f6]" />}>
            <UnifiedCart defaultTab="medicine" />
        </Suspense>
    );
}
