"use client";

import Link from "next/link";
import { Building2, MapPin, Stethoscope } from "lucide-react";

export default function HospitalCard({ item }) {
    const city = String(item?.city?.name || item?.city || "");
    const image = Array.isArray(item?.pic) ? item.pic[0] : item?.pic;
    const deptCount = Array.isArray(item?.departments) ? item.departments.length : 0;

    return (
        <Link
            href={`/hospitalDetail/${item._id}`}
            className="group block overflow-hidden rounded-2xl border-[1.5px] border-slate-200 bg-white shadow-[0_4px_16px_rgba(15,23,42,0.03)] transition hover:border-sky-500 hover:shadow-lg"
        >
            <div className="grid aspect-[4/3] place-items-center bg-sky-500/10 text-sky-500">
                {image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                    />
                ) : (
                    <Building2 className="h-8 w-8" />
                )}
            </div>

            <div className="p-3 sm:p-4">
                <h3 className="line-clamp-1 text-[0.9rem] font-bold text-slate-900 group-hover:text-sky-600">
                    {item.name}
                </h3>

                <p className="mt-2 flex items-start gap-1 text-[0.78rem] text-slate-500">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-sky-500" />
                    <span className="line-clamp-2">
                        {[item.address, city, item.state, item.pincode]
                            .filter(Boolean)
                            .join(", ")}
                    </span>
                </p>

                {deptCount > 0 && (
                    <p className="mt-2 flex items-center gap-1 text-[0.74rem] font-semibold text-slate-600">
                        <Stethoscope className="h-3.5 w-3.5 text-sky-500" />
                        {deptCount} {deptCount === 1 ? "Department" : "Departments"}
                    </p>
                )}
            </div>
        </Link>
    );
}