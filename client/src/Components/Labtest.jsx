"use client";

import React from "react";
import LabtestCard from "./LabtestCard";
import { FlaskConical, SearchX } from "lucide-react";

export default function Labtest({ data = [] }) {
    if (!data || data.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-[#06A3DA]">
                    <SearchX className="h-7 w-7" />
                </div>
                <h4 className="m-0 font-outfit text-lg font-bold text-slate-800">No Diagnostic Tests Found</h4>
                <p className="m-0 mt-1 max-w-md text-xs text-slate-500">
                    We couldn&apos;t find any laboratory tests matching your search or filters. Try adjusting your parameters or price filter.
                </p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
            {data.map((item) => (
                <LabtestCard key={item._id || item.id} item={item} />
            ))}
        </div>
    );
}

